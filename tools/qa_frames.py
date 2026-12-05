"""按分镜中点抽 100% 原图，供人工/模型逐帧检查。

    python tools/qa_frames.py proust
输出：episodes/<slug>/qa/f_<idx>_<kind>.png
"""
import json
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
EP = ROOT / "episodes"
FF = shutil.which("ffmpeg") or "ffmpeg"


def main() -> int:
    slug = sys.argv[1] if len(sys.argv) > 1 else "proust"
    final = EP / slug / "out" / f"{slug}_final.mp4"
    data = json.loads((EP / slug / "content.json").read_text(encoding="utf-8"))
    beats = json.loads((ROOT / "remotion-app/src/data/beats.json").read_text(encoding="utf-8"))
    out = EP / slug / "qa"
    out.mkdir(parents=True, exist_ok=True)
    idx = 0
    for i, s in enumerate(data["scenes"]):
        start = 0 if i == 0 else beats[idx]
        idx += s["beats"]
        end = beats[min(idx, len(beats) - 1)]
        t = (start + end) / 2
        dst = out / f"f{i+1:02d}_{s['kind']}.png"
        subprocess.run([FF, "-v", "error", "-y", "-ss", f"{t:.2f}", "-i", str(final),
                        "-frames:v", "1", str(dst)], check=True)
        print(f"[{i+1:02d}] {t:6.2f}s {s['kind']:<14} {dst.name}")
    print("[done]", out)
    return 0


if __name__ == "__main__":
    sys.exit(main())