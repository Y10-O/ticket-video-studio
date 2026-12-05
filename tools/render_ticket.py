"""票务短视频批量渲染（1080×1920 / 约 27 秒 / 单 SKU 一条）。

用法：
  python tools/render_ticket.py tickets/                 # 批量渲染目录下所有 .json
  python tools/render_ticket.py tickets/xxx.json         # 只渲一条
  python tools/render_ticket.py tickets/ --dry-run       # 只校验不渲染
  python tools/render_ticket.py tickets/ --out tickets/out --concurrency 8

约定：
  - 一条 JSON = 一个具体演出（演唱会 / 球赛 / 话剧 / 展览…）
  - 渲染前把 JSON 写入 remotion-app/src/data/ticket.json，渲染完恢复原文件
  - 输出 tickets/out/<id>.mp4，并写 tickets/out/manifest.json

必填字段：id, city, show, dateText, venue, priceFrom, tiers
强烈建议：showLines（两行标题，避免断词）、decision、refundText、disclaimer
"""
from __future__ import annotations

import argparse
import json
import shutil
import subprocess
import sys
import time
from pathlib import Path

try:
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
except Exception:
    pass

ROOT = Path(__file__).resolve().parent.parent
APP = ROOT / "remotion-app"
DATA = APP / "src" / "data" / "ticket.json"
NPX = shutil.which("npx") or shutil.which("npx.cmd") or "npx.cmd"

REQUIRED = ["id", "city", "show", "dateText", "venue", "priceFrom", "tiers"]


def validate(path: Path) -> tuple[dict | None, list[str]]:
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except Exception as exc:
        return None, [f"JSON 解析失败：{exc}"]
    errs = [f"缺少字段 {k}" for k in REQUIRED if data.get(k) in (None, "", [])]
    tiers = data.get("tiers") or []
    if not isinstance(tiers, list) or not tiers:
        errs.append("tiers 必须是非空数组")
    else:
        for i, t in enumerate(tiers):
            if not isinstance(t, dict) or "name" not in t or "price" not in t:
                errs.append(f"tiers[{i}] 需要 name / price / status")
    if len(str(data.get("show", ""))) > 26 and not data.get("showLines"):
        errs.append("show 超过 26 字且没有 showLines，首屏会断词")
    return data, errs


def render_one(path: Path, out_dir: Path, concurrency: int, dry: bool) -> dict:
    data, errs = validate(path)
    if errs:
        print(f"[跳过] {path.name}: {'; '.join(errs)}")
        return {"file": path.name, "ok": False, "errors": errs}
    assert data is not None
    out = out_dir / f"{data['id']}.mp4"
    print(f"[渲染] {data['id']}  {data.get('city')} · {data.get('show')}")
    if dry:
        return {"file": path.name, "id": data["id"], "ok": True, "dry": True, "out": str(out)}

    backup = DATA.read_text(encoding="utf-8") if DATA.exists() else None
    DATA.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    t0 = time.time()
    try:
        cmd = [NPX, "remotion", "render", "TicketVideo", str(out),
               f"--concurrency={concurrency}", "--crf=23", "--log=error"]
        r = subprocess.run(cmd, cwd=str(APP))
        ok = r.returncode == 0 and out.exists()
        cost = time.time() - t0
        size = out.stat().st_size / 1024 / 1024 if out.exists() else 0
        print(f"[{'完成' if ok else '失败'}] {out.name}  {size:.1f} MB  {cost:.0f}s")
        return {"file": path.name, "id": data["id"], "ok": ok, "out": str(out),
                "sizeMB": round(size, 2), "seconds": round(cost, 1)}
    finally:
        if backup is not None:
            DATA.write_text(backup, encoding="utf-8")


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("target", help="JSON 文件或目录")
    ap.add_argument("--out", default="", help="输出目录，默认 <target目录>/out")
    ap.add_argument("--concurrency", type=int, default=8)
    ap.add_argument("--dry-run", action="store_true")
    args = ap.parse_args()

    target = Path(args.target)
    if not target.is_absolute():
        target = (ROOT / target).resolve()
    files = sorted(target.glob("*.json")) if target.is_dir() else [target]
    if not files:
        raise SystemExit(f"没有找到 JSON：{target}")

    out_dir = Path(args.out) if args.out else (target if target.is_dir() else target.parent) / "out"
    if not out_dir.is_absolute():
        out_dir = (ROOT / out_dir).resolve()
    out_dir.mkdir(parents=True, exist_ok=True)

    results = [render_one(p, out_dir, args.concurrency, args.dry_run) for p in files]
    ok = sum(1 for r in results if r["ok"])
    print(f"\n=== 汇总：{ok}/{len(results)} 成功 ===")
    if not args.dry_run:
        manifest = out_dir / "manifest.json"
        manifest.write_text(json.dumps(results, ensure_ascii=False, indent=2), encoding="utf-8")
        print(f"清单：{manifest}")
    return 0 if ok == len(results) else 1


if __name__ == "__main__":
    raise SystemExit(main())