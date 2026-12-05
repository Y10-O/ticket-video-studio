"""合成 letter 风格专用的克制音效（48k / 16bit / stereo）。

比现成素材更干净：噪声经带通、正弦泛音、指数包络，避免电子提示音。
输出：remotion-app/public/audio/sfx/custom/*.wav
"""
import numpy as np
from pathlib import Path
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

SR = 48000
OUT = Path(__file__).resolve().parent.parent / "remotion-app" / "public" / "audio" / "sfx" / "custom"
OUT.mkdir(parents=True, exist_ok=True)
rng = np.random.default_rng(7)


def env(n, attack, decay, curve=2.0):
    a = max(1, int(attack * SR))
    d = max(1, n - a)
    e = np.ones(n)
    e[:a] = np.linspace(0, 1, a) ** 0.7
    e[a:] = np.exp(-np.linspace(0, 1, d) * curve * 6)
    return e


def bp(x, lo, hi, order=4):
    sos = butter(order, [lo / (SR / 2), hi / (SR / 2)], btype="band", output="sos")
    return sosfilt(sos, x)


def hp(x, f, order=4):
    sos = butter(order, f / (SR / 2), btype="high", output="sos")
    return sosfilt(sos, x)


def lp(x, f, order=4):
    sos = butter(order, f / (SR / 2), btype="low", output="sos")
    return sosfilt(sos, x)


def norm(x, peak=0.9):
    m = np.max(np.abs(x)) or 1
    return x / m * peak


def stereo(x, width=0.15):
    n = len(x)
    d = int(SR * 0.004)
    l = np.copy(x)
    r = np.copy(x)
    r[d:] = x[:-d] * (1 - width) + x[d:] * width
    return np.stack([l, r], axis=1)


def write(name, x):
    x = norm(x, 0.85)
    wavfile.write(OUT / f"{name}.wav", SR, (stereo(x) * 32767).astype(np.int16))
    print("[SFX]", name, f"{len(x)/SR:.2f}s")


def hush_whoosh():
    n = int(1.9 * SR)
    t = np.arange(n) / SR
    noise = rng.standard_normal(n)
    # 噪声中心频率缓慢上扬再落下
    band = bp(noise, 300, 2800)
    e = np.sin(np.pi * np.clip(t / 1.9, 0, 1)) ** 2.2
    # 低频空气感
    air = lp(rng.standard_normal(n), 220) * 0.5
    x = (band * 0.75 + air) * e
    return x


def sub_drop():
    # 更低、更纯的低频：48 → 20 Hz，去掉高频 click
    n = int(2.9 * SR)
    t = np.arange(n) / SR
    f = 48 * np.exp(-t * 0.7) + 20
    phase = 2 * np.pi * np.cumsum(f) / SR
    tone = np.sin(phase) * np.exp(-t * 0.9)
    thud = np.sin(2 * np.pi * 52 * t) * np.exp(-t * 4.0) * 0.5
    tail = lp(rng.standard_normal(n), 70) * np.exp(-t * 0.8) * 0.25
    return tone * 1.0 + thud + tail


def paper_slide():
    n = int(0.52 * SR)
    t = np.arange(n) / SR
    noise = hp(rng.standard_normal(n), 1400)
    # 轻微幅度调制，像纸面摩擦
    mod = 0.7 + 0.3 * np.sin(2 * np.pi * 13 * t + 0.4)
    e = np.exp(-t * 7.5) * (1 - np.exp(-t * 90))
    return noise * mod * e * 0.8


def glass_chime():
    n = int(2.2 * SR)
    t = np.arange(n) / SR
    parts = [1046.5, 1568.0, 2093.0, 2637.0]
    amps = [1.0, 0.55, 0.3, 0.16]
    x = np.zeros(n)
    for f, a in zip(parts, amps):
        det = f * (1 + rng.normal(0, 0.0015))
        x += a * np.sin(2 * np.pi * det * t + rng.uniform(0, 6.28)) * np.exp(-t * (2.2 + 0.5 * parts.index(f)))
    strike = hp(rng.standard_normal(n), 3000) * np.exp(-t * 60) * 0.16
    return x * 0.75 + strike


def wax_stamp():
    # 火漆：低频 thud 为主，砂砾压到 250–1100 Hz 且更轻
    n = int(1.9 * SR)
    t = np.arange(n) / SR
    thud = np.sin(2 * np.pi * (58 * np.exp(-t * 5) + 28) * t) * np.exp(-t * 2.8)
    grit = bp(rng.standard_normal(n), 250, 1100) * np.exp(-t * 14) * 0.18
    tail = lp(rng.standard_normal(n), 90) * np.exp(-t * 2.0) * 0.2
    return thud * 0.95 + grit + tail


def soft_tick():
    n = int(0.16 * SR)
    t = np.arange(n) / SR
    x = bp(rng.standard_normal(n), 1200, 3800) * np.exp(-t * 90) * 0.6
    x += np.sin(2 * np.pi * 2200 * t) * np.exp(-t * 110) * 0.2
    return x


write("hush-whoosh", hush_whoosh())
write("sub-drop", sub_drop())
write("paper-slide", paper_slide())
write("glass-chime", glass_chime())
write("wax-stamp", wax_stamp())
write("soft-tick", soft_tick())
