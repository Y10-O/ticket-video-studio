"""换 BGM：自动挑片段、分析节拍、生成 beats.json、建议镜头拍数。

    python tools/new_bgm.py <音频>                          # 自动选 100 秒的最佳片段
    python tools/new_bgm.py <音频> --duration 120            # 指定时长
    python tools/new_bgm.py <音频> --start 30 --duration 90  # 手动指定起点
    python tools/new_bgm.py <音频> --dry                     # 只看分析，不写文件

选择逻辑：默认在整曲里找一个「平均能量最高」的 duration 秒窗口，
避免把前奏当成主段。窗口起点会对齐到最近的节拍边界。
"""
from __future__ import annotations

import argparse
import json
import shutil
import subprocess
import sys
from pathlib import Path

try:
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
except Exception:
    pass

ROOT = Path(__file__).resolve().parent.parent
APP = ROOT / "remotion-app"
OUT_JSON = APP / "src" / "data" / "beats.json"
OUT_AUDIO = APP / "public" / "audio" / "bgm.m4a"

FF = shutil.which("ffmpeg") or "ffmpeg"

TEMPLATE_BEATS = [16, 12, 16, 12, 20, 12, 16, 16, 12, 12, 24, 16, 8, 16, 12, 12, 14]
TEMPLATE_KINDS = ["title", "hook", "papers", "primes", "zeta", "zeros", "millennium",
                  "claims", "collapse", "lamp", "news", "lean", "void", "human",
                  "board", "earth", "end"]


def allocate(total: int) -> list[int]:
    ratio = sum(TEMPLATE_BEATS)
    out = [max(4, int(round(b / ratio * total / 4)) * 4) for b in TEMPLATE_BEATS]
    diff = total - sum(out)
    i = 0
    while diff != 0 and i < 800:
        k = i % len(out)
        step = 4 if diff > 0 else -4
        if out[k] + step >= 4:
            out[k] += step
            diff -= step
        i += 1
    return out


def load(path: Path):
    """统一解码成 22050Hz 单声道 wav 再交给 librosa。"""
    import librosa
    tmp = path.with_suffix(".tmp.wav")
    subprocess.run([FF, "-v", "error", "-y", "-i", str(path), "-ac", "1", "-ar", "22050", str(tmp)], check=True)
    try:
        y, sr = librosa.load(str(tmp), sr=22050, mono=True)
    finally:
        tmp.unlink(missing_ok=True)
    return y, sr


def pick_window(y, sr, duration: float):
    """返回能量最高窗口的起点（秒）。"""
    import numpy as np
    hop = int(sr * 0.5)
    rms = np.array([float(np.sqrt((y[i:i + hop] ** 2).mean())) for i in range(0, len(y) - hop, hop)])
    win = max(1, int(duration / 0.5))
    if len(rms) <= win:
        return 0.0
    # 滑动平均能量
    kernel = np.ones(win) / win
    smooth = np.convolve(rms, kernel, mode="valid")
    best = int(np.argmax(smooth))
    return best * 0.5


def analyze(path: Path):
    import librosa
    import numpy as np
    y, sr = load(path)
    tempo, beats = librosa.beat.beat_track(y=y, sr=sr, units="time", trim=False)
    return float(np.atleast_1d(tempo)[0]), [round(float(b), 4) for b in beats], len(y) / sr


def cut(src: Path, start: float, dur: float, dst: Path) -> None:
    dst.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run([FF, "-v", "error", "-y", "-ss", f"{start:.3f}", "-t", f"{dur:.3f}",
                    "-i", str(src), "-c:a", "aac", "-b:a", "192k", str(dst)], check=True)


def loop_to(src: Path, target: float, dst: Path) -> None:
    """BGM 比目标短时循环拼接：自动跳过尾部静音，接缝处做长交叉淡化，避免听出循环。"""
    dst.parent.mkdir(parents=True, exist_ok=True)
    import librosa
    import numpy as np
    y, sr = load(src)
    full = len(y) / sr
    # 找音乐真正结束的位置（尾部连续静音之前）
    hop = 512
    rms = librosa.feature.rms(y=y, hop_length=hop)[0]
    thr = max(0.008, float(rms.max()) * 0.05)
    end_t = full
    idx = len(rms) - 1
    while idx > 0 and rms[idx] < thr:
        idx -= 1
    end_t = min(full, (idx + 1) * hop / sr + 0.15)
    xf = 2.5
    unit = max(8.0, end_t)
    # 需要几段才能覆盖目标时长：n*unit - (n-1)*xf >= target
    n = max(2, int(np.ceil((target - xf) / max(0.5, unit - xf))))
    n = min(n, 12)
    out_len = n * unit - (n - 1) * xf
    inputs: list[str] = []
    for _ in range(n):
        inputs += ["-i", str(src)]
    parts = [f"[{i}:a]atrim=0:{unit:.4f},asetpts=PTS-STARTPTS[s{i}]" for i in range(n)]
    prev = "s0"
    for i in range(1, n):
        out = "out" if i == n - 1 else f"m{i}"
        parts.append(f"[{prev}][s{i}]acrossfade=d={xf:.3f}:c1=tri:c2=tri[{out}]")
        prev = out
    subprocess.run(
        [FF, "-v", "error", "-y", *inputs, "-filter_complex", ";".join(parts),
         "-map", "[out]", "-t", f"{min(target, out_len):.3f}", "-c:a", "aac", "-b:a", "192k", str(dst)],
        check=True,
    )


def render_segment(src: Path, full: float, target: float, start: float, dst: Path) -> tuple[float, float]:
    """返回实际 (start, duration)。"""
    if full >= target:
        dur = min(target, full - start)
        cut(src, start, dur, dst)
        return start, dur
    loop_to(src, target, dst)
    return 0.0, target


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("audio")
    ap.add_argument("--duration", type=float, default=None, help="目标时长（秒），默认自动")
    ap.add_argument("--start", type=float, default=None, help="手动起点（秒）")
    ap.add_argument("--dry", action="store_true")
    a = ap.parse_args()

    src = Path(a.audio)
    if not src.exists():
        print("[FAIL] 找不到音频：", src)
        return 1

    y, sr = load(src)
    full = len(y) / sr
    print(f"原曲     {full:.1f}s")

    target = a.duration or 100.0
    if full >= target:
        start = a.start if a.start is not None else pick_window(y, sr, target)
        start = max(0.0, min(start, full - 8))
        # 起点对齐到最近的节拍
        beats0 = analyze(src)[1]
        if beats0:
            start = min(beats0, key=lambda b: abs(b - start))
        print(f"片段     {start:.2f}s → {start + target:.2f}s（裁剪）")
    else:
        start = 0.0
        print(f"片段     整曲 {full:.1f}s 循环到 {target:.1f}s")

    tmp = ROOT / "tools" / "_bgm_cut.m4a"
    render_segment(src, full, target, start, tmp)
    tempo, beats, dur = analyze(tmp)
    n = len(beats)
    alloc = allocate(n)

    print(f"BPM      {tempo:.2f}")
    print(f"时长     {dur:.2f}s")
    print(f"拍数     {n}")
    print()
    print(f"{'#':>2}  {'kind':<12}{'beats':>6}{'start':>8}  {'dur':>6}")
    acc = 0
    for i, (k, b) in enumerate(zip(TEMPLATE_KINDS, alloc)):
        print(f"{i+1:>2}  {k:<12}{b:>6}{beats[min(acc, n-1)]:>8.2f}  {b * (dur / max(1, n)):>6.2f}")
        acc += b
    print()
    print("把 beats 列填进 content.json，总和 =", sum(alloc))

    if a.dry:
        tmp.unlink(missing_ok=True)
        return 0

    OUT_JSON.write_text(json.dumps(beats, ensure_ascii=False), encoding="utf-8")
    OUT_AUDIO.parent.mkdir(parents=True, exist_ok=True)
    shutil.move(str(tmp), str(OUT_AUDIO))
    print("[write]", OUT_JSON)
    print("[write]", OUT_AUDIO)
    return 0


if __name__ == "__main__":
    sys.exit(main())