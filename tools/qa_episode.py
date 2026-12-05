"""一期成片的完整 QA：静态内容检查 + 动态画面/声音检查 + 按镜抽帧。

设计参考：
- remotion-director 的 critic loop：评审只看像素，按「时间总览 + 定态帧」看片
- 本项目已知坑：字太小 / 字幕压小注 / 人物不动 / 转场重复 / 响度偏低

    python tools/qa_episode.py bianxingji
    python tools/qa_episode.py bianxingji --no-sheet
    python tools/qa_episode.py bianxingji --step 1.5

输出：
  episodes/<slug>/qa/shots_contact.png   按镜编号的首/中/尾三帧（带安全线）
  episodes/<slug>/qa/small_check.png     360p 小窗可读性检查
  episodes/<slug>/qa/report.txt          人读报告
  episodes/<slug>/qa/report.json         机器读报告

退出码：0 通过（可带 warn）；1 有 FAIL；2 成片不存在。
"""
from __future__ import annotations

import argparse
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageStat

try:
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
except Exception:
    pass

ROOT = Path(__file__).resolve().parent.parent
EP = ROOT / "episodes"
APP = ROOT / "remotion-app"
BEATS = APP / "src" / "data" / "beats.json"
FPS = 30

FF = shutil.which("ffmpeg") or "ffmpeg"
FFPROBE = shutil.which("ffprobe") or "ffprobe"

# 1920x1080 安全区（与 CLAUDE.md / ScenesCine 的字幕槽位一致）
SUB_TOP = 866          # sub + sub2 同屏时字幕区顶部
NOTE_BOTTOM = 800      # 画面小注必须在 y<=800
SAFE_BOTTOM = 1080 - 60


def load_kinds() -> set[str]:
    """复用 new_episode.py 的镜头注册表，避免两处维护。"""
    sys.path.insert(0, str(ROOT / "tools"))
    try:
        from new_episode import KINDS  # type: ignore
        return set(KINDS)
    except Exception:
        return set()


def probe(path: Path) -> dict:
    out = subprocess.run(
        [FFPROBE, "-v", "error", "-select_streams", "v:0",
         "-show_entries", "stream=width,height,r_frame_rate,nb_frames",
         "-show_entries", "format=duration",
         "-of", "json", str(path)],
        capture_output=True, text=True,
    ).stdout
    try:
        data = json.loads(out)
    except Exception:
        return {"duration": 0.0, "width": 0, "height": 0, "fps": FPS}
    st = (data.get("streams") or [{}])[0]
    rate = st.get("r_frame_rate", "30/1")
    try:
        num, den = rate.split("/")
        fps = float(num) / float(den or 1)
    except Exception:
        fps = FPS
    return {
        "duration": float(data.get("format", {}).get("duration", 0) or 0),
        "width": int(st.get("width", 0) or 0),
        "height": int(st.get("height", 0) or 0),
        "fps": fps,
        "frames": int(st.get("nb_frames", 0) or 0),
    }


def scene_spans(data: dict, beats: list[float], duration: float) -> list[dict]:
    """把 content.json 的 beats 映射成每个镜头的秒区间。"""
    spans = []
    idx = 0
    n = len(data.get("scenes", []))
    for i, s in enumerate(data["scenes"]):
        start = 0.0 if i == 0 else float(beats[min(idx, len(beats) - 1)])
        idx += int(s.get("beats", 0))
        end = float(beats[min(idx, len(beats) - 1)])
        if i == n - 1:
            end = max(end, duration)
        if end <= start:
            end = start + 0.1
        spans.append({
            "index": i + 1,
            "id": s.get("id", f"s{i + 1}"),
            "kind": s.get("kind", ""),
            "beats": int(s.get("beats", 0)),
            "start": start,
            "end": end,
            "sub": s.get("sub", ""),
            "sub2": s.get("sub2", ""),
            "note": s.get("note", ""),
            "chapter": s.get("chapter", ""),
        })
    return spans


def grab(path: Path, t: float, dst: Path, width: int = 0) -> bool:
    vf = ["-vf", f"scale={width}:-2"] if width else []
    r = subprocess.run(
        [FF, "-v", "error", "-y", "-ss", f"{max(0, t):.3f}", "-i", str(path),
         "-frames:v", "1", *vf, str(dst)],
        capture_output=True,
    )
    return r.returncode == 0 and dst.exists()


def detect_black(path: Path) -> list[str]:
    r = subprocess.run(
        [FF, "-hide_banner", "-i", str(path),
         "-vf", "blackdetect=d=0.25:pix_th=0.06", "-an", "-f", "null", "-"],
        capture_output=True, text=True,
    )
    return re.findall(r"black_start:[\d.]+ black_end:[\d.]+ black_duration:[\d.]+", r.stderr)


def detect_freeze(path: Path) -> list[str]:
    r = subprocess.run(
        [FF, "-hide_banner", "-i", str(path),
         "-vf", "freezedetect=n=0.003:d=1.2", "-an", "-f", "null", "-"],
        capture_output=True, text=True,
    )
    return re.findall(r"freeze_start: ([\d.]+)", r.stderr)


def measure_loudness(path: Path) -> dict:
    """一次 loudnorm 测量，返回 integrated LUFS 与 true peak。"""
    r = subprocess.run(
        [FF, "-hide_banner", "-i", str(path),
         "-af", "loudnorm=I=-14:TP=-1.5:print_format=json",
         "-f", "null", "-"],
        capture_output=True, text=True,
    )
    m = re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", r.stderr, re.S)
    if not m:
        return {"integrated": None, "true_peak": None}
    try:
        d = json.loads(m.group(0))
        return {"integrated": float(d["input_i"]), "true_peak": float(d["input_tp"])}
    except Exception:
        return {"integrated": None, "true_peak": None}


def gray(path: Path, size=(480, 270)) -> Image.Image:
    return Image.open(path).convert("L").resize(size, Image.Resampling.BILINEAR)


def diff_score(a: Image.Image, b: Image.Image) -> float:
    return float(ImageStat.Stat(ImageChops.difference(a, b)).mean[0])


def parse_transitions() -> list[str]:
    """从 Main.tsx 解析本期 kind -> transition 映射，检查种类与相邻重复。"""
    main = (APP / "src" / "Main.tsx").read_text(encoding="utf-8", errors="replace")
    pairs = re.findall(r'^\s*(cine_[a-z_]+):\s*"([^"]+)"', main, re.M)
    return [v for _, v in pairs]


def cine_sfx_stats() -> dict:
    """统计 cine 每镜事件音数量与素材复用次数。"""
    main = (APP / "src" / "Main.tsx").read_text(encoding="utf-8", errors="replace")
    parts = re.split(r'case "(cine_[a-z]+)":', main)
    per: dict[str, list[str]] = {}
    for i in range(1, len(parts) - 1, 2):
        kind = parts[i]
        body = parts[i + 1]
        cut = len(body)
        for token in ('case "', '/*'):
            k = body.find(token)
            if k != -1:
                cut = min(cut, k)
        per[kind] = re.findall(r'src: "(@[a-z0-9-]+)"', body[:cut])
    used = [x for v in per.values() for x in v]
    counts: dict[str, int] = {}
    for x in used:
        counts[x] = counts.get(x, 0) + 1
    return {
        "per_shot": {k: len(v) for k, v in per.items()},
        "unique": len(counts),
        "max_reuse": max(counts.values()) if counts else 0,
        "counts": counts,
    }


def motion_variety() -> dict:
    """从 ScenesCine.tsx 统计运镜与人物动作，检查「多样化」。"""
    path = APP / "src" / "scenes" / "ScenesCine.tsx"
    if not path.exists():
        return {}
    src = path.read_text(encoding="utf-8", errors="replace")
    cams = re.findall(r'cam="([a-zA-Z]+)"', src)
    modes = re.findall(r'<Puppet[^>]*?mode="([a-z]+)"', src, re.S)
    return {
        "cams": cams,
        "cam_unique": sorted(set(cams)),
        "cam_adjacent_repeat": sum(1 for i in range(1, len(cams)) if cams[i] == cams[i - 1]),
        "modes": modes,
        "idle_ratio": round(modes.count("idle") / len(modes), 3) if modes else 0,
    }


def static_checks(slug: str, data: dict, spans: list[dict], kinds: set[str]) -> list[dict]:
    issues: list[dict] = []

    def add(level: str, code: str, msg: str, shot: int | None = None):
        issues.append({"level": level, "code": code, "msg": msg, "shot": shot})

    exp = len(json.loads(BEATS.read_text(encoding="utf-8")))
    total = sum(int(s.get("beats", 0)) for s in data.get("scenes", []))
    if total != exp:
        add("FAIL", "beats", f"总拍数 {total}，应为 {exp}（= beats.json）")

    if not (8 <= len(spans) <= 24):
        add("FAIL", "shot_count", f"镜头数 {len(spans)}，应在 8–24 之间")

    if kinds:
        for sp in spans:
            if sp["kind"] not in kinds:
                add("FAIL", "kind", f"未知镜头类型 {sp['kind']}", sp["index"])

    for sp in spans:
        sub = re.sub(r"[*_`#]", "", sp["sub"] or "")
        sub2 = re.sub(r"[*_`#]", "", sp["sub2"] or "")
        if len(sub) > 30:
            add("WARN", "sub_len", f"sub {len(sub)} 字，70px 字幕一行放不下（建议 ≤30）", sp["index"])
        if len(sub2) > 32:
            add("WARN", "sub2_len", f"sub2 {len(sub2)} 字，可能折成三行压到画面", sp["index"])
        note = sp["note"] or ""
        if len(note) > 72:
            add("WARN", "note_len", f"note {len(note)} 字，22px 小注超过两行，可能压字幕", sp["index"])
        # 有 sub2 时小注必须留在字幕区上方
        if note and sp["sub2"] and len(note) > 52:
            add("WARN", "note_sub_conflict",
                "note 较长且同镜有 sub2：确认 note 在 y≤800，不进入字幕横向范围", sp["index"])

    # 本期专属音效目录
    sfx_dir = data.get("sfxDir")
    if sfx_dir:
        d = APP / "public" / "audio" / "sfx" / str(sfx_dir)
        files = list(d.glob("*.wav")) + list(d.glob("*.mp3")) if d.exists() else []
        if len(files) < 8:
            add("WARN", "sfx_count", f"专属音效目录 {sfx_dir} 只有 {len(files)} 个（建议 ≥8）")

    # 转场种类（仅 cine）
    tr = parse_transitions()
    if tr:
        uniq = len(set(tr))
        if uniq < 6:
            add("FAIL", "transition_variety", f"转场只有 {uniq} 种（要求 ≥6）")
        for i in range(1, len(tr)):
            if tr[i] == tr[i - 1]:
                add("WARN", "transition_repeat", f"相邻镜头用了同一种转场 {tr[i]}（第 {i}→{i + 1} 镜）")

    # 封面
    cover = EP / slug / "out" / "cover_portrait.png"
    if not cover.exists():
        add("FAIL", "cover", "缺少 out/cover_portrait.png")
    else:
        im = Image.open(cover)
        if im.size != (1080, 1440):
            add("WARN", "cover_size", f"封面尺寸 {im.size}，应为 1080×1440")

    return issues


def build_sheet(slug: str, final: Path, spans: list[dict], qa: Path, width: int = 320) -> dict:
    """每个镜头抽首/中/尾三帧，按镜编号拼成一张对照表。"""
    tmp = qa / "_shots_tmp"
    tmp.mkdir(parents=True, exist_ok=True)
    tw, th = width, round(width * 9 / 16)
    label_h = 40
    cols = 3
    rows = len(spans)
    sheet = Image.new("RGB", (cols * tw, rows * (th + label_h)), (10, 10, 12))
    draw = ImageDraw.Draw(sheet)
    motion: list[dict] = []
    prev_last = None
    adjacent: list[dict] = []

    for sp in spans:
        paths = []
        a, b = sp["start"], sp["end"]
        for k, p in enumerate((0.15, 0.5, 0.85)):
            t = a + (b - a) * p
            dst = tmp / f"s{sp['index']:02d}_{k}.png"
            if not grab(final, t, dst, width=width):
                continue
            paths.append((t, dst))
        if not paths:
            continue
        y = (sp["index"] - 1) * (th + label_h)
        for k, (t, p) in enumerate(paths):
            im = Image.open(p).convert("RGB")
            x = k * tw
            sheet.paste(im, (x, y))
            # 字幕安全线（缩放到格子）
            sy = y + int(SUB_TOP * width / 1920)
            ny = y + int(NOTE_BOTTOM * width / 1920)
            draw.line([(x, sy), (x + tw, sy)], fill=(255, 120, 90), width=1)
            draw.line([(x, ny), (x + tw, ny)], fill=(90, 190, 255), width=1)
            draw.text((x + 5, y + th + 3), f"{sp['index']:02d} {sp['kind']} {t:5.1f}s",
                      fill=(210, 200, 180))
            im.close()
        if len(paths) == 3:
            g0 = gray(paths[0][1])
            g1 = gray(paths[1][1])
            g2 = gray(paths[2][1])
            m = round((diff_score(g0, g1) + diff_score(g1, g2) + diff_score(g0, g2)) / 3, 3)
            motion.append({"shot": sp["index"], "motion": m})
            if prev_last is not None:
                adj = round(diff_score(prev_last, g0), 3)
                adjacent.append({"from": sp["index"] - 1, "to": sp["index"], "diff": adj})
            prev_last = g2

    out = qa / "shots_contact.png"
    sheet.save(out)
    for p in tmp.glob("*.png"):
        p.unlink(missing_ok=True)
    tmp.rmdir()
    return {"sheet": str(out), "motion": motion, "adjacent": adjacent}


def small_check(final: Path, spans: list[dict], qa: Path) -> str:
    """把带字幕的镜头缩到 360p，检查小窗可读性。"""
    picks = [s for s in spans if (s.get("sub2") or s.get("sub"))][:6]
    if not picks:
        picks = spans[:6]
    w, h = 360, 203
    sheet = Image.new("RGB", (w * 2, h * 3), (0, 0, 0))
    tmp = qa / "_small_tmp"
    tmp.mkdir(parents=True, exist_ok=True)
    for i, sp in enumerate(picks):
        t = sp["start"] + (sp["end"] - sp["start"]) * 0.5
        dst = tmp / f"{i}.png"
        if not grab(final, t, dst, width=w):
            continue
        im = Image.open(dst).convert("RGB").resize((w, h))
        sheet.paste(im, ((i % 2) * w, (i // 2) * h))
        im.close()
    out = qa / "small_check.png"
    sheet.save(out)
    for p in tmp.glob("*.png"):
        p.unlink(missing_ok=True)
    tmp.rmdir()
    return str(out)


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("slug")
    ap.add_argument("--no-sheet", action="store_true")
    ap.add_argument("--width", type=int, default=320)
    a = ap.parse_args()

    ep = EP / a.slug
    final = ep / "out" / f"{a.slug}_final.mp4"
    if not final.exists():
        print(f"[FAIL] 找不到成片 {final}")
        return 2
    content = json.loads((ep / "content.json").read_text(encoding="utf-8"))
    beats = json.loads(BEATS.read_text(encoding="utf-8"))
    qa = ep / "qa"
    qa.mkdir(parents=True, exist_ok=True)

    info = probe(final)
    spans = scene_spans(content, beats, info["duration"])
    kinds = load_kinds()
    issues = static_checks(a.slug, content, spans, kinds)

    sfx = cine_sfx_stats()
    if sfx.get("per_shot"):
        thin = [k for k, n in sfx["per_shot"].items() if n < 2]
        if thin:
            issues.append({"level": "WARN", "code": "sfx_thin",
                           "msg": f"事件音不足 2 个的镜头：{', '.join(thin)}", "shot": None})
        if sfx["unique"] < 8:
            issues.append({"level": "WARN", "code": "sfx_variety",
                           "msg": f"专属音效只用了 {sfx['unique']} 个（建议 ≥8）", "shot": None})
        if sfx["max_reuse"] > 3:
            top = sorted(sfx["counts"].items(), key=lambda kv: -kv[1])[:3]
            issues.append({"level": "WARN", "code": "sfx_reuse",
                           "msg": f"同一素材最多用 {sfx['max_reuse']} 次：{top}", "shot": None})

    variety = motion_variety()
    if variety:
        if len(variety["cam_unique"]) < 6:
            issues.append({"level": "WARN", "code": "cam_variety",
                           "msg": f"运镜只有 {len(variety['cam_unique'])} 种（建议 ≥6）", "shot": None})
        if variety["cam_adjacent_repeat"]:
            issues.append({"level": "WARN", "code": "cam_repeat",
                           "msg": f"相邻镜头重复运镜 {variety['cam_adjacent_repeat']} 处", "shot": None})
        if variety["modes"] and variety["idle_ratio"] > 0.6:
            issues.append({"level": "WARN", "code": "idle_ratio",
                           "msg": f"idle 人物占 {variety['idle_ratio']:.0%}（>60%），动作要跟叙事走", "shot": None})

    black = detect_black(final)
    freeze = detect_freeze(final)
    loud = measure_loudness(final)

    if black:
        issues.append({"level": "FAIL", "code": "black", "msg": f"黑场 {len(black)} 段", "shot": None})
    if len(freeze) > 1:
        issues.append({"level": "WARN", "code": "freeze", "msg": f"静止段 {len(freeze)} 个（>1）", "shot": None})
    li = loud.get("integrated")
    tp = loud.get("true_peak")
    if li is not None and not (-15.0 <= li <= -13.0):
        issues.append({"level": "WARN", "code": "loudness",
                       "msg": f"平均响度 {li:.1f} LUFS，目标 -14±1", "shot": None})
    if tp is not None and tp > -1.0:
        issues.append({"level": "FAIL", "code": "true_peak",
                       "msg": f"真峰值 {tp:.1f} dBTP，应 ≤ -1.0", "shot": None})

    motion = []
    adjacent = []
    sheet_path = ""
    if not a.no_sheet:
        res = build_sheet(a.slug, final, spans, qa, a.width)
        sheet_path = res["sheet"]
        motion = res["motion"]
        adjacent = res["adjacent"]
        for m in motion:
            if m["motion"] < 0.35:
                issues.append({"level": "WARN", "code": "still_shot",
                               "msg": f"镜内运动能量 {m['motion']}，可能人物/环境没动", "shot": m["shot"]})
        for ad in adjacent:
            if ad["diff"] < 1.2:
                issues.append({"level": "WARN", "code": "shot_repeat",
                               "msg": f"相邻镜首尾帧几乎相同（差 {ad['diff']}），可能是硬切/重复构图",
                               "shot": ad["to"]})

    small = "" if a.no_sheet else small_check(final, spans, qa)

    fails = [i for i in issues if i["level"] == "FAIL"]
    warns = [i for i in issues if i["level"] == "WARN"]
    report = {
        "slug": a.slug,
        "file": str(final),
        "duration": round(info["duration"], 2),
        "resolution": f"{info['width']}x{info['height']}",
        "fps": info["fps"],
        "shots": len(spans),
        "beats": len(beats),
        "loudness_lufs": li,
        "true_peak_dbtp": tp,
        "black": len(black),
        "freeze": len(freeze),
        "motion": motion,
        "adjacent": adjacent,
        "variety": variety,
        "sfx": sfx,
        "issues": issues,
        "sheet": sheet_path,
        "small": small,
    }
    (qa / "report.json").write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")

    lines = [
        f"QA {a.slug}  {info['duration']:.1f}s  {info['width']}x{info['height']}  {len(spans)} 镜",
        f"响度 {li if li is not None else '?'} LUFS / 真峰值 {tp if tp is not None else '?'} dBTP",
        f"黑场 {len(black)}  静止 {len(freeze)}",
        f"运镜 {len(variety.get('cam_unique', []))} 种 / 人物动作 {len(set(variety.get('modes', [])))} 种 / idle {variety.get('idle_ratio', 0):.0%}",
        f"事件音 {sum(sfx.get('per_shot', {}).values())} 个 / {sfx.get('unique', 0)} 种素材 / 单素材最多 {sfx.get('max_reuse', 0)} 次",
        "",
        f"FAIL {len(fails)}  WARN {len(warns)}",
        *[f"  [FAIL] {i['code']} #{i['shot'] or '-'}  {i['msg']}" for i in fails],
        *[f"  [WARN] {i['code']} #{i['shot'] or '-'}  {i['msg']}" for i in warns],
        "",
        f"contact sheet: {sheet_path or '(skipped)'}",
        f"small check:   {small or '(skipped)'}",
    ]
    (qa / "report.txt").write_text("\n".join(lines) + "\n", encoding="utf-8")
    print("\n".join(lines))
    return 0 if not fails else 1


if __name__ == "__main__":
    sys.exit(main())