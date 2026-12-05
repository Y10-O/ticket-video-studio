"""为一期视频生成专属音效，降低跨期重复感。

    python tools/make_sfx_episode.py first_love --theme dark --seed 20261130

输出：remotion-app/public/audio/sfx/ep_<slug>/*.wav
在 content.json 顶层加 "sfxDir": "ep_<slug>"，SFX 里用 "@<name>" 引用。

主题决定音色基底：
  dark  低频厚、混响长（怀旧 / 记忆 / 夜里）
  warm  中频圆润、木质感（人物 / 情感）
  tech  方波、扫描、金属（科技 / 数据）
  paper 高频噪声、纸张与玻璃（文献 / 手作）
"""
from __future__ import annotations

import argparse
import wave
from pathlib import Path

import numpy as np

SR = 44100
APP = Path(__file__).resolve().parent.parent / "remotion-app"
SFX = APP / "public" / "audio" / "sfx"

THEMES = {
    "dark": {"base": (54, 96), "air": (200, 900), "rev": 1.8, "tone": "sine"},
    "warm": {"base": (110, 220), "air": (400, 1600), "rev": 1.1, "tone": "tri"},
    "tech": {"base": (220, 620), "air": (1200, 6000), "rev": 0.5, "tone": "square"},
    "paper": {"base": (300, 700), "air": (2500, 9000), "rev": 0.7, "tone": "sine"},
}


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
    fade = min(len(x), 600)
    x[-fade:] *= np.linspace(1, 0, fade)
    m = np.abs(x).max()
    return x / (m + 1e-9) * peak


def reverb(x: np.ndarray, seconds: float, mix: float, rng: np.random.Generator) -> np.ndarray:
    n = int(seconds * SR)
    ir = rng.normal(0, 1, n) * np.exp(-np.arange(n) / SR * 3.6)
    ir[: int(0.02 * SR)] = 0
    L = 1 << int(np.ceil(np.log2(len(x) + n)))
    wet = np.fft.irfft(np.fft.rfft(x, L) * np.fft.rfft(ir, L), L)[: len(x)]
    wet /= np.abs(wet).max() + 1e-9
    return (1 - mix) * x + mix * wet * np.abs(x).max()


def osc(d: float, f: float, kind: str, rng: np.random.Generator) -> np.ndarray:
    t = t_(d)
    f = f * (1 + rng.uniform(-0.03, 0.03))
    if kind == "square":
        return np.sign(np.sin(2 * np.pi * f * t)) * 0.5
    if kind == "tri":
        return 2 * np.abs(2 * (t * f - np.floor(t * f + 0.5))) - 1
    return np.sin(2 * np.pi * f * t)


def whoosh(d: float, lo: float, hi: float, rng: np.random.Generator, peak: float = 0.62) -> np.ndarray:
    t = t_(d)
    x = rng.normal(0, 1, len(t))
    cut = lo * (hi / lo) ** np.clip(t / (d * peak), 0, 1)
    y = bandpass(x, np.min(cut) * 0.5, np.max(cut))
    y *= np.sin(np.pi * np.clip(t / d, 0, 1)) ** 1.4
    return normalize(y, 0.62)


def hit(d: float, f0: float, rng: np.random.Generator, noise_amt: float = 0.3) -> np.ndarray:
    n = int(SR * d)
    t = np.arange(n) / SR
    body = np.sin(2 * np.pi * f0 * t * (1 - 0.45 * t / d)) * env(n, 0.002, d * 0.32)
    body += 0.5 * np.sin(2 * np.pi * f0 * 2.01 * t) * env(n, 0.002, d * 0.16)
    nz = rng.normal(0, 1, n) * env(n, 0.001, 0.05) * noise_amt
    nz = bandpass(nz, 900, 5200)
    return normalize(body + nz, 0.82)


def tick(d: float, f: float, rng: np.random.Generator) -> np.ndarray:
    n = int(SR * d)
    t = np.arange(n) / SR
    x = np.sin(2 * np.pi * f * t) * env(n, 0.0008, d * 0.25)
    x += rng.normal(0, 1, n) * env(n, 0.0005, 0.008) * 0.25
    return normalize(x, 0.5)


def chime(d: float, f: float, rng: np.random.Generator) -> np.ndarray:
    t = t_(d)
    parts = [1.0, 2.01, 2.99, 4.07]
    x = sum(np.sin(2 * np.pi * f * p * t + rng.uniform(0, 6.28)) * (0.7 ** i) for i, p in enumerate(parts))
    x *= env(len(t), 0.003, d * 0.5)
    return normalize(x, 0.55)


def riser(d: float, lo: float, hi: float, rng: np.random.Generator) -> np.ndarray:
    t = t_(d)
    x = rng.normal(0, 1, len(t))
    cut = lo + (hi - lo) * (t / d) ** 2
    y = bandpass(x, np.min(cut), np.max(cut))
    y *= (t / d) ** 1.6
    return normalize(y, 0.6)


def drone(d: float, f: float, rng: np.random.Generator) -> np.ndarray:
    t = t_(d)
    x = np.sin(2 * np.pi * f * t) * 0.5 + np.sin(2 * np.pi * f * 1.5 * t) * 0.22
    x *= 0.6 + 0.4 * np.sin(2 * np.pi * 0.11 * t)
    x += rng.normal(0, 1, len(t)) * 0.06
    return normalize(lowpass(x, 400), 0.35)


def paper(d: float, rng: np.random.Generator) -> np.ndarray:
    n = int(SR * d)
    x = rng.normal(0, 1, n)
    grain = np.abs(rng.normal(0, 1, n)) ** 3
    y = bandpass(x * (0.3 + grain), 1800, 9000)
    y *= env(n, 0.01, d * 0.5)
    return normalize(y, 0.45)


def metal(d: float, f: float, rng: np.random.Generator) -> np.ndarray:
    t = t_(d)
    parts = [1.0, 2.76, 5.4, 8.9]
    x = sum(np.sin(2 * np.pi * f * p * t + rng.uniform(0, 6.28)) * (0.62 ** i) for i, p in enumerate(parts))
    x *= env(len(t), 0.001, d * 0.3)
    return normalize(x, 0.6)


def write(path: Path, x: np.ndarray) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    data = np.clip(x, -1, 1)
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((data * 32767).astype(np.int16).tobytes())


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("slug")
    ap.add_argument("--theme", default="dark", choices=list(THEMES))
    ap.add_argument("--seed", type=int, default=20261130)
    a = ap.parse_args()

    cfg = THEMES[a.theme]
    rng = np.random.default_rng(a.seed)
    out = SFX / f"ep_{a.slug}"
    lo, hi = cfg["base"]
    alo, ahi = cfg["air"]
    rev = cfg["rev"]
    tone = cfg["tone"]

    made: list[str] = []

    def save(name: str, x: np.ndarray) -> None:
        write(out / f"{name}.wav", reverb(x, rev * 0.6, 0.22, rng) if len(x) > 400 else x)
        made.append(name)

    save("tick", tick(0.16, rng.uniform(900, 1600), rng))
    save("tick-soft", tick(0.22, rng.uniform(500, 900), rng))
    save("whoosh-a", whoosh(0.85, alo, ahi, rng))
    save("whoosh-b", whoosh(1.1, alo * 0.8, ahi * 1.3, rng, 0.5))
    save("hit-soft", hit(0.9, rng.uniform(lo, hi), rng, 0.2))
    save("hit-deep", hit(1.8, rng.uniform(lo * 0.6, lo), rng, 0.25))
    save("glass", chime(1.3, rng.uniform(700, 1100), rng))
    save("chime", chime(1.6, rng.uniform(400, 620), rng))
    save("metal", metal(0.9, rng.uniform(240, 420), rng))
    save("riser", riser(1.6, alo, ahi * 1.2, rng))
    save("drone", drone(6.0, rng.uniform(lo * 0.9, lo * 1.4), rng))
    save("paper", paper(0.7, rng))
    # 变体：让 16 镜每镜 2 个事件音时，同一素材全片不超过 2 次
    save("tick-low", tick(0.22, rng.uniform(300, 520), rng))
    save("whoosh-c", whoosh(0.62, alo * 1.2, ahi * 0.9, rng, 0.55))
    save("hit-mid", hit(1.25, rng.uniform(lo * 1.6, hi), rng, 0.3))
    save("glass-soft", chime(1.0, rng.uniform(1100, 1500), rng))
    save("chime-low", chime(2.1, rng.uniform(220, 340), rng))
    save("metal-low", metal(1.35, rng.uniform(140, 240), rng))
    save("metal-high", metal(0.68, rng.uniform(520, 760), rng))
    save("riser-soft", riser(1.15, alo * 0.7, ahi * 0.7, rng))
    save("drone-high", drone(5.0, rng.uniform(lo * 1.4, max(lo * 1.5, hi) * 1.05), rng))
    save("paper-soft", paper(1.15, rng))
    save("paper-rip", paper(0.46, rng))

    print(f"[ok] {len(made)} 个音效 → {out}")
    for m in made:
        print("  @", m)
    print(f'在 content.json 加： "sfxDir": "ep_{a.slug}"')
    return 0


if __name__ == "__main__":
    raise SystemExit(main())