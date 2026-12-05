"""渲染一期封面（只出抖音竖版 3:4）。

    python tools/render_cover.py agi_signals

输出：
  episodes/<slug>/out/cover_portrait.png   竖屏 1080×1440（唯一封面）

封面 composition 取 content.json 的 cover.compPortrait；
没有就回退 cover.comp43（并提示该组件可能不是竖版）。
"""
from __future__ import annotations

import argparse
import json
import subprocess
import sys
from pathlib import Path

try:
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
except Exception:
    pass

ROOT = Path(__file__).resolve().parent.parent
EPISODES = ROOT / "episodes"
APP = ROOT / "remotion-app"


def render(comp: str, out: Path) -> None:
    out.parent.mkdir(parents=True, exist_ok=True)
    cmd = f'npx remotion still {comp} "{out}" --log=error'
    print(">>", cmd)
    subprocess.run(cmd, cwd=str(APP), check=True, shell=True)
    print("[done]", out, f"{out.stat().st_size/1e6:.1f}MB")


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("slug")
    a = ap.parse_args()

    content = EPISODES / a.slug / "content.json"
    if not content.exists():
        print(f"[FAIL] 找不到 {content}")
        return 1

    data = json.loads(content.read_text(encoding="utf-8"))
    (APP / "src" / "data" / "current.json").write_text(
        json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8"
    )

    cover = data.get("cover") or {}
    comp = cover.get("compPortrait")
    if not comp:
        comp = cover.get("comp43", "CoverDouyin")
        print(f"[WARN] 本期没有 cover.compPortrait，回退 {comp}（请确认它输出的是 3:4 竖版）")

    out_dir = EPISODES / a.slug / "out"
    render(comp, out_dir / "cover_portrait.png")
    return 0


if __name__ == "__main__":
    sys.exit(main())