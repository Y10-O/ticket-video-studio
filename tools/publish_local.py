"""把一期成片通过 AiToEarn 本地频道发布到抖音（本机浏览器通道）。

用法：
  python tools/publish_local.py example --account <本地频道账号UUID> --title "测试标题" --desc "简介"
  python tools/publish_local.py example --account id1,id2 --title "矩阵测试"   # 多号循环
  python tools/publish_local.py example --account <id> --title "预演" --dry-run
"""
from __future__ import annotations

import argparse
import os
import sys
import time
import uuid
from pathlib import Path

import requests

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_TOKEN = Path(os.environ.get("AITOEARN_TOKEN_FILE", "")) if os.environ.get("AITOEARN_TOKEN_FILE") else None


def find_video(slug: str) -> Path:
    out = ROOT / "episodes" / slug / "out" / f"{slug}_final.mp4"
    if not out.exists():
        raise SystemExit(f"找不到成片：{out}")
    return out


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("slug")
    ap.add_argument("--account", required=True, help="本地频道账号 UUID，多个用逗号分隔")
    ap.add_argument("--title", required=True)
    ap.add_argument("--desc", default="")
    ap.add_argument("--worker", default="http://127.0.0.1:3086")
    ap.add_argument("--api", default="http://127.0.0.1:3002")
    ap.add_argument("--token-file", default="", help="AiToEarn 登录 token 文件；也可用环境变量 AITOEARN_TOKEN_FILE")
    ap.add_argument("--timeout", type=int, default=600, help="单个任务等待秒数")
    ap.add_argument("--video", default="", help="直接指定视频文件（默认 episodes/<slug>/out/<slug>_final.mp4）")
    ap.add_argument("--dry-run", action="store_true")
    args = ap.parse_args()

    video = Path(args.video) if args.video else find_video(args.slug)
    if not video.exists() and not args.dry_run:
        raise SystemExit(f"找不到视频：{video}")
    if not 1 <= len(args.title) <= 30:
        raise SystemExit("标题需 1-30 字")
    if len(args.desc) > 2000:
        raise SystemExit("简介不能超过 2000 字")

    token_path = Path(args.token_file) if args.token_file else DEFAULT_TOKEN
    if not token_path or not token_path.exists():
        raise SystemExit("需要 --token-file 或环境变量 AITOEARN_TOKEN_FILE 指向 AiToEarn 登录 token 文件")
    token = token_path.read_text(encoding="utf-8").strip()
    accounts = [a.strip() for a in args.account.split(",") if a.strip()]
    headers = {"Authorization": f"Bearer {token}", "Origin": os.environ.get("AITOEARN_ORIGIN", "http://127.0.0.1:6061")}

    size = f"{video.stat().st_size/1024/1024:.1f} MB" if video.exists() else "尚未生成"
    print(f"成片：{video}  ({size})")
    print(f"账号：{len(accounts)} 个 | 标题：{args.title}")
    if args.dry_run:
        for aid in accounts:
            print(f"[dry-run] 将发布到 {aid} -> {args.worker}/accounts/{aid}/videos/<job>")
        return 0

    results: list[tuple[str, str, str]] = []
    for aid in accounts:
        job = str(uuid.uuid4())
        url = f"{args.worker}/accounts/{aid}/videos/{job}"
        print(f"\n[{aid}] 上传中…")
        try:
            with video.open("rb") as f:
                resp = requests.post(
                    url,
                    headers=headers,
                    data={"title": args.title, "description": args.desc},
                    files={"video": (video.name, f, "video/mp4")},
                    timeout=180,
                )
        except Exception as exc:
            print(f"[{aid}] 请求失败：{exc}")
            results.append((aid, "failed", str(exc)))
            continue
        if resp.status_code not in (200, 202):
            print(f"[{aid}] HTTP {resp.status_code}: {resp.text[:200]}")
            results.append((aid, "failed", f"HTTP {resp.status_code}"))
            continue

        print(f"[{aid}] 已提交 job={job}，等待浏览器执行…")
        deadline = time.time() + args.timeout
        state = "unknown"
        while time.time() < deadline:
            time.sleep(5)
            try:
                r = requests.get(
                    f"{args.api}/local-channels/job",
                    params={"job": job},
                    headers={"Authorization": f"Bearer {token}"},
                    timeout=15,
                )
                data = (r.json() or {}).get("data") or {}
                state = data.get("state") or "unknown"
            except Exception:
                state = "poll_error"
            if state in ("submitted", "failed", "previewed", "unknown"):
                if state in ("submitted", "failed"):
                    break
            print(f"[{aid}]   state={state}")
        print(f"[{aid}] 最终状态：{state}")
        results.append((aid, state, job))

    print("\n=== 汇总 ===")
    for aid, state, job in results:
        print(f"{aid}  {state}  {job}")
    ok = sum(1 for _, s, _ in results if s == "submitted")
    return 0 if ok == len(results) else 1


if __name__ == "__main__":
    sys.exit(main())
