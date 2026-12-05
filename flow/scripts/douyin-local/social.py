"""Local channel catalog, validated publishing inputs and SAU session lifecycle."""

import argparse
import asyncio
import html
import json
import os
import shutil
import sys
from functools import lru_cache
from pathlib import Path
from urllib.parse import urlsplit
from uuid import UUID

from flask import abort, jsonify, request
from social_worker import account_file, invoke


CATALOG = Path(__file__).resolve().parents[2] / "project/aitoearn-web/src/app/config/social-channels.json"
CHANNELS = {row["id"]: row for row in json.loads(CATALOG.read_text(encoding="utf-8"))}
IMAGES = {".png", ".jpg", ".jpeg", ".webp"}
VIDEOS = {".mp4", ".mov", ".m4v", ".webm"}
INPUTS = ("tags", "page", "tid", "source", "source-url", "category", "originality", "declaration", "visibility",
          "short-title", "digest", "author")


@lru_cache(maxsize=1)
def command_tree():
    source = os.environ["AITO_SAU_ROOT"]
    if source not in sys.path:
        sys.path.insert(0, source)
    from sau_cli import build_parser
    def subcommands(parser):
        return next(a.choices for a in parser._actions if isinstance(a, argparse._SubParsersAction))
    return {p: subcommands(parser) for p, parser in subcommands(build_parser()).items() if p != "article"}


@lru_cache(maxsize=64)
def form_schema(platform, mode):
    if platform == "tiktok" or (platform == "douyin" and mode == "video"):
        return {"fields": [], "cover": "", "bodyRequired": False}
    actions = command_tree()[platform]["upload-" + mode]._actions
    options = {opt[2:]: action for action in actions for opt in action.option_strings if opt.startswith("--")}
    fields = []
    for name in INPUTS:
        if name not in options:
            continue
        action = options[name]
        fields.append({"name": name, "required": action.required or name == "page",
                       "choices": list(action.choices or ()), "default": action.default if action.choices else None})
    cover = options.get("thumbnail") or options.get("cover")
    return {"fields": fields, "cover": ("required" if cover.required else "optional") if cover else "",
            "bodyRequired": mode == "article" or bool(options.get("desc") and options["desc"].required)}


def job_folder(job):
    return job.store.root / "social-jobs" / str(UUID(job.id))


def sessions(folder, platform, saved=None, login=False):
    target = account_file(folder, platform)
    target.parent.mkdir(exist_ok=True)
    if saved:
        bundle = json.loads(saved)
        if not login:
            state = bundle if platform == "douyin" else bundle["state"]
            target.write_text(json.dumps(state), encoding="utf-8")
        if platform != "douyin" and bundle.get("identity"):
            target.with_suffix(".identity.json").write_text(json.dumps(bundle["identity"]), encoding="utf-8")
    return target


def read_session(target, platform):
    state = json.loads(target.read_text(encoding="utf-8-sig"))
    if not isinstance(state, dict) or not state or (platform != "bilibili" and not state.get("cookies")):
        raise ValueError("empty session")
    if platform == "douyin":
        return state
    result = {"state": state}
    identity = target.with_suffix(".identity.json")
    if identity.exists():
        result["identity"] = json.loads(identity.read_text(encoding="utf-8"))
    return result


async def run_social(job, platform, saved=None, post=None, execute=invoke):
    folder = job_folder(job)
    folder.mkdir(exist_ok=True, parents=True)
    try:
        target = sessions(folder, platform, saved, login=post is None)
        async def run(action, args, timeout):
            return await asyncio.to_thread(execute, platform, action, args, folder, timeout)
        if post is None:
            job.set_state("scan")
            if await run("login", {}, 900):
                raise RuntimeError("login failed")
            if not target.is_file() or await run("check", {}, 180):
                raise RuntimeError("login verification failed")
            bundle = read_session(target, platform)
            job.set_state("review")
            for _ in range(300):
                if job.state() == "confirmed":
                    job.save_session(bundle)
                    return
                await asyncio.sleep(1)
            raise TimeoutError("account confirmation")
        job.set_state("uploading")
        checked = await run("check", {}, 180)
        if checked == 1:
            job.expire()
            return
        if checked:
            raise RuntimeError("session check failed")
        # Once the publishing command starts, an interruption can mean a lost platform receipt.
        job.begin_submit()
        if await run("upload-" + post["mode"], post["args"], 1800):
            raise RuntimeError("submission not confirmed")
        job.submitted(read_session(target, platform))
    finally:
        shutil.rmtree(folder, ignore_errors=True)


def make_post(platform, mode, folder):
    schema = form_schema(platform, mode)
    title = request.form.get("title", "").strip()
    body = request.form.get("body", "").strip()
    if not 1 <= len(title) <= 150 or len(body) > 100000 or (schema["bodyRequired"] and not body):
        abort(400)
    args = {"title": title}
    for field in schema["fields"]:
        name = field["name"]
        value = request.form.get(name, "").strip()
        if (not value and field["required"]) or len(value) > 2000:
            abort(400)
        if value:
            if field["choices"] and value not in field["choices"]:
                abort(400)
            if name == "tid" and not (value.isascii() and value.isdecimal() and 0 < int(value) < 100000):
                abort(400)
            args[name] = value
    if args.get("source") == "转载" and not args.get("source-url"):
        abort(400)
    if args.get("source-url") and urlsplit(args["source-url"]).scheme not in ("http", "https"):
        abort(400)

    def save(upload, prefix, extensions):
        ext = Path(upload.filename or "").suffix.lower()
        if ext not in extensions:
            abort(400)
        path = folder / (prefix + ext)
        upload.save(path)
        if not path.stat().st_size:
            abort(400)
        return str(path)

    media = request.files.getlist("media")
    if mode == "video":
        if len(media) != 1:
            abort(400)
        args["file"] = save(media[0], "video", VIDEOS)
        if body and platform != "tiktok":
            args["desc"] = body
    else:
        if len(media) > 18 or (mode == "note" and not media):
            abort(400)
        images = [save(file, f"image-{i}", IMAGES) for i, file in enumerate(media)]
        if mode == "note":
            args.update(images=images, note=body)
        else:
            document = folder / "article.html"
            paragraphs = [f"<p>{html.escape(line)}</p>" for line in body.splitlines()]
            paragraphs.extend(f'<p><img src="{Path(image).name}"></p>' for image in images)
            document.write_text("\n".join(paragraphs), encoding="utf-8")
            args["content-file"] = str(document)
    cover = request.files.get("cover")
    if schema["cover"] == "required" and not cover:
        abort(400)
    if cover:
        if not schema["cover"]:
            abort(400)
        args["thumbnail" if mode == "video" else "cover"] = save(cover, "cover", IMAGES)
    return {"mode": mode, "args": args}


def register_posts(app, store, account_for, start, job_class):
    @app.get("/social/<platform>/forms")
    def forms(platform):
        if platform not in CHANNELS:
            abort(404)
        return jsonify({mode: form_schema(platform, mode) for mode in CHANNELS[platform]["modes"]})

    @app.post("/accounts/<uuid:account>/posts/<uuid:request_id>/<mode>")
    def post(account, request_id, mode):
        aid, jid = str(account), str(request_id)
        with store.db() as db:
            db.execute("BEGIN IMMEDIATE")
            row = account_for(db, aid)
            platform = row["platform"]
            if mode not in CHANNELS[platform]["modes"] or (platform == "douyin" and mode == "video"):
                abort(400)
            old = db.execute("SELECT account,kind FROM jobs WHERE id=?", (jid,)).fetchone()
            if old:
                if old["account"] != aid or old["kind"] != mode:
                    abort(409)
                return jsonify(id=jid), 200
            if row["expired"] or not row["session"]:
                abort(409)
            db.execute("INSERT INTO jobs(id,account,kind,state) VALUES (?,?,?,'receiving')", (jid, aid, mode))
        job = job_class(store, jid, aid)
        folder = job_folder(job)
        try:
            folder.mkdir(parents=True)
            spec = make_post(platform, mode, folder)
            with store.db() as db:
                db.execute("UPDATE jobs SET title=? WHERE id=?", (spec["args"]["title"], jid))
            start(job, social_platform=platform, saved=row["session"], post=spec)
        except Exception:
            job.fail()
            shutil.rmtree(folder, ignore_errors=True)
            raise
        return jsonify(id=jid), 202
