"""一键：成片 → 竖屏适配 → 多账号本地发布。

用法：
  python tools/make_and_publish.py example --account <本地账号UUID> --title "标题"
  python tools/make_and_publish.py example --account id1,id2 --title "矩阵标题" --headline "五一档" --footline "扫码购票"
  python tools/make_and_publish.py example --account id1 --title "预演" --dry-run
  python tools/make_and_publish.py example --account id1 --title "横屏直发" --horizontal

流程：
  1. 找 episodes/<slug>/out/<slug>_final.mp4（缺了先跑 render_episode.py，或加 --render）
  2. 转 1080x1920 竖屏（默认；--horizontal 跳过）
  3. 调 publish_local.py 逐个账号发布并等待结果

注意：竖屏文件写在 episodes/<slug>/out/<slug>_portrait.mp4，
源成片更新后会自动重转。
"""
from __future__ import annotations

import argparse
import os
import subprocess
import sys
from pathlib import Path

try:
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
except Exception:
    pass

ROOT = Path(__file__).resolve().parent.parent
TOOLS = ROOT / "tools"
PY = sys.executable


def run(cmd: list[str]) -> int:
    print(f"\n$ {' '.join(cmd)}")
    env = {**os.environ, "PYTHONIOENCODING": "utf-8", "PYTHONUTF8": "1"}
    return subprocess.run(cmd, cwd=str(ROOT), env=env).returncode


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("slug")
    ap.add_argument("--account", required=True, help="本地频道账号 UUID，多个用逗号分隔")
    ap.add_argument("--title", required=True)
    ap.add_argument("--desc", default="")
    ap.add_argument("--headline", default="", help="竖屏上部标题")
    ap.add_argument("--footline", default="", help="竖屏下部信息")
    ap.add_argument("--horizontal", action="store_true", help="不转竖屏，直接发横屏成片")
    ap.add_argument("--render", action="store_true", help="成片不存在时自动渲染")
    ap.add_argument("--dry-run", action="store_true")
    args = ap.parse_args()

    out_dir = ROOT / "episodes" / args.slug / "out"
    final = out_dir / f"{args.slug}_final.mp4"
    portrait = out_dir / f"{args.slug}_portrait.mp4"

    if not final.exists():
        if not args.render:
            raise SystemExit(f"找不到成片：{final}\n先跑 python tools/render_episode.py {args.slug}，或加 --render")
        if run([PY, str(TOOLS / "render_episode.py"), args.slug]) != 0:
            raise SystemExit("渲染失败")

    video = final
    if not args.horizontal:
        stale = (not portrait.exists())
        if portrait.exists() and portrait.stat().st_mtime < final.stat().st_mtime:
            stale = True
        if stale:
            if args.dry_run:
                print(f"[dry-run] 将生成竖屏：{portrait}")
            else:
                if run([PY, str(TOOLS / "portrait.py"), args.slug, "--headline", args.headline,
                        "--footline", args.footline]) != 0:
                    raise SystemExit("竖屏转换失败")
                video = portrait
        else:
            print(f"竖屏已存在且比成片新，复用：{portrait}")
            video = portrait
        if args.dry_run:
            video = portrait

    cmd = [PY, str(TOOLS / "publish_local.py"), args.slug, "--account", args.account,
           "--title", args.title, "--desc", args.desc, "--video", str(video)]
    if args.dry_run:
        cmd.append("--dry-run")
    return run(cmd)


if __name__ == "__main__":
    raise SystemExit(main())