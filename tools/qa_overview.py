"""生成成片时间总览：按固定间隔平铺缩略图 + 黑场/静止检测。

吸收自 remotion-director 的 review 思路：评审不只看单帧，也要看时间。

    python tools/qa_overview.py what_if
    python tools/qa_overview.py what_if --step 2 --cols 8

输出：
  episodes/<slug>/qa/overview.png   时间总览（含时间码）
  episodes/<slug>/qa/overview.txt   黑场 / 静止段报告
"""
from __future__ import annotations

import argparse
import json
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
EP = ROOT / "episodes"
FF = shutil.which("ffmpeg") or "ffmpeg"
FFPROBE = shutil.which("ffprobe") or "ffprobe"


def duration_of(path: Path) -> float:
    out = subprocess.run(
        [FFPROBE, "-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", str(path)],
        capture_output=True, text=True, check=True,
    ).stdout.strip()
    return float(out)


def grab(path: Path, t: float, dst: Path, width: int) -> bool:
    r = subprocess.run(
        [FF, "-v", "error", "-y", "-ss", f"{t:.3f}", "-i", str(path), "-frames:v", "1",
         "-vf", f"scale={width}:-2", str(dst)],
        capture_output=True,
    )
    return r.returncode == 0 and dst.exists()


def detect_black(path: Path) -> list[str]:
    r = subprocess.run(
        [FF, "-hide_banner", "-i", str(path), "-vf", "blackdetect=d=0.25:pix_th=0.06", "-an", "-f", "null", "-"],
        capture_output=True, text=True,
    )
    return re.findall(r"black_start:[\d.]+ black_end:[\d.]+ black_duration:[\d.]+", r.stderr)


def detect_freeze(path: Path) -> list[str]:
    r = subprocess.run(
        [FF, "-hide_banner", "-i", str(path), "-vf", "freezedetect=n=0.003:d=1.2", "-an", "-f", "null", "-"],
        capture_output=True, text=True,
    )
    return re.findall(r"freeze_start: [\d.]+", r.stderr)


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("slug")
    ap.add_argument("--step", type=float, default=2.0)
    ap.add_argument("--cols", type=int, default=8)
    ap.add_argument("--width", type=int, default=320)
    a = ap.parse_args()

    final = EP / a.slug / "out" / f"{a.slug}_final.mp4"
    if not final.exists():
        print(f"[FAIL] 找不到成片 {final}")
        return 1
    data = json.loads((EP / a.slug / "content.json").read_text(encoding="utf-8"))
    dur = duration_of(final)
    stamps = []
    t = 0.0
    while t < dur - 0.05:
        stamps.append(round(t, 2))
        t += a.step
    if stamps and stamps[-1] < dur - 0.2:
        stamps.append(round(dur - 0.05, 2))

    qa = EP / a.slug / "qa"
    qa.mkdir(parents=True, exist_ok=True)

    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as tmp:
        tiles = []
        for i, ts in enumerate(stamps):
            p = Path(tmp) / f"{i:04d}.png"
            if grab(final, ts, p, a.width):
                tiles.append((ts, p))
        if not tiles:
            print("[FAIL] 没抽到帧")
            return 1
        first = Image.open(tiles[0][1])
        tw, th = first.size
        first.close()
        cols = a.cols
        rows = (len(tiles) + cols - 1) // cols
        label_h = 26
        sheet = Image.new("RGB", (cols * tw, rows * (th + label_h)), (8, 8, 10))
        draw = ImageDraw.Draw(sheet)
        for i, (ts, p) in enumerate(tiles):
            im = Image.open(p).convert("RGB")
            x = (i % cols) * tw
            y = (i // cols) * (th + label_h)
            sheet.paste(im, (x, y))
            im.close()
            draw.text((x + 6, y + th + 5), f"{ts:6.2f}s", fill=(200, 190, 170))
        out = qa / "overview.png"
        sheet.save(out)
        print(f"[OK] {out}  {sheet.size[0]}x{sheet.size[1]}  {len(tiles)} 格 / {a.step}s")

    black = detect_black(final)
    freeze = detect_freeze(final)
    report = [
        f"file: {final}",
        f"duration: {dur:.2f}s",
        f"scenes: {len(data['scenes'])}",
        f"overview: episodes/{a.slug}/qa/overview.png",
        "",
        f"black segments (>0.25s): {len(black)}",
        *[f"  {b}" for b in black],
        "",
        f"freeze starts (>1.2s): {len(freeze)}",
        *[f"  {f}" for f in freeze],
    ]
    rp = qa / "overview.txt"
    rp.write_text("\n".join(report) + "\n", encoding="utf-8")
    print(f"[OK] {rp}")
    for line in report[4:]:
        print(line)
    return 0 if not black else 2


if __name__ == "__main__":
    sys.exit(main())