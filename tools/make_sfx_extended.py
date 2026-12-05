"""生成扩展音效库（cinematic / hybrid / ambient），输出到 remotion-app/public/audio/sfx。

    python tools/make_sfx_extended.py

文件名前缀 x-，不覆盖已有 68 个音效。
全部用确定性随机种子，重复生成结果一致；44.1kHz / 16bit / 单声道。
"""
from __future__ import annotations

import sys
import wave
from pathlib import Path

import numpy as np

SR = 44100
OUT = Path(__file__).resolve().parent.parent / "remotion-app" / "public" / "audio" / "sfx"
rng = np.random.default_rng(20261128)


def t_(d: float) -> np.ndarray:
    return np.arange(int(SR * d)) / SR


def env(n: int, a: float = 0.004, r: float = 0.2) -> np.ndarray:
    t = np.arange(n) / SR
    return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / r)


def lowpass(x: np.ndarray, cutoff: float | np.ndarray) -> np.ndarray:
    c = np.broadcast_to(np.asarray(cutoff, float), x.shape)
    k = 1 - np.exp(-2 * np.pi * c / SR)
    y = np.zeros_like(x)
    s = 0.0
    for i in range(len(x)):
        s += k[i] * (x[i] - s)
        y[i] = s
    return y


def highpass(x: np.ndarray, cutoff: float) -> np.ndarray:
    return x - lowpass(x, cutoff)


def normalize(x: np.ndarray, peak: float = 0.72) -> np.ndarray:
    x = x - x.mean()
    fade = min(len(x), 400)
    x[-fade:] *= np.linspace(1, 0, fade)
    m = np.abs(x).max()
    return x / (m + 1e-9) * peak


def reverb(x: np.ndarray, seconds: float = 1.4, mix: float = 0.28) -> np.ndarray:
    n = int(seconds * SR)
    ir = rng.normal(0, 1, n) * np.exp(-np.arange(n) / SR * 4.2)
    ir[: int(0.02 * SR)] = 0
    L = 1 << int(np.ceil(np.log2(len(x) + n)))
    wet = np.fft.irfft(np.fft.rfft(x, L) * np.fft.rfft(ir, L), L)[: len(x)]
    wet /= np.abs(wet).max() + 1e-9
    return (1 - mix) * x + mix * wet * np.abs(x).max()


# ---------------- 音效设计 ----------------

def riser_long(d: float = 3.2) -> np.ndarray:
    t = t_(d)
    f = 90 * (18 ** (t / d))
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.35
    tone += np.sin(2 * np.pi * np.cumsum(f * 2.01) / SR) * 0.12
    noise = lowpass(rng.normal(0, 1, len(t)), 300 + 9000 * (t / d) ** 2)
    return (tone + noise * 0.7) * (t / d) ** 2.2


def sub_drop(d: float = 1.5) -> np.ndarray:
    t = t_(d)
    f = 120 * np.exp(-t * 3.2) + 28
    x = np.sin(2 * np.pi * np.cumsum(f) / SR)
    x += 0.35 * np.sin(2 * np.pi * np.cumsum(f * 0.5) / SR)
    return x * env(len(t), 0.003, 0.55)


def deep_boom(d: float = 2.4) -> np.ndarray:
    t = t_(d)
    low = np.sin(2 * np.pi * np.cumsum(34 + 46 * np.exp(-t * 5)) / SR)
    rumble = lowpass(lowpass(rng.normal(0, 1, len(t)), 140), 140) * 5
    tail = lowpass(rng.normal(0, 1, len(t)), 900) * np.exp(-t * 1.6) * 0.25
    x = (low + rumble + tail) * env(len(t), 0.004, 0.7)
    return reverb(x, 1.8, 0.24)


def metallic_hit(d: float = 1.0, base: float = 220.0) -> np.ndarray:
    t = t_(d)
    x = np.zeros_like(t)
    for ratio, amp, dec in [(1.0, 1.0, 0.5), (1.73, 0.55, 0.32), (2.41, 0.4, 0.24),
                            (3.79, 0.25, 0.16), (5.13, 0.16, 0.1)]:
        x += amp * np.sin(2 * np.pi * base * ratio * t) * np.exp(-t / dec)
    strike = highpass(rng.normal(0, 1, len(t)), 2500) * np.exp(-t * 90) * 0.9
    return reverb(x + strike, 0.9, 0.18)


def hybrid_impact(d: float = 1.6) -> np.ndarray:
    t = t_(d)
    f = 70 + 130 * np.exp(-t * 14)
    sub = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2.0)
    metal = metallic_hit(d, 180.0) * 0.5
    noise = lowpass(rng.normal(0, 1, len(t)), 1600) * np.exp(-t * 9) * 0.45
    return reverb(sub + metal[: len(t)] + noise, 1.2, 0.2)


def reverse_swell(d: float = 1.8) -> np.ndarray:
    t = t_(d)
    noise = lowpass(rng.normal(0, 1, len(t)), 400 + 5200 * (t / d) ** 1.6)
    tone = np.sin(2 * np.pi * np.cumsum(120 * (6 ** (t / d))) / SR) * 0.25
    x = (noise * 0.8 + tone) * (t / d) ** 2.6
    return x


def glass_shimmer(d: float = 1.7) -> np.ndarray:
    t = t_(d)
    x = np.zeros_like(t)
    for k, f in enumerate([1760, 2093, 2637, 3136, 4186]):
        s = int(k * 0.05 * SR)
        b = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.7)
        b = b[: len(t) - s]
        x[s:] += b * (0.5 - k * 0.07)
    return reverb(x, 1.6, 0.3)


def data_scan(d: float = 1.1) -> np.ndarray:
    t = t_(d)
    x = np.zeros_like(t)
    for i in range(46):
        at = int((i / 46) ** 1.4 * len(t))
        f = 1400 + (i % 7) * 380
        n = min(int(0.018 * SR), len(t) - at)
        seg = t[:n]
        x[at:at + n] += np.sin(2 * np.pi * f * seg) * np.exp(-seg * 120) * 0.4
    hiss = highpass(rng.normal(0, 1, len(t)), 5000) * 0.06 * (t / d)
    return x + hiss


def mechanical_lock(d: float = 0.8) -> np.ndarray:
    t = t_(d)
    x = np.zeros_like(t)
    for at, amp in [(0.0, 1.0), (0.16, 0.6), (0.3, 0.9)]:
        i = int(at * SR)
        n = min(int(0.09 * SR), len(t) - i)
        seg = t[:n]
        click = np.sign(np.sin(2 * np.pi * 680 * seg)) * np.exp(-seg * 55)
        thump = np.sin(2 * np.pi * 120 * seg) * np.exp(-seg * 28)
        x[i:i + n] += (click * 0.35 + thump * 0.8) * amp
    return x


def ambient_drone(d: float = 8.0) -> np.ndarray:
    t = t_(d)
    x = np.zeros_like(t)
    for f, a in [(55, 1.0), (82.5, 0.5), (110, 0.4), (164.8, 0.2)]:
        x += a * np.sin(2 * np.pi * f * t + np.sin(t * 0.7) * 0.6)
    x += lowpass(rng.normal(0, 1, len(t)), 240) * 0.18
    lfo = 0.7 + 0.3 * np.sin(2 * np.pi * t / d * 2)
    x *= lfo
    fade = int(0.9 * SR)
    x[:fade] *= np.linspace(0, 1, fade)
    x[-fade:] *= np.linspace(1, 0, fade)
    return x


def air_whoosh(d: float = 0.9) -> np.ndarray:
    t = t_(d)
    n = rng.normal(0, 1, len(t))
    sweep = 220 + 3800 * np.sin(np.pi * t / d) ** 2
    x = lowpass(n, sweep) * np.sin(np.pi * t / d) ** 1.7
    return reverb(x, 0.7, 0.14)


def tense_pulse(d: float = 2.2, bpm: float = 128) -> np.ndarray:
    t = t_(d)
    beat = 60 / bpm
    x = np.zeros_like(t)
    k = 0
    while k * beat < d:
        i = int(k * beat * SR)
        n = min(int(0.16 * SR), len(t) - i)
        seg = t[:n]
        f = 90 + 30 * (k % 2)
        x[i:i + n] += np.sin(2 * np.pi * f * seg) * np.exp(-seg * 26) * (0.8 if k % 4 == 0 else 0.45)
        k += 1
    pad = lowpass(rng.normal(0, 1, len(t)), 400) * 0.05
    return x + pad


LIB = {
    "x-riser-long": riser_long,
    "x-sub-drop": sub_drop,
    "x-deep-boom": deep_boom,
    "x-metallic-hit": metallic_hit,
    "x-hybrid-impact": hybrid_impact,
    "x-reverse-swell": reverse_swell,
    "x-glass-shimmer": glass_shimmer,
    "x-data-scan": data_scan,
    "x-mechanical-lock": mechanical_lock,
    "x-ambient-drone": ambient_drone,
    "x-air-whoosh": air_whoosh,
    "x-tense-pulse": tense_pulse,
}


def write(path: Path, x: np.ndarray) -> None:
    x = normalize(x)
    data = (np.clip(x, -1, 1) * 32767).astype(np.int16)
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(data.tobytes())


def main() -> int:
    OUT.mkdir(parents=True, exist_ok=True)
    for name, fn in LIB.items():
        write(OUT / f"{name}.wav", fn())
        print(f"[ok] {name}.wav  {len(fn())/SR:.2f}s")
    print(f"共 {len(LIB)} 个，输出到 {OUT}")
    return 0


if __name__ == "__main__":
    sys.exit(main())