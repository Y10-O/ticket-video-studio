"""渲染一期成片（分块 + 断点续渲 + 失败重试 + 响度标准化）。

    python tools/render_episode.py bianxingji
    python tools/render_episode.py bianxingji --chunk 650 --concurrency 12
    python tools/render_episode.py bianxingji --no-chunk        # 强制整片
    python tools/render_episode.py bianxingji --fresh           # 丢弃旧块重渲
    python tools/render_episode.py bianxingji --audio-only      # 只补音频并合并

为什么默认分块：本期整片渲染两次 Page crashed（281 / 1358 帧），
每次都得从头来。分块后崩一块只重试该块，且可断点续渲。

流程：校验拍数 → current.json → 视频分块（muted）→ 拼接 →
      单独渲染音频 → 响度标准化 → 合并 → manifest。
输出：episodes/<slug>/out/<slug>_final.mp4
      episodes/<slug>/out/.render_manifest.json
"""
from __future__ import annotations

import argparse
import json
import shutil
import subprocess
import sys
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

try:
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
except Exception:
    pass

ROOT = Path(__file__).resolve().parent.parent
EPISODES = ROOT / "episodes"
APP = ROOT / "remotion-app"
BEATS = APP / "src" / "data" / "beats.json"

NPX = shutil.which("npx") or shutil.which("npx.cmd") or "npx.cmd"
FF = shutil.which("ffmpeg") or "ffmpeg"
FFPROBE = shutil.which("ffprobe") or "ffprobe"


def source_stamp() -> str:
    """源码/内容的指纹：任何 tsx/json 改动都会让旧块失效。"""
    files = [p for p in (APP / "src").rglob("*") if p.suffix in {".ts", ".tsx", ".json"}]
    newest = max((p.stat().st_mtime_ns for p in files), default=0)
    size = sum(p.stat().st_size for p in files)
    return f"{newest}-{size}"


def run(cmd: list[str], timeout: int | None = None) -> int:
    try:
        return subprocess.run(cmd, cwd=str(APP), timeout=timeout).returncode
    except subprocess.TimeoutExpired:
        return 124


def duration_of(path: Path) -> float:
    try:
        out = subprocess.run(
            [FFPROBE, "-v", "error", "-show_entries", "format=duration",
             "-of", "default=nw=1:nk=1", str(path)],
            capture_output=True, text=True, check=True,
        ).stdout.strip()
        return float(out)
    except Exception:
        return 0.0


def render_video(comp: str, out: Path, a: int, b: int, crf: int,
                 concurrency: int, muted: bool, retry: int, gl: str = "auto") -> bool:
    for attempt in range(retry + 1):
        c = concurrency if attempt == 0 else max(1, concurrency // (2 ** attempt))
        cmd = [NPX, "remotion", "render", comp, str(out),
               f"--frames={a}-{b}", f"--crf={crf}",
               f"--concurrency={c}", "--log=error"]
        if gl and gl != "auto":
            cmd.append(f"--gl={gl}")
        if muted:
            cmd.append("--muted")
        t0 = time.time()
        print(f"  >> {out.name}  {a}-{b}  concur={c}  attempt={attempt + 1}")
        rc = run(cmd)
        dt = time.time() - t0
        if rc == 0 and out.exists() and out.stat().st_size > 1000:
            print(f"  [ok] {out.name}  {dt:.0f}s  {out.stat().st_size / 1e6:.1f}MB")
            return True
        print(f"  [retry] {out.name} rc={rc}  {dt:.0f}s")
        out.unlink(missing_ok=True)
    return False


def render_audio(comp: str, out: Path, retry: int) -> bool:
    cmd = [NPX, "remotion", "render", comp, str(out), "--codec=wav", "--log=error"]
    for attempt in range(retry + 1):
        t0 = time.time()
        rc = run(cmd, timeout=3600)
        if rc == 0 and out.exists() and out.stat().st_size > 1000:
            print(f"  [ok] audio {duration_of(out):.1f}s  {time.time() - t0:.0f}s")
            return True
        print(f"  [retry] audio rc={rc} attempt={attempt + 1}")
        out.unlink(missing_ok=True)
    return False


def measure_loudnorm(path: Path) -> dict | None:
    r = subprocess.run(
        [FF, "-hide_banner", "-i", str(path),
         "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json",
         "-f", "null", "-"],
        capture_output=True, text=True,
    )
    import re
    m = re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", r.stderr, re.S)
    if not m:
        return None
    try:
        return json.loads(m.group(0))
    except Exception:
        return None


def normalize_audio(src: Path, dst: Path, data: dict) -> None:
    """EBU R128 两遍法；gain 模式保留旧行为。"""
    master = data.get("master")
    if master == "gain":
        gain = float(data.get("gainDb", 5.0))
        af = f"volume={gain:.1f}dB,alimiter=limit=0.80:attack=2:release=120:level=false"
    elif master == "loudnorm":
        m = measure_loudnorm(src)
        if m:
            af = (
                "loudnorm=I=-14:TP=-1.5:LRA=11:linear=true"
                f":measured_I={m.get('input_i')}:measured_TP={m.get('input_tp')}"
                f":measured_LRA={m.get('input_lra')}:measured_thresh={m.get('input_thresh')}"
                f":offset={m.get('target_offset', 0)}"
            )
        else:
            af = "loudnorm=I=-14:TP=-1.5:LRA=11"
    else:
        af = "alimiter=limit=0.80:attack=2:release=120:level=false"
    subprocess.run(
        [FF, "-v", "error", "-y", "-i", str(src), "-af", af,
         "-ar", "48000", "-ac", "2", str(dst)],
        check=True,
    )


def concat_video(parts: list[Path], list_file: Path, dst: Path) -> None:
    lines = []
    for p in parts:
        lines.append("file '" + str(p).replace("\\", "/").replace("'", "'\\''") + "'")
    list_file.write_text("\n".join(lines) + "\n", encoding="utf-8")
    subprocess.run(
        [FF, "-v", "error", "-y", "-f", "concat", "-safe", "0",
         "-i", str(list_file), "-c", "copy", str(dst)],
        check=True,
    )


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("slug")
    ap.add_argument("--draft", action="store_true", help="低码率快速预览")
    ap.add_argument("--skip-limit", action="store_true")
    ap.add_argument("--comp", default=None)
    ap.add_argument("--chunk", type=int, default=0, help="每块帧数；0=自动（>1500 帧时 250）")
    ap.add_argument("--no-chunk", action="store_true", help="强制整片渲染")
    ap.add_argument("--concurrency", type=int, default=8)
    ap.add_argument("--crf", type=int, default=18)
    ap.add_argument("--retry", type=int, default=2)
    ap.add_argument("--parallel", type=int, default=3, help="同时渲染几个块；单进程的 tab 并发实测不饱和，多进程才跑满")
    ap.add_argument("--gl", default="auto", choices=["auto", "angle", "swangle", "egl"], help="渲染后端；默认 auto（不传 --gl，实测最快），显式 swangle 反而慢数十倍")
    ap.add_argument("--fresh", action="store_true", help="丢弃旧块重渲")
    ap.add_argument("--audio-only", action="store_true", help="只补音频并合并已有块")
    a = ap.parse_args()

    ep = EPISODES / a.slug
    content = ep / "content.json"
    if not content.exists():
        print(f"[FAIL] 找不到 {content}")
        return 1

    data = json.loads(content.read_text(encoding="utf-8"))
    total_beats = sum(s["beats"] for s in data["scenes"])
    expect = len(json.loads(BEATS.read_text(encoding="utf-8")))
    if total_beats != expect:
        print(f"[FAIL] 拍数不符：content {total_beats} / beats.json {expect}")
        return 1

    comp = a.comp or data.get("video_comp") or "MainVideo"
    out_dir = ep / "out"
    out_dir.mkdir(parents=True, exist_ok=True)
    final = out_dir / f"{a.slug}_final.mp4"
    manifest_path = out_dir / ".render_manifest.json"
    stamp = source_stamp()
    print(f"[OK] {a.slug}  {len(data['scenes'])} 镜  {total_beats} 拍  comp={comp}")

    # 引擎读 current.json
    (APP / "src" / "data" / "current.json").write_text(
        json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")

    # 总帧数：以成片实际时长为准；没有成片时按 beats 末值
    total_frames = 0
    if final.exists():
        total_frames = round(duration_of(final) * 30)
    if not total_frames:
        beats = json.loads(BEATS.read_text(encoding="utf-8"))
        total_frames = round(float(beats[-1]) * 30)
    print(f"     frames≈{total_frames}")

    chunk = a.chunk or (250 if total_frames > 1500 else 0)
    if a.no_chunk:
        chunk = 0

    # 只补音频：视频块已完成时，加音效/改音量后不必重渲画面
    if a.audio_only:
        chunks = out_dir / ".chunks"
        video = out_dir / f"{a.slug}_video.mp4"
        if not video.exists():
            parts = sorted(chunks.glob("part_*.mp4"))
            if not parts:
                print("[FAIL] 没有可用的视频块")
                return 1
            concat_video(parts, chunks / "list.txt", video)
        audio = chunks / "audio.wav"
        if not (audio.exists() and audio.stat().st_size > 1000):
            if not render_audio(comp, audio, a.retry):
                print("[FAIL] 音频渲染失败")
                return 1
        if a.skip_limit:
            merged = out_dir / f"{a.slug}_raw.mp4"
            subprocess.run([FF, "-v", "error", "-y", "-i", str(video), "-i", str(audio),
                            "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
                            "-shortest", str(merged)], check=True)
            print("[done]", merged)
            return 0
        norm = chunks / "audio_norm.wav"
        normalize_audio(audio, norm, data)
        tmp = out_dir / f"{a.slug}_final.tmp.mp4"
        subprocess.run([FF, "-v", "error", "-y", "-i", str(video), "-i", str(norm),
                        "-map", "0:v:0", "-map", "1:a:0",
                        "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
                        "-shortest", str(tmp)], check=True)
        if final.exists():
            final.unlink()
        tmp.replace(final)
        print("[done]", final, f"{final.stat().st_size / 1e6:.1f}MB", f"{duration_of(final):.1f}s")
        return 0

    if chunk and not a.audio_only:
        chunks = out_dir / ".chunks"
        chunks.mkdir(exist_ok=True)
        manifest = {}
        if manifest_path.exists():
            try:
                manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
            except Exception:
                manifest = {}
        if a.fresh or manifest.get("stamp") != stamp:
            for p in chunks.glob("*.mp4"):
                p.unlink(missing_ok=True)
            print("  [fresh] 源码有改动，清空旧块")

        blocks = [(s, min(s + chunk - 1, total_frames - 1))
                  for s in range(0, total_frames, chunk)]
        parts = [chunks / f"part_{i:03d}_{s}-{e}.mp4" for i, (s, e) in enumerate(blocks)]
        t_all = time.time()
        per_proc = max(1, a.concurrency // max(1, a.parallel))

        def one(i: int):
            f = parts[i]
            s, e = blocks[i]
            if f.exists() and f.stat().st_size > 1000:
                print(f"  [skip] {f.name}")
                return i, True
            ok = render_video(comp, f, s, e, 26 if a.draft else a.crf,
                              per_proc, True, a.retry, a.gl)
            return i, ok

        failed = []
        with ThreadPoolExecutor(max_workers=max(1, a.parallel)) as ex:
            for i, ok in ex.map(one, range(len(blocks))):
                if not ok:
                    failed.append(i)
        if failed:
            print(f"[FAIL] 块 {failed} 重试后仍失败；已完成的块会保留，重跑可续渲")
            return 1

        video = out_dir / f"{a.slug}_video.mp4"
        concat_video(parts, chunks / "list.txt", video)
        print(f"  [ok] video {duration_of(video):.1f}s  {time.time() - t_all:.0f}s")

        audio = chunks / "audio.wav"
        if not (audio.exists() and audio.stat().st_size > 1000):
            if not render_audio(comp, audio, a.retry):
                print("[FAIL] 音频渲染失败；视频块已保留，可重跑 --audio-only")
                return 1

        if a.skip_limit:
            merged = out_dir / f"{a.slug}_raw.mp4"
            subprocess.run([FF, "-v", "error", "-y", "-i", str(video), "-i", str(audio),
                            "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
                            "-shortest", str(merged)], check=True)
            print("[done]", merged)
            return 0

        norm = chunks / "audio_norm.wav"
        normalize_audio(audio, norm, data)
        tmp = out_dir / f"{a.slug}_final.tmp.mp4"
        subprocess.run([FF, "-v", "error", "-y", "-i", str(video), "-i", str(norm),
                        "-map", "0:v:0", "-map", "1:a:0",
                        "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
                        "-shortest", str(tmp)], check=True)
        manifest_path.write_text(json.dumps({
            "slug": a.slug, "comp": comp, "total_frames": total_frames,
            "chunk": chunk, "concurrency": a.concurrency, "crf": a.crf,
            "stamp": stamp, "seconds": round(time.time() - t_all, 1),
            "blocks": [{"start": s, "end": e, "file": f.name} for (s, e), f in zip(blocks, parts)],
        }, ensure_ascii=False, indent=2), encoding="utf-8")
    else:
        # 整片模式：保留旧行为，失败不自动分块（可用 --chunk 重跑）
        raw = out_dir / f"{a.slug}_raw.mp4"
        cmd = [NPX, "remotion", "render", comp, str(raw), "--log=error"]
        if a.draft:
            cmd.append("--crf=26")
        print(">>", " ".join(cmd))
        if run(cmd) != 0 or not raw.exists():
            print("[FAIL] 整片渲染失败；改用 --chunk 650 重跑")
            return 1

        if a.skip_limit:
            print("[done]", raw)
            return 0

        af = "alimiter=limit=0.80:attack=2:release=120:level=false"
        if data.get("master") == "loudnorm":
            af = "loudnorm=I=-14:TP=-1.5:LRA=11," + af
        elif data.get("master") == "gain":
            af = f"volume={float(data.get('gainDb', 5.0)):.1f}dB," + af
        tmp = out_dir / f"{a.slug}_final.tmp.mp4"
        subprocess.run([FF, "-v", "error", "-y", "-i", str(raw), "-c:v", "copy",
                        "-af", af, "-c:a", "aac", "-b:a", "192k", str(tmp)], check=True)

    try:
        if final.exists():
            final.unlink()
        tmp.replace(final)
        print("[done]", final, f"{final.stat().st_size / 1e6:.1f}MB",
              f"{duration_of(final):.1f}s")
    except OSError as exc:
        print(f"[warn] 目标文件被占用（{exc}），已输出到 {tmp}")
    return 0


if __name__ == "__main__":
    sys.exit(main())