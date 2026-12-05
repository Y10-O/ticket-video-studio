"""单镜预览：只渲染指定镜头，30–60 秒看到改动结果。

解决了本期最大的时间浪费：改一镜要重渲全片，只能靠手工抽帧。

    python tools/preview_shot.py bianxingji 4
    python tools/preview_shot.py bianxingji 4,7,12
    python tools/preview_shot.py bianxingji 4-6 --no-render   # 只从已有成片抽帧

输出：
  episodes/<slug>/qa/preview/s04.mp4       单镜视频（带音频）
  episodes/<slug>/qa/preview/s04_sheet.png 首/中/尾三帧对照
"""
from __future__ import annotations

import argparse
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageDraw

try:
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
except Exception:
    pass

ROOT = Path(__file__).resolve().parent.parent
EP = ROOT / "episodes"
APP = ROOT / "remotion-app"
BEATS = APP / "src" / "data" / "beats.json"
CURRENT = APP / "src" / "data" / "current.json"
FPS = 30

NPX = shutil.which("npx") or shutil.which("npx.cmd") or "npx.cmd"

FF = shutil.which("ffmpeg") or "ffmpeg"


def shot_spans(data: dict, beats: list[float]) -> list[dict]:
    spans = []
    idx = 0
    for i, s in enumerate(data.get("scenes", [])):
        start = 0.0 if i == 0 else float(beats[min(idx, len(beats) - 1)])
        idx += int(s.get("beats", 0))
        end = float(beats[min(idx, len(beats) - 1)])
        spans.append({
            "index": i + 1,
            "id": s.get("id", ""),
            "kind": s.get("kind", ""),
            "start": start,
            "end": end,
            "beats": int(s.get("beats", 0)),
        })
    return spans


def parse_shots(text: str, n: int) -> list[int]:
    picked: list[int] = []
    for part in text.split(","):
        part = part.strip()
        if not part:
            continue
        if "-" in part:
            a, b = part.split("-", 1)
            picked.extend(range(int(a), int(b) + 1))
        else:
            picked.append(int(part))
    bad = [x for x in picked if x < 1 or x > n]
    if bad:
        raise SystemExit(f"[FAIL] 镜头号 {bad} 超出 1–{n}")
    return sorted(set(picked))


def grab(final: Path, t: float, dst: Path, width: int = 640) -> bool:
    r = subprocess.run(
        [FF, "-v", "error", "-y", "-ss", f"{max(0, t):.3f}", "-i", str(final),
         "-frames:v", "1", "-vf", f"scale={width}:-2", str(dst)],
        capture_output=True,
    )
    return r.returncode == 0 and dst.exists()


def sheet_for(src: Path, span: dict, out: Path, tmp: Path, offset: float = 0.0) -> None:
    width = 640
    th = round(width * 9 / 16)
    sheet = Image.new("RGB", (width * 3, th + 34), (10, 10, 12))
    draw = ImageDraw.Draw(sheet)
    for k, p in enumerate((0.15, 0.5, 0.85)):
        t = span["start"] + (span["end"] - span["start"]) * p
        dst = tmp / f"{k}.png"
        if not grab(src, max(0.0, t - offset), dst, width):
            continue
        im = Image.open(dst).convert("RGB")
        sheet.paste(im, (k * width, 0))
        im.close()
        draw.text((k * width + 6, th + 6),
                  f"#{span['index']} {span['kind']}  {t:6.2f}s", fill=(210, 200, 180))
    # 字幕安全线
    sy = int(866 * width / 1920)
    ny = int(800 * width / 1920)
    for k in range(3):
        draw.line([(k * width, sy), ((k + 1) * width, sy)], fill=(255, 120, 90), width=1)
        draw.line([(k * width, ny), ((k + 1) * width, ny)], fill=(90, 190, 255), width=1)
    sheet.save(out)


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("slug")
    ap.add_argument("shots", help="1-based，例如 4 / 4,7,12 / 4-6")
    ap.add_argument("--no-render", action="store_true", help="只从已有成片抽帧")
    ap.add_argument("--concurrency", type=int, default=12)
    ap.add_argument("--crf", type=int, default=18)
    ap.add_argument("--dry", action="store_true", help="只打印镜头帧区间")
    a = ap.parse_args()

    ep = EP / a.slug
    content = json.loads((ep / "content.json").read_text(encoding="utf-8"))
    beats = json.loads(BEATS.read_text(encoding="utf-8"))
    spans = shot_spans(content, beats)
    picked = parse_shots(a.shots, len(spans))

    if a.dry or a.no_render:
        for i in picked:
            s = spans[i - 1]
            f0, f1 = round(s["start"] * FPS), round(s["end"] * FPS)
            print(f"#{i:02d} {s['kind']:16s} {s['start']:7.2f}-{s['end']:7.2f}s  frames {f0}-{f1}")
        if a.dry:
            return 0

    if not a.no_render:
        # 引擎读 current.json，内容有任何变化都同步（只比 id 会导致改稿后预览还是旧内容）
        cur_text = CURRENT.read_text(encoding="utf-8") if CURRENT.exists() else ""
        new_text = json.dumps(content, ensure_ascii=False, indent=2)
        if cur_text != new_text:
            CURRENT.write_text(new_text, encoding="utf-8")
            print(f"[OK] current.json -> {content.get('id')}")

    final = ep / "out" / f"{a.slug}_final.mp4"
    qa = ep / "qa" / "preview"
    qa.mkdir(parents=True, exist_ok=True)

    for i in picked:
        s = spans[i - 1]
        f0, f1 = round(s["start"] * FPS), max(round(s["end"] * FPS) - 1, round(s["start"] * FPS))
        src = final
        if not a.no_render:
            out = qa / f"s{i:02d}.mp4"
            cmd = [
                NPX, "remotion", "render", "MainVideo", str(out),
                f"--frames={f0}-{f1}", f"--crf={a.crf}",
                f"--concurrency={a.concurrency}", "--log=error",
            ]
            print(f">> #{i:02d} frames {f0}-{f1}  {s['kind']}")
            r = subprocess.run(cmd, cwd=str(APP))
            if r.returncode != 0:
                print(f"[FAIL] #{i:02d} 渲染失败（rc={r.returncode}）")
                continue
            src = out
        if not src.exists():
            print(f"[FAIL] #{i:02d} 找不到源 {src}")
            continue
        tmp = qa / f"_tmp{i}"
        tmp.mkdir(exist_ok=True)
        sheet = qa / f"s{i:02d}_sheet.png"
        sheet_for(src, s, sheet, tmp, 0.0 if a.no_render else s["start"])
        for p in tmp.glob("*.png"):
            p.unlink(missing_ok=True)
        tmp.rmdir()
        print(f"[OK] {sheet}")
    return 0


if __name__ == "__main__":
    sys.exit(main())