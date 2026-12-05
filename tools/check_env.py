"""检查运行环境是否齐全。

    python tools/check_env.py

逐项检查 Python 依赖、Node/Remotion、ffmpeg、字体、BGM 与节拍文件，
缺失的项会打印修复命令。
"""
from __future__ import annotations

import importlib.util
import json
import shutil
import subprocess
import sys
from pathlib import Path

try:
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
except Exception:
    pass

ROOT = Path(__file__).resolve().parent.parent
APP = ROOT / "remotion-app"
OK, BAD, WARN = "[ OK ]", "[FAIL]", "[WARN]"


def has_module(name: str) -> bool:
    return importlib.util.find_spec(name) is not None


def main() -> int:
    problems = 0
    print(f"Python {sys.version.split()[0]}  ({sys.executable})")
    if sys.version_info < (3, 10):
        print(BAD, "需要 Python 3.10+")
        problems += 1

    for mod, hint in [
        ("numpy", "pip install numpy"),
        ("scipy", "pip install scipy"),
        ("PIL", "pip install pillow"),
        ("librosa", "pip install librosa   # 只有换 BGM 时需要"),
    ]:
        if has_module(mod):
            print(OK, f"python 依赖 {mod}")
        else:
            print(WARN if mod == "librosa" else BAD, f"缺少 {mod}  → {hint}")
            if mod != "librosa":
                problems += 1

    for exe in ("ffmpeg", "ffprobe"):
        path = shutil.which(exe)
        if path:
            print(OK, f"{exe}: {path}")
        else:
            print(BAD, f"找不到 {exe}  → 安装 ffmpeg 并加入 PATH")
            problems += 1

    for exe in ("node", "npx"):
        path = shutil.which(exe)
        print(OK if path else BAD, f"{exe}: {path or '未安装'}")
        if not path:
            problems += 1

    if (APP / "node_modules").exists():
        print(OK, "remotion-app/node_modules 已安装")
    else:
        print(WARN, "remotion-app/node_modules 不存在  → cd remotion-app && npm install")

    font = APP / "public" / "fonts" / "NotoSmall.ttf"
    print(OK if font.exists() else WARN, f"字体 {font.relative_to(ROOT)}")

    bgm = APP / "public" / "audio" / "bgm.m4a"
    beats = APP / "src" / "data" / "beats.json"
    if bgm.exists() and beats.exists():
        n = len(json.loads(beats.read_text(encoding="utf-8")))
        print(OK, f"BGM + beats.json（{n} 拍）")
    else:
        print(WARN, "缺少 BGM 或 beats.json  → python tools/make_demo_bgm.py")

    print()
    if problems:
        print(f"{problems} 项环境问题需要修复。")
        return 1
    print("环境检查通过。下一步：python tools/new_episode.py demo --briefing --fit")
    return 0


if __name__ == "__main__":
    sys.exit(main())
