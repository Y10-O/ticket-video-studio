"""横屏成片 → 抖音竖屏 1080×1920（模糊背景 + 居中成片 + 可选上下文字）。

用法：
  python tools/portrait.py example
  python tools/portrait.py example --headline "五一档票务" --footline "扫码购票"
  python tools/portrait.py example --start 0 --duration 8 --out ./out/test.mp4

输出默认：episodes/<slug>/out/<slug>_portrait.mp4
"""
from __future__ import annotations

import argparse
import shutil
import subprocess
import sys
from pathlib import Path

try:
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
except Exception:
    pass

ROOT = Path(__file__).resolve().parent.parent
FF = shutil.which("ffmpeg") or "ffmpeg"
FFPROBE = shutil.which("ffprobe") or "ffprobe"

W, H = 1080, 1920
FONTS = [
    r"C:\Windows\Fonts\msyhbd.ttc",
    r"C:\Windows\Fonts\msyh.ttc",
    r"C:\Windows\Fonts\simhei.ttf",
]


def find_font() -> str | None:
    for p in FONTS:
        if Path(p).exists():
            return p
    return None


def esc_path(p: str) -> str:
    """ffmpeg filter 内 Windows 路径：反斜杠转正斜杠，冒号转义。"""
    return p.replace("\\", "/").replace(":", chr(92) + ":")


def esc_text(t: str) -> str:
    """drawtext 文本转义：反斜杠、冒号、单引号、百分号。"""
    return (t.replace("\\", "\\\\").replace(":", chr(92) + ":")
             .replace("'", chr(92) + "'").replace("%", chr(92) + "%"))


def probe(path: Path) -> tuple[int, int, float]:
    out = subprocess.run(
        [FFPROBE, "-v", "error", "-select_streams", "v:0",
         "-show_entries", "stream=width,height:format=duration",
         "-of", "csv=p=0", str(path)],
        capture_output=True, text=True,
    ).stdout.strip().splitlines()
    w = h = 0
    dur = 0.0
    for line in out:
        parts = line.split(",")
        if len(parts) >= 2 and parts[0].isdigit():
            w, h = int(parts[0]), int(parts[1])
        else:
            try:
                dur = float(parts[0])
            except ValueError:
                pass
    return w, h, dur


def build_filter(fg_h: int, y: int, headline: str | None, footline: str | None) -> str:
    parts = [
        "[0:v]split=2[bga][fga]",
        "[bga]scale=1080:1920:force_original_aspect_ratio=increase,"
        "crop=1080:1920,gblur=sigma=28,eq=brightness=-0.15:saturation=0.85[bg]",
        f"[fga]scale=1080:-2[fg]",
        f"[bg][fg]overlay=0:{y}[base]",
    ]
    cur = "base"
    font = find_font()
    if font and (headline or footline):
        fp = esc_path(font)
        if headline:
            size = 76 if len(headline) <= 12 else 60 if len(headline) <= 18 else 46
            parts.append(
                f"[{cur}]drawtext=fontfile='{fp}':text='{esc_text(headline)}':"
                f"fontcolor=white:fontsize={size}:borderw=4:bordercolor=black@0.55:"
                f"x=(w-text_w)/2:y={max(60, y - size - 120)}[h1]"
            )
            cur = "h1"
        if footline:
            size2 = 44 if len(footline) <= 20 else 34
            parts.append(
                f"[{cur}]drawtext=fontfile='{fp}':text='{esc_text(footline)}':"
                f"fontcolor=white@0.92:fontsize={size2}:borderw=3:bordercolor=black@0.45:"
                f"x=(w-text_w)/2:y={min(H - size2 - 90, y + fg_h + 150)}[h2]"
            )
            cur = "h2"
    parts.append(f"[{cur}]format=yuv420p[vout]")
    return ";".join(parts)


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("slug")
    ap.add_argument("--src", default="", help="源视频，默认 episodes/<slug>/out/<slug>_final.mp4")
    ap.add_argument("--out", default="")
    ap.add_argument("--headline", default="", help="上部标题（可选）")
    ap.add_argument("--footline", default="", help="下部信息（可选）")
    ap.add_argument("--start", type=float, default=0.0, help="起始秒（调试用）")
    ap.add_argument("--duration", type=float, default=0.0, help="时长秒（调试用）")
    ap.add_argument("--crf", type=int, default=20)
    args = ap.parse_args()

    src = Path(args.src) if args.src else ROOT / "episodes" / args.slug / "out" / f"{args.slug}_final.mp4"
    if not src.exists():
        raise SystemExit(f"找不到源视频：{src}")
    out = Path(args.out) if args.out else ROOT / "episodes" / args.slug / "out" / f"{args.slug}_portrait.mp4"
    out.parent.mkdir(parents=True, exist_ok=True)

    sw, sh, sdur = probe(src)
    if sw <= 0:
        raise SystemExit("读不到源视频分辨率")
    fg_h = round(1080 * sh / sw / 2) * 2
    y = (H - fg_h) // 2
    print(f"源：{sw}x{sh} {sdur:.1f}s → 竖屏 {W}x{H}，成片区 {W}x{fg_h} @ y={y}")

    vf = build_filter(fg_h, y, args.headline or None, args.footline or None)
    cmd = [FF, "-y", "-i", str(src)]
    if args.start > 0:
        cmd += ["-ss", str(args.start)]
    if args.duration > 0:
        cmd += ["-t", str(args.duration)]
    cmd += [
        "-filter_complex", vf,
        "-map", "[vout]", "-map", "0:a?",
        "-c:v", "libx264", "-preset", "medium", "-crf", str(args.crf),
        "-c:a", "aac", "-b:a", "192k",
        "-movflags", "+faststart",
        str(out),
    ]
    t0 = __import__("time").time()
    r = subprocess.run(cmd)
    if r.returncode != 0:
        raise SystemExit(f"ffmpeg 失败（退出码 {r.returncode}）")
    cost = __import__("time").time() - t0
    w2, h2, d2 = probe(out)
    size = out.stat().st_size / 1024 / 1024
    print(f"完成：{out}\n  {w2}x{h2}  {d2:.1f}s  {size:.1f} MB  耗时 {cost:.1f}s")
    if (w2, h2) != (W, H):
        raise SystemExit(f"输出分辨率不对：{w2}x{h2}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
