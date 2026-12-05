"""Read-only reconciliation of local video jobs with the owner's Douyin Creator Center."""

import asyncio
import json
import re
from threading import Lock
from urllib.parse import urlsplit

from flask import abort, g, jsonify, request


MANAGE = "https://creator.douyin.com/creator-micro/content/manage"
VIDEO_JOBS = """FROM jobs j JOIN accounts a ON a.id=j.account
    LEFT JOIN job_products p ON p.job=j.id LEFT JOIN douyin_receipts r ON r.job=j.id
    WHERE a.platform='douyin' AND j.kind='video' AND COALESCE(p.preview,0)=0"""


def init_receipts(db):
    db.execute("""CREATE TABLE IF NOT EXISTS douyin_receipts (
        job TEXT PRIMARY KEY REFERENCES jobs(id) ON DELETE CASCADE,
        submit_time INTEGER, work_id TEXT, platform_state TEXT, checked_at INTEGER, check_result TEXT)""")
    if "published_at" not in {r["name"] for r in db.execute("PRAGMA table_info(douyin_receipts)")}:
        db.execute("ALTER TABLE douyin_receipts ADD COLUMN published_at INTEGER")


def match_window(created, submit_time):
    return (submit_time - 20, submit_time + 180) if submit_time else (created - 15, created + 600)


def platform_state(item):
    status = item.get("status")
    if not isinstance(status, dict):
        return "listed"  # The reconciliation receipt confirms presence in the list only.
    for flag, state in (("is_delete", "deleted"), ("is_prohibited", "restricted"),
                        ("in_reviewing", "reviewing"), ("is_private", "private"), ("self_see", "private")):
        if status.get(flag) in (True, 1):
            return state
    return "listed"


async def creator_batch(page, cursor, status=0):
    if urlsplit(page.url).netloc != "creator.douyin.com" or not urlsplit(page.url).path.startswith("/creator-micro/"):
        return "login_required", None
    raw = await page.evaluate("""async ([cursor, status]) => {
        if (location.origin !== 'https://creator.douyin.com') throw Error();
        const query = new URLSearchParams({page_size: '20', count: '20', max_cursor: cursor, status});
        const response = await fetch('/janus/douyin/creator/pc/work_list?' + query, {
            redirect: 'error', cache: 'no-store', signal: AbortSignal.timeout(8000)
        });
        if (response.status === 401) return '{"status_code":8}';
        if (!response.ok) throw Error();
        return response.text();
    }""", [cursor, status])
    data = json.loads(raw)  # Keep 64-bit platform IDs intact.
    if data.get("status_code") in (4, 8):
        return "login_required", None
    payload = data.get("data") or data
    items = payload.get("work_list", payload.get("aweme_list"))
    if data.get("status_code", 0) != 0 or not isinstance(items, list):
        return "unavailable", None
    return "ok", (items, payload.get("has_more") in (1, True, "1"), str(payload.get("max_cursor") or ""))


async def find_work(page, row):
    low, high = match_window(row["created"], row["submit_time"])
    matches = {}
    cursor = "0"
    for _ in range(10):
        result, batch = await creator_batch(page, cursor)
        if result != "ok":
            return result, None
        items, more, next_cursor = batch
        timestamps = []
        for item in items:
            if item.get("is_pic_word") or item.get("is_slides") or item.get("images"):
                continue
            wid = str(item.get("aweme_id") or item.get("item_id") or "")
            if not re.fullmatch("[0-9]{1,30}", wid):
                continue
            if row["douyin_uid"] and str(item.get("author_user_id") or (item.get("author") or {}).get("uid")) != row["douyin_uid"]:
                continue
            stamp = int(item.get("create_time") or 0)
            timestamps.append(stamp)
            if row["work_id"]:
                if wid == row["work_id"]:
                    return "matched", (wid, platform_state(item), stamp)
            elif low <= stamp <= high and row["title"] and row["title"] in (item.get("item_title"), item.get("caption"), item.get("desc")):
                matches[wid] = (wid, platform_state(item), stamp)
        if len(matches) > 1:
            return "ambiguous", None
        if not more or (not row["work_id"] and timestamps and 0 < max(timestamps) < low):
            return ("matched", next(iter(matches.values()))) if matches else ("not_found", None)
        if not next_cursor.isdecimal() or next_cursor == cursor:
            break
        cursor = next_cursor
    return "incomplete", None


async def with_creator_page(row, reader, *args):
    from playwright.async_api import async_playwright
    if not row["session"]:
        return "login_required", None
    async with async_playwright() as pw:
        browser = await pw.chromium.launch(channel="chromium", headless=True)
        try:
            context = await browser.new_context(storage_state=json.loads(row["session"]))
            page = await context.new_page()
            await page.goto(MANAGE, wait_until="domcontentloaded", timeout=25000)
            return await reader(page, row, *args)
        finally:
            await browser.close()


async def read_creator_list(row):
    return await with_creator_page(row, find_work)


async def reconcile(store, jid, owner=None, page=None, ticket=None):
    if hasattr(store, "reconcile"):
        return await store.reconcile(jid, owner=owner, page=page, ticket=ticket)
    with store.db() as db:
        query = """SELECT j.id,j.title,j.account,j.created,a.session,a.douyin_uid,
            r.submit_time,r.work_id,j.state """ + VIDEO_JOBS + " AND j.id=?"
        args = [jid]
        if owner is not None:
            query += " AND a.owner=?"
            args.append(owner)
        row = db.execute(query, args).fetchone()
    if not row:
        raise LookupError
    if row["state"] not in ("submitted", "unknown"):
        raise ValueError("not submitted")
    try:
        lookup = find_work(page, row) if page is not None else read_creator_list(row)
        result, match = await asyncio.wait_for(lookup, timeout=45)
    except Exception:
        result, match = "unavailable", None
    with store.db() as db:
        db.execute("BEGIN IMMEDIATE")
        current = db.execute("""SELECT r.work_id FROM jobs j LEFT JOIN douyin_receipts r ON r.job=j.id
            WHERE j.id=?""", (jid,)).fetchone()
        if not current:
            raise LookupError
        # A concurrent query may already have identified the work by the time this one returns.
        if current["work_id"] and current["work_id"] != row["work_id"]:
            return "matched"
        if match:
            wid, state, stamp = match
            others = db.execute("""SELECT j.title,j.created,r.submit_time,r.work_id """ + VIDEO_JOBS + """
                AND j.account=? AND j.id<>? AND (r.work_id=? OR (r.work_id IS NULL AND j.title=?
                AND j.state IN ('submitted','submitting','unknown')))""", (row["account"], jid, wid, row["title"]))
            for other in others:
                low, high = match_window(other["created"], other["submit_time"])
                if other["work_id"] == wid or (not row["work_id"] and low <= stamp <= high):
                    result, match = "ambiguous", None
                    break
        db.execute("""INSERT INTO douyin_receipts(job,checked_at,check_result) VALUES (?,unixepoch(),?)
            ON CONFLICT(job) DO UPDATE SET checked_at=excluded.checked_at,check_result=excluded.check_result""",
                   (jid, result))
        if match:
            wid, state, stamp = match
            db.execute("""UPDATE douyin_receipts SET work_id=?,platform_state=?,
                published_at=COALESCE(?,published_at) WHERE job=?""", (wid, state, stamp if stamp > 0 else None, jid))
    return result


def register_history(app, store):
    checking = Lock()

    @app.get("/calendar-records")
    def calendar_records():
        start = request.args.get("start", type=int)
        end = request.args.get("end", type=int)
        if start is None or end is None or not (0 <= start < end <= 253402300800 and end - start <= 62 * 86400):
            abort(400)
        with store.db() as db:
            rows = db.execute("""SELECT * FROM (
                SELECT j.id,j.title,j.state,a.platform,a.alias,r.platform_state,
                    COALESCE(r.published_at,j.submitted_at,r.submit_time,j.created) AS publish_time,
                    CASE WHEN r.published_at IS NOT NULL THEN 'platform'
                         WHEN COALESCE(j.submitted_at,r.submit_time) IS NOT NULL THEN 'submission'
                         ELSE 'created' END AS time_source
                FROM jobs j JOIN accounts a ON a.id=j.account
                LEFT JOIN douyin_receipts r ON r.job=j.id LEFT JOIN job_products p ON p.job=j.id
                WHERE a.owner=? AND j.kind IN ('video','note','article') AND COALESCE(p.preview,0)=0
                    AND j.state IN ('submitted','unknown')
                ) WHERE publish_time>=? AND publish_time<? ORDER BY publish_time,id""",
                              (g.owner, start, end)).fetchall()
        return jsonify(items=[dict(r) for r in rows])

    @app.get("/publish-history")
    def publish_history():
        page = request.args.get("page", 1, type=int)
        if not 1 <= page <= 1000000:
            abort(400)
        with store.db() as db:
            db.execute("BEGIN")
            scope = VIDEO_JOBS + " AND a.owner=?"
            total = db.execute("SELECT count(*) " + scope, (g.owner,)).fetchone()[0]
            rows = db.execute("""SELECT j.id,j.title,j.state,j.created,a.alias,r.work_id,r.platform_state,
                r.checked_at,r.check_result """ + scope + " ORDER BY j.created DESC,j.rowid DESC LIMIT 20 OFFSET ?",
                              (g.owner, (page - 1) * 20)).fetchall()
        return jsonify(total=total, items=[dict(r) for r in rows])

    @app.post("/publish-history/<uuid:jid>/check")
    def check_history(jid):
        if not checking.acquire(blocking=False):
            abort(409)
        try:
            return jsonify(result=asyncio.run(reconcile(store, str(jid), owner=g.owner)))
        except LookupError:
            abort(404)
        except ValueError:
            abort(409)
        finally:
            checking.release()
