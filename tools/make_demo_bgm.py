"""生成一段无版权限制的示例 BGM（合成节拍），让仓库开箱即可渲染。

    python tools/make_demo_bgm.py                 # 100 秒，120 BPM
    python tools/make_demo_bgm.py --duration 60
    python tools/make_demo_bgm.py --no-analyze    # 只生成 wav，不算节拍

生成的是 Am–F–C–G 进行的电子节拍（kick / hat / bass / pad），
随后调用 new_bgm.py 分析节拍并写入 remotion-app/src/data/beats.json。
正式做片时用 tools/new_bgm.py 换成你自己的音乐。
"""
from __future__ import annotations

import argparse
import subprocess
import sys
import wave
from pathlib import Path

import numpy as np

try:
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
except Exception:
    pass

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "remotion-app" / "public" / "audio" / "_demo_bgm.wav"
SR = 44100
BPM = 120
BEAT = 60 / BPM
BAR = BEAT * 4


def t_(d: float) -> np.ndarray:
    return np.arange(int(SR * d)) / SR


def kick() -> np.ndarray:
    t = t_(0.5)
    env = np.exp(-t * 18)
    freq = 48 + 70 * np.exp(-t * 40)
    return np.sin(2 * np.pi * np.cumsum(freq) / SR) * env * 0.9


def hat() -> np.ndarray:
    t = t_(0.08)
    rng = np.random.default_rng(7)
    noise = rng.standard_normal(len(t))
    noise = np.diff(noise, prepend=0.0)  # 简易高通
    return noise * np.exp(-t * 70) * 0.16


def bass(freq: float, dur: float) -> np.ndarray:
    t = t_(dur)
    env = np.minimum(1, t / 0.01) * np.exp(-t * 3.2)
    x = np.sin(2 * np.pi * freq * t) + 0.35 * np.sin(2 * np.pi * freq * 2 * t)
    return x * env * 0.30


def pad(freqs: list[float], dur: float) -> np.ndarray:
    t = t_(dur)
    env = np.minimum(1, t / 0.35) * np.minimum(1, (dur - t) / 0.5)
    x = sum(np.sin(2 * np.pi * f * t + i) for i, f in enumerate(freqs))
    return x / len(freqs) * env * 0.16


def note(n: str) -> float:
    names = {"A": 0, "A#": 1, "B": 2, "C": 3, "C#": 4, "D": 5, "D#": 6,
             "E": 7, "F": 8, "F#": 9, "G": 10, "G#": 11}
    pitch, octave = n[:-1], int(n[-1])
    return 440.0 * 2 ** ((names[pitch] + (octave - 4) * 12 - 9) / 12)


def synth(duration: float) -> np.ndarray:
    n = int(SR * duration)
    mix = np.zeros(n)
    k, h = kick(), hat()
    chords = [
        ("A2", ["A3", "C4", "E4"]),
        ("F2", ["F3", "A3", "C4"]),
        ("C2", ["C3", "E3", "G3"]),
        ("G2", ["G3", "B3", "D4"]),
    ]
    bars = int(np.ceil(duration / BAR))
    rng = np.random.default_rng(11)
    for b in range(bars):
        start = int(b * BAR * SR)
        root, triad = chords[b % 4]
        # kick：每拍；第 3 拍加一个反拍
        for beat_i in range(4):
            pos = start + int(beat_i * BEAT * SR)
            _add(mix, k, pos)
            if beat_i == 2:
                _add(mix, k, pos + int(BEAT * SR / 2), 0.5)
        # hat：八分音符反拍
        for i in range(8):
            pos = start + int((i + 0.5) * BEAT * SR / 2)
            _add(mix, h, pos, 0.7 + 0.3 * rng.random())
        # bass：每小节根音 + 八度跳
        _add(mix, bass(note(root), BAR * 0.95), start)
        _add(mix, bass(note(root) * 2, BEAT * 0.9), start + int(BEAT * 2 * SR), 0.6)
        # pad：整小节三和弦
        _add(mix, pad([note(x) for x in triad], BAR * 0.98), start, 0.9)

    # 轻微立体声：pad 左右错开
    peak = np.max(np.abs(mix)) or 1.0
    mix = mix / peak * 0.82
    left = mix.copy()
    right = mix.copy()
    flash = np.sin(2 * np.pi * 0.17 * np.arange(n) / SR) * 0.04
    left *= 1 - flash
    right *= 1 + flash
    return np.stack([left, right], axis=1)


def _add(dst: np.ndarray, src: np.ndarray, pos: int, gain: float = 1.0) -> None:
    if pos >= len(dst):
        return
    end = min(len(dst), pos + len(src))
    dst[pos:end] += src[: end - pos] * gain


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--duration", type=float, default=100.0)
    ap.add_argument("--no-analyze", action="store_true")
    a = ap.parse_args()

    audio = synth(a.duration)
    OUT.parent.mkdir(parents=True, exist_ok=True)
    pcm = np.clip(audio, -1, 1)
    pcm16 = (pcm * 32767).astype(np.int16)
    with wave.open(str(OUT), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm16.tobytes())
    print(f"[OK] {OUT}  {OUT.stat().st_size / 1e6:.1f}MB  {a.duration:.0f}s  {BPM}BPM")

    if not a.no_analyze:
        print(">> 分析节拍并写入 beats.json ...")
        subprocess.run(
            [sys.executable, str(ROOT / "tools" / "new_bgm.py"), str(OUT),
             "--duration", str(a.duration)],
            check=True,
        )
    return 0


if __name__ == "__main__":
    sys.exit(main())
