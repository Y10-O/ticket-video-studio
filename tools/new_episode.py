"""新一期短视频：生成内容骨架 / 校验。

    python new_episode.py fermat            # 复制骨架到 content/fermat.json
    python new_episode.py fermat --check    # 校验拍数、字段、镜头类型
    python new_episode.py --list            # 列出可用镜头类型
"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

try:
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
except Exception:
    pass

ROOT = Path(__file__).resolve().parent.parent
EPISODES = ROOT / "episodes"
TEMPLATE = ROOT / "templates" / "classic_skeleton.json"
TEMPLATE_BRIEFING = ROOT / "templates" / "briefing_skeleton.json"

KINDS = {
    "title", "hook", "papers", "primes", "zeta", "zeros", "millennium",
    "claims", "collapse", "lamp", "news", "lean", "void", "human",
    "board", "earth", "end",
    # 非数学题材（ScenesE）
    "scaling", "compute", "power", "bars", "market",
    # 战略简报风格（ScenesBriefing）
    "table", "scoreboard", "file", "scope", "halls", "pulse", "chips",
    "talent_radar", "gates", "runway", "routes", "controls", "receipt", "nets",
    "worldmap", "timeline",
    # 旧信纸风格（ScenesLetter）
    "letter_title", "letter_hook", "letter_dual", "letter_boot", "letter_quote",
    "letter_case", "letter_def", "letter_gate", "letter_stats", "letter_habit",
    "letter_brain", "letter_memory", "letter_clock", "letter_steps", "letter_end",
    "letter_stage",
    # 观测台风格（ScenesObservatory）
    "obs_title", "obs_clock", "obs_define", "obs_lineup", "obs_bench", "obs_arc3",
    "obs_metr", "obs_capex", "obs_open", "obs_china", "obs_gaps", "obs_field",
    "obs_divide", "obs_silence", "obs_close", "obs_end",
    # 暗房/胶片风格（ScenesDarkroom）
    "dr_title", "dr_hook", "dr_curve", "dr_film", "dr_brain", "dr_zeig",
    "dr_rewrite", "dr_fade", "dr_self", "dr_song", "dr_numbers", "dr_reunion",
    "dr_case", "dr_truth", "dr_steps", "dr_end",
    # 未完成图纸风格（ScenesSketch）
    "sketch_title", "sketch_hook", "sketch_zeigarnik", "sketch_revisit",
    "sketch_dopamine", "sketch_uncertainty", "sketch_compare", "sketch_build",
    "sketch_regret", "sketch_loss", "sketch_romeo", "sketch_memory",
    "sketch_moon", "sketch_self", "sketch_steps", "sketch_end",
    # 双时区分手风格（ScenesSplit）
    "sp_title", "sp_hook", "sp_process", "sp_clock", "sp_scale", "sp_two",
    "sp_self", "sp_bond", "sp_guilt", "sp_badiou", "sp_sartre", "sp_counter",
    "sp_rain", "sp_numbers", "sp_steps", "sp_end",
    # 夜行城市风格（ScenesNight）：每镜独立色彩基调
    "nt_title", "nt_hook", "nt_triad", "nt_exposure", "nt_distance",
    "nt_bridge", "nt_scent", "nt_similar", "nt_disclose", "nt_fail",
    "nt_romeo", "nt_five", "nt_numbers", "nt_lastbus", "nt_steps", "nt_end",
    # 潮汐风格（ScenesTide）：深海 / 退潮 / 月光 / 黎明
    "td_title", "td_hook", "td_bonus", "td_chem", "td_wane", "td_shift",
    "td_years", "td_attach", "td_trauma", "td_want", "td_numbers", "td_counter",
    "td_scene", "td_body", "td_steps", "td_end",
    # 人生曲线风格（ScenesLife）
    "life_title", "life_intro", "life_curve", "life_end", "life_overview",
    # 文学影像风格（ScenesCine）
    "cine_title", "cine_house", "cine_ledger", "cine_train", "cine_body",
    "cine_family", "cine_apple", "cine_room", "cine_violin", "cine_verdict",
    "cine_science", "cine_system", "cine_alien", "cine_you", "cine_tram",
    "cine_end",
}
BEATS_FILE = ROOT / "remotion-app" / "src" / "data" / "beats.json"


def total_beats() -> int:
    try:
        return len(json.loads(BEATS_FILE.read_text(encoding="utf-8")))
    except Exception:
        return 246


def fit_beats(scenes: list[dict], target: int) -> None:
    """把模板拍数按比例缩放到当前 BGM 的拍数，总和严格等于 target。"""
    old = sum(s.get("beats", 0) for s in scenes) or 1
    raw = [s.get("beats", 1) * target / old for s in scenes]
    base = [max(1, int(x)) for x in raw]
    diff = target - sum(base)
    order = sorted(range(len(scenes)), key=lambda i: raw[i] - int(raw[i]), reverse=True)
    while diff > 0:
        for i in order:
            if diff == 0:
                break
            base[i] += 1
            diff -= 1
    while diff < 0:
        for i in reversed(order):
            if diff == 0:
                break
            if base[i] > 1:
                base[i] -= 1
                diff += 1
    for s, b in zip(scenes, base):
        s["beats"] = b


def skeleton(slug: str, briefing: bool = False, fit: bool = False) -> dict:
    path = TEMPLATE_BRIEFING if briefing else TEMPLATE
    data = json.loads(path.read_text(encoding="utf-8"))
    data["id"] = slug
    if fit:
        fit_beats(data["scenes"], total_beats())
    return data


def check(path: Path) -> int:
    data = json.loads(path.read_text(encoding="utf-8"))
    scenes = data.get("scenes", [])
    errors: list[str] = []

    expect = total_beats()
    total = sum(s.get("beats", 0) for s in scenes)
    if total != expect:
        errors.append(f"总拍数 {total}，应为 {expect}（= src/data/beats.json 的拍数）")
    few_ok = bool(data.get("allowFewScenes")) and 3 <= len(scenes) <= 24
    if not few_ok and not 8 <= len(scenes) <= 24:
        errors.append(f"镜头数 {len(scenes)}，应在 8–24 之间（或在 content.json 设 allowFewScenes: true）")

    for s in scenes:
        sid = s.get("id", "?")
        kind = s.get("kind")
        if kind not in KINDS:
            errors.append(f"{sid}: 未知镜头类型 {kind}")
        if kind in ("title", "end") and not s.get("heading"):
            errors.append(f"{sid}: {kind} 缺少 heading")
        if kind == "table" and not s.get("lines"):
            errors.append(f"{sid}: table 缺少 lines")
        if kind not in ("title", "end", "hook", "table", "obs_title", "obs_close", "obs_silence", "obs_end", "nt_title", "nt_end") and not s.get("sub"):
            errors.append(f"{sid}: 缺少 sub 字幕")
        for key in ("items", "rows", "code"):
            if key in s and not s[key]:
                errors.append(f"{sid}: {key} 为空")
        txt = json.dumps(s, ensure_ascii=False)
        if "{{" in txt:
            errors.append(f"{sid}: 还有未填的占位符")

    if errors:
        print(f"[FAIL] {path.name}")
        for e in errors:
            print("  -", e)
        return 1
    print(f"[OK] {path.name}  {len(scenes)} 镜  {total} 拍")
    return 0


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("slug", nargs="?", help="内容文件名（不含 .json）")
    ap.add_argument("--check", action="store_true")
    ap.add_argument("--briefing", action="store_true", help="用战略简报 16 镜结构骨架")
    ap.add_argument("--fit", action="store_true", help="按比例缩放模板拍数，使其等于当前 beats.json 长度")
    ap.add_argument("--list", action="store_true")
    a = ap.parse_args()

    if a.list:
        print("镜头类型：", "  ".join(sorted(KINDS)))
        return 0

    if not a.slug:
        ap.print_help()
        return 1

    path = EPISODES / a.slug / "content.json"
    if a.check:
        if not path.exists():
            print(f"[FAIL] 不存在：{path}")
            return 1
        return check(path)

    if path.exists():
        print(f"[SKIP] 已存在：{path}")
        return 1
    path.parent.mkdir(parents=True, exist_ok=True)
    (path.parent / "out").mkdir(exist_ok=True)
    path.write_text(json.dumps(skeleton(a.slug, a.briefing, a.fit), ensure_ascii=False, indent=2), encoding="utf-8")
    notes = path.parent / "notes.md"
    if not notes.exists():
        notes.write_text(
            f"""# {a.slug}

成片：`out/{a.slug}_final.mp4`

## 事实基线

（每个具体数字写来源；区分「已确认 / 宣称待核验 / 流行说法」）

## 视觉语言

（这一期和上一期哪里不同：背景、构图、字体、核心图形、字幕样式）

## 叙事结构

（N 镜 / 246 拍；逐镜一句话）

## 声音与动效

- 转场分配：
- 事件音（绑到哪个动作帧）：
- 粒子形态（ring / spark / shard / dust / comet）：
- 混音（平均 dB / 峰值 dB）：

## 发布

- 标题（5–50 字）：
- 简介（≤300 字）：
- 标签（逗号分隔）：
- 封面：`out/cover_portrait.png`（3:4 竖版，唯一封面）

## 参考
""",
            encoding="utf-8",
        )
        print(f"[NEW] {notes}")
    print(f"[NEW] {path}")
    if a.briefing:
        print("  结构骨架：先按本期换视觉语言，再填文案/数据；不要复用上一期画面。")
    print("  填完文案后跑：python new_episode.py", a.slug, "--check")
    return 0


if __name__ == "__main__":
    sys.exit(main())