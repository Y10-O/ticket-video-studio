import asyncio
import audioop
import hashlib
import json
import logging
import math
import os
import subprocess
import tempfile
import wave
from pathlib import Path
from threading import Lock


from .catalog import ROOT

class DesktopVoice:
    def __init__(self, directory=None, settings=None):
        self.directory = directory or ROOT / "runtime" / "speech"
        self.directory.mkdir(parents=True, exist_ok=True)
        if settings is None:
            settings = json.loads((ROOT / "resources" / "voice.json").read_text(encoding="utf-8-sig"))
        self.engine = settings["engine"]
        self.speaker = settings.get("speaker_id", 3)
        self.speed = settings.get("speed", 1.08)
        self.edge_voice = settings.get("voice", "zh-CN-XiaoyiNeural")
        self.edge_rate = settings.get("rate", "+0%")
        self.edge_volume = settings.get("volume", "+0%")
        if self.engine not in ("edge-tts", "kokoro", "windows"):
            raise ValueError("voice.json 中的 engine 请填写 edge-tts、kokoro 或 windows")
        if self.engine == "kokoro" and (type(self.speaker) is not int or not 0 <= self.speaker <= 102
                                        or type(self.speed) not in (int, float) or not 0.7 <= self.speed <= 1.4):
            raise ValueError("请检查 voice.json 的音色编号（0–102）和语速（0.7–1.4）")
        if self.engine == "kokoro" and not (ROOT / "resources/kokoro-int8-multi-lang-v1_1/model.int8.onnx").is_file():
            self.engine = "windows"
        self._model = None
        self._lock = Lock()
        self._dynamic_writes = 0

    def _write_neural_voice(self, text, destination):
        import numpy as np
        import sherpa_onnx

        if self._model is None:
            root = ROOT / "resources" / "kokoro-int8-multi-lang-v1_1"
            kokoro = sherpa_onnx.OfflineTtsKokoroModelConfig(
                model=str(root / "model.int8.onnx"), voices=str(root / "voices.bin"),
                tokens=str(root / "tokens.txt"),
                lexicon=",".join(str(root / name) for name in ("lexicon-us-en.txt", "lexicon-zh.txt")),
            )
            config = sherpa_onnx.OfflineTtsConfig(
                model=sherpa_onnx.OfflineTtsModelConfig(kokoro=kokoro, num_threads=3),
                rule_fsts=",".join(str(root / name) for name in ("date-zh.fst", "number-zh.fst")),
            )
            if not config.validate():
                raise RuntimeError("Kokoro 模型或发音词典不完整，请检查 resources 目录")
            self._model = sherpa_onnx.OfflineTts(config)
        audio = self._model.generate(text, sid=self.speaker, speed=self.speed)
        samples = np.asarray(audio.samples, dtype=np.float32)
        if not samples.size or not np.isfinite(samples).all() or np.abs(samples).max() < 0.001:
            raise ValueError("本句未生成有效语音，请检查讲稿是否包含可朗读的文字")
        # Keep quiet speakers audible while preserving headroom for speech peaks.
        rms = float(np.sqrt(np.mean(samples ** 2)))
        gain = min(10 ** (-19 / 20) / rms, 0.92 / float(np.abs(samples).max()), 2.0)
        pcm = (samples * gain * 32767).round().astype("<i2")
        with wave.open(str(destination), "wb") as output:
            output.setparams((1, 2, audio.sample_rate, 0, "NONE", "not compressed"))
            output.writeframes(pcm.tobytes())

    def _write_windows_voice(self, text, destination):
        result = subprocess.run(
            ["powershell.exe", "-NoProfile", "-NonInteractive", "-ExecutionPolicy", "Bypass",
             "-File", str(ROOT / "scripts" / "synthesize.ps1"), str(destination)],
            input=text.encode("utf-8"), capture_output=True, timeout=35,
            creationflags=subprocess.CREATE_NO_WINDOW,
        )
        if result.returncode:
            raise RuntimeError("中文语音合成失败，请检查 Windows 中文桌面语音包")

    async def _edge_audio(self, text):
        import edge_tts

        audio = bytearray()
        async with asyncio.timeout(22):
            speech = edge_tts.Communicate(text, voice=self.edge_voice, rate=self.edge_rate,
                                          volume=self.edge_volume, connect_timeout=6, receive_timeout=12)
            async for chunk in speech.stream():
                if chunk["type"] == "audio":
                    audio.extend(chunk["data"])
        return bytes(audio)

    def _write_edge_voice(self, text, destination):
        import miniaudio

        try:
            encoded = asyncio.run(self._edge_audio(text))
            clip = miniaudio.decode(encoded, nchannels=1, sample_rate=24000)
            if not clip.num_frames:
                raise ValueError("empty speech")
        except Exception:
            raise RuntimeError("晓伊语音合成失败，请检查网络和语音配置后重试。") from None
        with wave.open(str(destination), "wb") as output:
            output.setparams((1, 2, 24000, 0, "NONE", "not compressed"))
            output.writeframes(clip.samples.tobytes())

    def _cached_file(self, text, dynamic=False):
        profile = "sapi-zh-v1" if self.engine == "windows" else f"kokoro-zh-v1.1-int8-r2:{self.speaker}:{self.speed}"
        if self.engine == "edge-tts":
            profile = f"edge-tts-wav-v1:{self.edge_voice}:{self.edge_rate}:{self.edge_volume}"
        key = hashlib.sha256((profile + ":" + text).encode()).hexdigest()
        directory = self.directory / "generated" if dynamic else self.directory
        target = directory / (key + ".wav")
        if target.exists():
            if not dynamic:
                return target
            try:
                os.utime(target)
                return target
            except FileNotFoundError:
                pass
        with self._lock:
            if not target.exists():
                directory.mkdir(exist_ok=True)
                fd, temp = tempfile.mkstemp(suffix=".wav", dir=directory)
                os.close(fd)
                try:
                    if self.engine == "edge-tts":
                        self._write_edge_voice(text, temp)
                    elif self.engine == "kokoro":
                        self._write_neural_voice(text, temp)
                    else:
                        self._write_windows_voice(text, temp)
                    os.replace(temp, target)
                finally:
                    Path(temp).unlink(missing_ok=True)
                if dynamic:
                    if self._dynamic_writes % 24 == 0:
                        files = (p for p in directory.glob("*.wav") if len(p.stem) == 64 and all(c in "0123456789abcdef" for c in p.stem))
                        for old in sorted(files, key=lambda p:p.stat().st_mtime, reverse=True)[256:]:
                            try:
                                old.unlink(missing_ok=True)
                            except PermissionError:
                                pass  # Windows may still be playing the clip.
                    self._dynamic_writes += 1
        return target

    def prewarm(self, text):
        try:
            self._cached_file(text, dynamic=True)
        except (OSError, ValueError, RuntimeError) as exc:
            logging.getLogger(__name__).warning("Could not pre-render narration: %s", exc)

    def prepare_dynamic(self, text):
        return self._read_clip(self._cached_file(text, dynamic=True))

    def prepare(self, text):
        return self._read_clip(self._cached_file(text))

    def _read_clip(self, target):
        with wave.open(str(target)) as wav:
            rate = wav.getframerate()
            duration = wav.getnframes() / rate
            envelope = []
            while chunk := wav.readframes(max(1, round(rate * 0.08))):
                rms = audioop.rms(chunk, wav.getsampwidth())
                envelope.append(round(min(1.0, math.sqrt(rms / 5000)), 2))
        return target, duration, envelope

    def play(self, path):
        import winsound
        winsound.PlaySound(str(path), winsound.SND_FILENAME | winsound.SND_ASYNC | winsound.SND_NODEFAULT)

    def stop(self):
        import winsound
        winsound.PlaySound(None, 0)
