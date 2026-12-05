"""Read the selected creator's videos and link only confirmed local receipts."""

import asyncio
import re
import time
from urllib.parse import urlsplit

from flask import abort, g, jsonify, request

from publish_history import VIDEO_JOBS, creator_batch, platform_state, with_creator_page


LIST_STATUS = {"all": 0, "published": 1, "reviewing": 3, "scheduled": 0}
TASK_FIELDS = """SELECT j.id,j.title,j.state,j.created,j.submitted_at,r.work_id,
    r.platform_state,r.checked_at,r.check_result """


def video_fields(item, now):
    state = platform_state(item)
    public_time = item.get("public_time")
    public_time = int(public_time) if str(public_time).isascii() and str(public_time).isdigit() else 0
    if state == "listed":
        if public_time > now:
            state = "scheduled"
        elif not isinstance(item.get("status"), dict) or not any(
            flag in item["status"] for flag in ("is_delete", "is_prohibited", "in_reviewing", "is_private", "self_see")
        ):
            state = "unknown"
        else:
            state = "published"
    video = item.get("video") or {}
    covers = (video.get("cover") or {}).get("url_list") or []
    cover = next((url for url in covers if isinstance(url, str) and urlsplit(url).scheme == "https"
                  and (urlsplit(url).hostname or "").endswith((".douyinpic.com", ".byteimg.com", ".pstatp.com", ".douyinvod.com"))), None)
    stats = item.get("statistics") or {}
    return {"id": str(item.get("aweme_id") or item.get("item_id")),
            "title": item.get("item_title") or item.get("caption") or item.get("desc") or "",
            "state": state, "time": public_time or item.get("create_time"), "cover": cover,
            "plays": stats.get("play_count"), "likes": stats.get("digg_count"),
            "comments": stats.get("comment_count"), "shares": stats.get("share_count")}


async def list_page(page, account, cursor, status):
    result, batch = await creator_batch(page, cursor, LIST_STATUS[status])
    if result != "ok":
        return result, None
    items, more, next_cursor = batch
    if more and (not re.fullmatch(r"[0-9]{1,30}", next_cursor) or cursor == next_cursor):
        return "unavailable", None
    videos = {}
    now = time.time()
    for item in items:
        if item.get("is_pic_word") or item.get("is_slides") or item.get("images"):
            continue
        author = item.get("author_user_id") or (item.get("author") or {}).get("uid")
        if account["douyin_uid"] and author and str(author) != str(account["douyin_uid"]):
            continue
        work = video_fields(item, now)
        if not re.fullmatch(r"[0-9]{1,30}", work["id"]):
            continue
        # The published/reviewing platform filters can return unfamiliar status shapes.
        if status != "all" and work["state"] != status and not (status != "scheduled" and work["state"] == "unknown"):
            continue
        videos[work["id"]] = work
    return "ok", {"items": list(videos.values()), "nextCursor": next_cursor if more else None}


def register_account_videos(app, store):
    remote = hasattr(store, "call")

    @app.get("/accounts/<uuid:aid>/works")
    def account_works(aid):
        account, owner = str(aid), g.owner
        status, cursor = request.args.get("status", "published"), request.args.get("cursor", "0")
        if status not in LIST_STATUS or not re.fullmatch(r"[0-9]{1,30}", cursor):
            abort(400)
        if remote:
            row = store.call("creator-session", owner=owner, account=account)
        else:
            with store.db() as db:
                row = db.execute("""SELECT session,douyin_uid,expired FROM accounts
                    WHERE id=? AND owner=? AND platform='douyin'""", (account, owner)).fetchone()
            if row is None:
                abort(404)
        if row["expired"] or not row["session"]:
            return jsonify(result="login_required")
        try:
            result, data = asyncio.run(asyncio.wait_for(with_creator_page(row, list_page, cursor, status), 45))
        except Exception:
            result, data = "unavailable", None
        if result != "ok":
            return jsonify(result=result)
        ids = [work["id"] for work in data["items"]]
        tasks = []
        if ids and remote:
            tasks = store.call("creator-receipts", owner=owner, account=account, ids=ids)["items"]
        elif ids:
            slots = ",".join("?" for _ in ids)
            with store.db() as db:
                tasks = db.execute(TASK_FIELDS + VIDEO_JOBS + f" AND a.owner=? AND a.id=? AND r.work_id IN ({slots})",
                                   [owner, account, *ids]).fetchall()
        linked = {}
        for task in tasks:
            wid = task["work_id"]
            linked[wid] = None if wid in linked else dict(task)
        for work in data["items"]:
            work["task"] = linked.get(work["id"])
        return jsonify(result="ok", **data)

    if remote:
        return  # Mongo task history is read directly from the main API.

    @app.get("/account-video-tasks")
    def account_tasks():
        account, state = request.args.get("account"), request.args.get("state")
        page_text = request.args.get("page", "1")
        if not re.fullmatch(r"[0-9]{1,7}", page_text):
            abort(400)
        page = int(page_text)
        if not account or not 1 <= page <= 1000000 or state not in (None, "submitted", "unknown", "failed"):
            abort(400)
        args = [g.owner, account]
        scope = VIDEO_JOBS + " AND a.owner=? AND a.id=?"
        if state:
            scope += " AND j.state=?"
            args.append(state)
        with store.db() as db:
            db.execute("BEGIN")
            if not db.execute("SELECT 1 FROM accounts WHERE owner=? AND id=? AND platform='douyin'", args[:2]).fetchone():
                abort(404)
            total = db.execute("SELECT count(*) " + scope, args).fetchone()[0]
            rows = db.execute(TASK_FIELDS + scope + " ORDER BY j.created DESC,j.rowid DESC LIMIT 20 OFFSET ?",
                              [*args, (page - 1) * 20]).fetchall()
        return jsonify(items=[dict(row) for row in rows], total=total)
