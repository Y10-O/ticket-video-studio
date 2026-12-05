"""生成「材质转场」音效库（2026-12），配合 TransitionsFX 使用。

    python tools/make_sfx_cinematic.py

输出：remotion-app/public/audio/sfx/cine/*.wav
SFX 里用 "cine/water-wave" 这类路径引用（非 @ 前缀）。

音效：
  water-wave   液体转场 / 水面
  film-crackle 胶片灼烧
  silk-rustle  丝绸交叉
  paper-tear   纸纤维溶解
  ink-drop     墨晕 / 滴落
  glass-ring   光圈揭示 / 玻璃共鸣
  metal-brush  金属拉丝 / 转场前摇
  air-pop      轻爆点 / 标签弹出
"""
from __future__ import annotations

import wave
from pathlib import Path

import numpy as np

SR = 44100
ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "remotion-app" / "public" / "audio" / "sfx" / "cine"
rng = np.random.default_rng(20261201)


def t_(d: float) -> np.ndarray:
    return np.arange(int(SR * d)) / SR


def env(n: int, a: float = 0.004, r: float = 0.2) -> np.ndarray:
    t = np.arange(n) / SR
    return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / r)


def lowpass(x: np.ndarray, cutoff: float) -> np.ndarray:
    k = 1 - np.exp(-2 * np.pi * cutoff / SR)
    y = np.zeros_like(x)
    s = 0.0
    for i in range(len(x)):
        s += k * (x[i] - s)
        y[i] = s
    return y


def bandpass(x: np.ndarray, lo: float, hi: float) -> np.ndarray:
    return lowpass(x, hi) - lowpass(x, lo)


def normalize(x: np.ndarray, peak: float = 0.7) -> np.ndarray:
    x = x - x.mean()
    fade = min(len(x), 800)
    if fade > 1:
        x[-fade:] *= np.linspace(1, 0, fade)
    m = np.abs(x).max()
    return x / (m + 1e-9) * peak


def reverb(x: np.ndarray, seconds: float, mix: float) -> np.ndarray:
    n = int(seconds * SR)
    ir = rng.normal(0, 1, n) * np.exp(-np.arange(n) / SR * 3.2)
    ir[: int(0.02 * SR)] = 0
    L = 1 << int(np.ceil(np.log2(len(x) + n)))
    wet = np.fft.irfft(np.fft.rfft(x, L) * np.fft.rfft(ir, L), L)[: len(x)]
    wet /= np.abs(wet).max() + 1e-9
    return (1 - mix) * x + mix * wet * np.abs(x).max()


def noise(n: int) -> np.ndarray:
    return rng.normal(0, 1, n)


def water_wave() -> np.ndarray:
    d = 1.1
    t = t_(d)
    n = len(t)
    bed = bandpass(noise(n), 120, 900) * np.linspace(0, 1, n) * 0.5
    swell = np.sin(2 * np.pi * (90 + 40 * np.sin(2 * np.pi * 0.7 * t)) * t) * 0.35 * np.linspace(0, 1, n) ** 1.5
    bubbles = np.zeros(n)
    for k in range(7):
        pos = int((0.12 + k * 0.12) * SR)
        if pos < n - 200:
            ln = rng.integers(80, 220)
            f = rng.uniform(300, 900)
            e = env(ln, 0.002, 0.05)
            bubbles[pos:pos + ln] += np.sin(2 * np.pi * f * np.arange(ln) / SR) * e * 0.12
    return normalize(reverb(bed + swell + bubbles, 0.8, 0.35))


def film_crackle() -> np.ndarray:
    d = 1.2
    n = int(d * SR)
    x = bandpass(noise(n), 1800, 9000) * np.linspace(0, 1, n) * 0.18
    # 稀疏噼啪
    for _ in range(38):
        pos = rng.integers(0, n - 400)
        ln = rng.integers(30, 140)
        e = env(ln, 0.001, 0.02)
        x[pos:pos + ln] += rng.normal(0, 1, ln) * e * rng.uniform(0.2, 0.6)
    # 低频灼烧
    t = t_(d)
    x += np.sin(2 * np.pi * 70 * t) * np.exp(-t / 0.4) * 0.25
    return normalize(reverb(x, 0.5, 0.25))


def silk_rustle() -> np.ndarray:
    d = 0.9
    n = int(d * SR)
    t = t_(d)
    src = noise(n)
    sweep = bandpass(src, 2200, 7000) * (0.35 + 0.65 * np.sin(np.pi * t / d) ** 2)
    flutter = 0.6 + 0.4 * np.sin(2 * np.pi * 13 * t + 1.2)
    return normalize(reverb(sweep * flutter, 0.6, 0.3))


def paper_tear() -> np.ndarray:
    d = 0.7
    n = int(d * SR)
    t = t_(d)
    x = bandpass(noise(n), 1500, 6500) * (0.2 + 0.8 * np.exp(-t / 0.18))
    # 纤维断裂点
    for _ in range(24):
        pos = rng.integers(0, n - 300)
        ln = rng.integers(60, 260)
        e = env(ln, 0.001, 0.03)
        x[pos:pos + ln] += rng.normal(0, 1, ln) * e * rng.uniform(0.15, 0.45)
    return normalize(reverb(x, 0.35, 0.22))


def ink_drop() -> np.ndarray:
    d = 0.8
    t = t_(d)
    n = len(t)
    f = 520 * np.exp(-t / 0.22) + 90
    drop = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.16)
    ring = np.sin(2 * np.pi * 220 * t) * np.exp(-t / 0.5) * 0.3
    return normalize(reverb(drop + ring, 0.9, 0.4))


def glass_ring() -> np.ndarray:
    d = 1.4
    t = t_(d)
    base = 1180
    x = (np.sin(2 * np.pi * base * t) * 0.6 + np.sin(2 * np.pi * base * 1.5 * t) * 0.25 + np.sin(2 * np.pi * base * 2.02 * t) * 0.12)
    x *= np.exp(-t / 0.5)
    x[: int(0.004 * SR)] *= np.linspace(0, 1, int(0.004 * SR))
    return normalize(reverb(x, 1.6, 0.5), 0.55)


def metal_brush() -> np.ndarray:
    d = 1.0
    n = int(d * SR)
    t = t_(d)
    x = bandpass(noise(n), 900, 4200) * (0.4 + 0.6 * np.sin(np.pi * t / d))
    x *= 0.7 + 0.3 * np.sin(2 * np.pi * 7 * t)
    tone = np.sin(2 * np.pi * 180 * t) * np.exp(-t / 0.25) * 0.25
    return normalize(reverb(x + tone, 0.7, 0.3))


def air_pop() -> np.ndarray:
    d = 0.3
    t = t_(d)
    x = np.sin(2 * np.pi * (420 * np.exp(-t / 0.05) + 110) * t) * np.exp(-t / 0.06)
    tick = noise(len(t)) * np.exp(-t / 0.008) * 0.5
    return normalize(reverb(x + tick, 0.25, 0.18), 0.6)


def write(path: Path, x: np.ndarray) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    data = np.clip(x, -1, 1)
    pcm = (data * 32767).astype(np.int16)
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())


def main() -> int:
    items = {
        "water-wave": water_wave(),
        "film-crackle": film_crackle(),
        "silk-rustle": silk_rustle(),
        "paper-tear": paper_tear(),
        "ink-drop": ink_drop(),
        "glass-ring": glass_ring(),
        "metal-brush": metal_brush(),
        "air-pop": air_pop(),
    }
    for name, x in items.items():
        write(OUT / f"{name}.wav", x)
        print(f"[ok] {name}.wav  {len(x)/SR:.2f}s")
    print(f"\n[done] {len(items)} 个材质音效 → {OUT}")
    print('在 content.json 里用 "cine/water-wave" 这类路径引用。')
    return 0


if __name__ == "__main__":
    raise SystemExit(main())