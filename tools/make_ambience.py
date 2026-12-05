#!/usr/bin/env python3
"""生成环境声（雨 / 风 / 房间底噪 / 钟 / 火车 / 街道 / 火）。

规则：画面里出现什么环境，就必须有对应的环境声垫在下面。
这些是可无缝循环的 16 秒立体声底噪，默认写到
remotion-app/public/audio/amb/，由 content.json 的 scene.amb 引用。

用法：
  python tools/make_ambience.py            # 生成全部
  python tools/make_ambience.py rain wind  # 只生成指定几个
"""
from __future__ import annotations

import sys
from pathlib import Path

import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

SR = 48000
DUR = 16.0
FADE = 0.8
OUT = Path(__file__).resolve().parent.parent / "remotion-app" / "public" / "audio" / "amb"
OUT.mkdir(parents=True, exist_ok=True)


def bandpass(x: np.ndarray, lo: float, hi: float, order: int = 4) -> np.ndarray:
    sos = butter(order, [lo, hi], btype="band", fs=SR, output="sos")
    return sosfilt(sos, x)


def lowpass(x: np.ndarray, f: float, order: int = 4) -> np.ndarray:
    sos = butter(order, f, btype="low", fs=SR, output="sos")
    return sosfilt(sos, x)


def highpass(x: np.ndarray, f: float, order: int = 4) -> np.ndarray:
    sos = butter(order, f, btype="high", fs=SR, output="sos")
    return sosfilt(sos, x)


def rms_norm(x: np.ndarray, db: float) -> np.ndarray:
    r = np.sqrt(np.mean(x**2) + 1e-12)
    return x * (10 ** (db / 20) / r)


def loopify(x: np.ndarray) -> np.ndarray:
    """把尾部交叉淡化进头部，得到真正无缝的循环。"""
    n = int(DUR * SR)
    f = int(FADE * SR)
    y = x[: n + f]
    t = np.linspace(0, np.pi / 2, f)[:, None]
    y[:f] = y[:f] * np.sin(t) ** 2 + y[n : n + f] * np.cos(t) ** 2
    return y[:n]


def stereo(left: np.ndarray, right: np.ndarray) -> np.ndarray:
    return np.stack([left, right], axis=1)


def save(name: str, x: np.ndarray) -> None:
    peak = np.max(np.abs(x)) + 1e-9
    if peak > 0.95:
        x = x * (0.95 / peak)
    path = OUT / f"{name}.wav"
    wavfile.write(path, SR, (x * 32767).astype(np.int16))
    rms = 20 * np.log10(np.sqrt(np.mean(x**2)) + 1e-12)
    print(f"  {path.name:16s} {len(x) / SR:5.1f}s  rms {rms:6.1f} dBFS")


def n_samples() -> int:
    return int((DUR + FADE) * SR)


def rain(rng: np.random.Generator, muffled: bool = False) -> np.ndarray:
    n = n_samples()
    out = []
    for _ in range(2):
        base = rng.standard_normal(n)
        body = bandpass(base, 900, 7000) * 0.9 + bandpass(base, 2500, 9000) * 0.35
        # 雨的强弱有慢起伏，听着才像雨，不像白噪声
        slow = 0.82 + 0.18 * np.sin(np.linspace(0, 2 * np.pi * 3, n) + rng.uniform(0, 6))
        body *= slow
        # 雨滴：短促的高频衰减
        drops = np.zeros(n)
        for _ in range(150):
            t0 = rng.integers(0, n - 3000)
            ln = rng.integers(900, 2600)
            f = rng.uniform(2600, 7200)
            env = np.exp(-np.arange(ln) / (ln / 4.5))
            drops[t0 : t0 + ln] += np.sin(2 * np.pi * f * np.arange(ln) / SR) * env * rng.uniform(0.06, 0.2)
        # 远处低频轰鸣
        rumble = lowpass(rng.standard_normal(n), 220) * 0.5
        ch = body + drops + rumble
        if muffled:
            ch = lowpass(ch, 1400) * 1.1
        out.append(ch)
    x = stereo(*out)
    return loopify(rms_norm(x, -22 if not muffled else -24))


def wind(rng: np.random.Generator) -> np.ndarray:
    n = n_samples()
    t = np.arange(n) / SR
    out = []
    for k in range(2):
        src = rng.standard_normal(n)
        # 布朗噪声：低频的“呼呼”声
        brown = lowpass(np.cumsum(src) / np.sqrt(n), 420)
        gust = 0.55 + 0.45 * np.sin(2 * np.pi * (0.11 + 0.03 * k) * t + rng.uniform(0, 6)) ** 2
        hiss = bandpass(src, 300, 1800) * 0.12
        out.append(brown * gust + hiss)
    return loopify(rms_norm(stereo(*out), -26))


def room(rng: np.random.Generator) -> np.ndarray:
    n = n_samples()
    out = []
    for _ in range(2):
        src = rng.standard_normal(n)
        brown = lowpass(np.cumsum(src) / np.sqrt(n), 160)
        hum = np.sin(2 * np.pi * 50 * np.arange(n) / SR) * 0.012
        out.append(brown + hum)
    return loopify(rms_norm(stereo(*out), -30))


def clock(rng: np.random.Generator) -> np.ndarray:
    n = n_samples()
    out = np.zeros(n)
    step = SR
    for i, t0 in enumerate(range(int(0.3 * SR), n - SR // 2, step)):
        freq = 1750 if i % 2 == 0 else 1350
        ln = 1500
        env = np.exp(-np.arange(ln) / 260)
        tick = np.sin(2 * np.pi * freq * np.arange(ln) / SR) * env * 0.5
        tick += rng.standard_normal(ln) * env * 0.12
        thump = np.sin(2 * np.pi * 190 * np.arange(900) / SR) * np.exp(-np.arange(900) / 180) * 0.22
        out[t0 : t0 + ln] += tick
        out[t0 : t0 + 900] += thump
    # 轻微的房间底
    out += lowpass(rng.standard_normal(n), 300) * 0.02
    soft = np.tanh(stereo(out, np.roll(out, 37)) * 1.15)
    return loopify(rms_norm(soft, -27))


def train(rng: np.random.Generator) -> np.ndarray:
    n = n_samples()
    t = np.arange(n) / SR
    out = []
    for k in range(2):
        rumble = lowpass(rng.standard_normal(n), 140) * 0.9
        rumble += np.sin(2 * np.pi * 46 * t) * 0.05
        clack = np.zeros(n)
        period = int(0.78 * SR)
        for t0 in range(int(rng.uniform(0, 0.3) * SR), n - 6000, period):
            for off, amp in ((0, 0.55), (int(0.11 * SR), 0.4)):
                ln = 5000
                env = np.exp(-np.arange(ln) / 900)
                hit = np.sin(2 * np.pi * 68 * np.arange(ln) / SR) * env * amp
                hit += rng.standard_normal(ln) * env * 0.08
                clack[t0 + off : t0 + off + ln] += hit
        hiss = bandpass(rng.standard_normal(n), 400, 2600) * 0.03
        out.append(rumble + clack + hiss)
    return loopify(rms_norm(stereo(*out), -23))


def street(rng: np.random.Generator) -> np.ndarray:
    n = n_samples()
    t = np.arange(n) / SR
    out = []
    for k in range(2):
        distant = bandpass(rng.standard_normal(n), 120, 900) * 0.5
        hum = np.sin(2 * np.pi * (58 + k) * t) * 0.02
        # 偶尔一辆车从远处开过
        car = np.zeros(n)
        for _ in range(2):
            t0 = rng.integers(0, n - SR * 3)
            ln = int(rng.uniform(1.8, 3.0) * SR)
            env = np.sin(np.linspace(0, np.pi, ln)) ** 2
            car[t0 : t0 + ln] += bandpass(rng.standard_normal(ln), 180, 1400) * env * 0.25
        out.append(distant + hum + car)
    return loopify(rms_norm(stereo(*out), -27))


def fire(rng: np.random.Generator) -> np.ndarray:
    n = n_samples()
    out = []
    for _ in range(2):
        bed = lowpass(rng.standard_normal(n), 500) * 0.5
        crackle = np.zeros(n)
        for _ in range(90):
            t0 = rng.integers(0, n - 3000)
            ln = rng.integers(400, 2200)
            env = np.exp(-np.arange(ln) / (ln / 5))
            crackle[t0 : t0 + ln] += rng.standard_normal(ln) * env * rng.uniform(0.1, 0.35)
        out.append(bed + highpass(crackle, 1200))
    return loopify(rms_norm(stereo(*out), -24))


def water(rng: np.random.Generator) -> np.ndarray:
    """夜湖 / 河边：很轻的水声。"""
    n = n_samples()
    out = []
    for _ in range(2):
        bed = lowpass(rng.standard_normal(n), 700) * 0.4
        ripples = np.zeros(n)
        for _ in range(40):
            t0 = rng.integers(0, n - 8000)
            ln = rng.integers(2500, 8000)
            env = np.sin(np.linspace(0, np.pi, ln)) ** 2
            ripples[t0 : t0 + ln] += bandpass(rng.standard_normal(ln), 300, 1600) * env * 0.18
        out.append(bed + ripples)
    return loopify(rms_norm(stereo(*out), -28))


REGISTRY = {
    "rain": lambda r: rain(r),
    "rain-window": lambda r: rain(r, muffled=True),
    "wind": wind,
    "room": room,
    "clock": clock,
    "train": train,
    "street": street,
    "fire": fire,
    "water": water,
}


def main() -> int:
    wanted = sys.argv[1:] or list(REGISTRY)
    bad = [w for w in wanted if w not in REGISTRY]
    if bad:
        print(f"未知环境声：{', '.join(bad)}；可选：{', '.join(REGISTRY)}")
        return 2
    print(f"输出目录：{OUT}")
    for name in wanted:
        rng = np.random.default_rng(abs(hash(name)) % (2**32))
        save(name, REGISTRY[name](rng))
    print("完成。content.json 的 scene 里写 \"amb\": \"rain\" 即可引用。")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())