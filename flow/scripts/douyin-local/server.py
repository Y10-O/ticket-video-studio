"""Loopback-only companion to the AiToEarn local debug launcher."""

import asyncio
import json
import os
import shutil
import sqlite3
import sys
import tempfile
from contextlib import closing, contextmanager
from pathlib import Path
from threading import Thread
from uuid import UUID, uuid4

import requests
from flask import Flask, abort, g, jsonify, request
from werkzeug.exceptions import HTTPException
from werkzeug.serving import make_server
from product import init_products, parse_product, product_for, register_product_review
from publish_history import init_receipts, register_history
from account_videos import register_account_videos
from social import CHANNELS, register_posts, run_social


PORT = int(os.environ.get("AITO_SOURCE_WORKER_PORT", "3086"))
WEB_PORT = int(os.environ.get("AITO_SOURCE_WEB_PORT", "6061"))
API_PORT = int(os.environ.get("AITO_SOURCE_SERVER_PORT", "3002"))
ORIGINS = {f"http://127.0.0.1:{WEB_PORT}", f"http://localhost:{WEB_PORT}"}
ACTIVE = "('starting','scan','identifying','review','confirmed','receiving','uploading','submitting')"
VIDEO_TYPES = {".mp4", ".mov", ".m4v", ".webm"}


class Store:
    def __init__(self, directory):
        self.root = Path(directory).resolve()
        self.database_name = "accounts.sqlite3"
        pointer = self.root / "legacy-storage.v1"
        if pointer.is_file():
            import re
            name = pointer.read_text(encoding="utf-8").strip()
            if not re.fullmatch(r"accounts-rollback-[0-9]+\.sqlite3", name) or not (self.root / name).is_file():
                raise ValueError("Invalid rollback database")
            self.database_name = name
        self.media = self.root / "uploads"
        self.media.mkdir(parents=True, exist_ok=True)
        with self.db() as db:
            columns = {row["name"] for row in db.execute("PRAGMA table_info(accounts)")}
            if columns and "platform" not in columns:
                # Rebuild only the parent table and keep the IDs used by jobs and product receipts.
                db.execute("PRAGMA foreign_keys=OFF")
                db.execute("BEGIN IMMEDIATE")
                db.execute("""CREATE TABLE accounts_by_platform (
                    id TEXT PRIMARY KEY, owner TEXT NOT NULL, alias TEXT NOT NULL COLLATE NOCASE,
                    session TEXT, expired INTEGER NOT NULL DEFAULT 0, platform TEXT NOT NULL DEFAULT 'douyin',
                    UNIQUE(owner,platform,alias))""")
                db.execute("""INSERT INTO accounts_by_platform(id,owner,alias,session,expired)
                    SELECT id,owner,alias,session,expired FROM accounts""")
                db.execute("DROP TABLE accounts")
                db.execute("ALTER TABLE accounts_by_platform RENAME TO accounts")
                if db.execute("PRAGMA foreign_key_check").fetchone():
                    raise ValueError("account migration failed")
                db.commit()
                db.execute("PRAGMA foreign_keys=ON")
            db.executescript(f"""
                CREATE TABLE IF NOT EXISTS accounts (
                    id TEXT PRIMARY KEY, owner TEXT NOT NULL, alias TEXT NOT NULL COLLATE NOCASE,
                    session TEXT, expired INTEGER NOT NULL DEFAULT 0, platform TEXT NOT NULL DEFAULT 'douyin',
                    UNIQUE(owner,platform,alias));
                CREATE TABLE IF NOT EXISTS jobs (
                    id TEXT PRIMARY KEY, account TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
                    kind TEXT NOT NULL, state TEXT NOT NULL, title TEXT NOT NULL DEFAULT '',
                    created INTEGER NOT NULL DEFAULT (unixepoch()));
                CREATE UNIQUE INDEX IF NOT EXISTS busy_account ON jobs(account) WHERE state IN {ACTIVE};
            """)
            db.execute("BEGIN IMMEDIATE")
            columns = {row["name"] for row in db.execute("PRAGMA table_info(accounts)")}
            if "douyin_uid" not in columns:
                db.execute("ALTER TABLE accounts ADD COLUMN douyin_uid TEXT")
                db.execute("ALTER TABLE accounts ADD COLUMN pending_profile INTEGER NOT NULL DEFAULT 0")
                db.execute("CREATE UNIQUE INDEX douyin_identity ON accounts(owner,douyin_uid) WHERE douyin_uid IS NOT NULL")
                db.execute("DROP INDEX busy_account")
                db.execute(f"CREATE UNIQUE INDEX busy_account ON jobs(account) WHERE state IN {ACTIVE}")
            init_products(db)
            init_receipts(db)
            if "submitted_at" not in {r["name"] for r in db.execute("PRAGMA table_info(jobs)")}:
                db.execute("ALTER TABLE jobs ADD COLUMN submitted_at INTEGER")
            db.execute("UPDATE jobs SET state='unknown' WHERE state='submitting'")
            db.execute(f"UPDATE jobs SET state='interrupted' WHERE state IN {ACTIVE}")
        for path in self.media.iterdir():
            if path.is_file() and path.suffix in VIDEO_TYPES:
                path.unlink(missing_ok=True)
        for folder in (self.root / "social-jobs").glob("*"):
            try:
                UUID(folder.name)
            except ValueError:
                continue
            if folder.is_dir() and not folder.is_symlink() and folder.resolve().parent == folder.parent:
                shutil.rmtree(folder)

    @contextmanager
    def db(self):
        with closing(sqlite3.connect(self.root / self.database_name, timeout=10)) as db:
            db.row_factory = sqlite3.Row
            db.execute("PRAGMA foreign_keys=ON")
            db.execute("PRAGMA secure_delete=ON")
            with db:
                yield db


class Job:
    def __init__(self, store, job_id, account):
        self.store, self.id, self.account = store, job_id, account

    def product(self):
        with self.store.db() as db:
            return product_for(db, self.id)

    def update_product(self, value, observed):
        with self.store.db() as db:
            db.execute("UPDATE job_products SET stage=?,observed=? WHERE job=?", (value, observed, self.id))

    def state(self):
        with self.store.db() as db:
            return db.execute("SELECT state FROM jobs WHERE id=?", (self.id,)).fetchone()[0]

    def set_state(self, state):
        with self.store.db() as db:
            db.execute("UPDATE jobs SET state=? WHERE id=?", (state, self.id))

    def begin_submit(self, product_text=None):
        with self.store.db() as db:
            updated = db.execute("UPDATE jobs SET state='submitting' WHERE id=? AND state='uploading'", (self.id,))
            if updated.rowcount != 1:
                raise RuntimeError("job cannot submit")
            db.execute("""INSERT INTO douyin_receipts(job,submit_time)
                SELECT j.id,unixepoch() FROM jobs j JOIN accounts a ON a.id=j.account
                WHERE j.id=? AND a.platform='douyin' AND j.kind='video'""", (self.id,))
            if product_text is not None:
                updated = db.execute("""UPDATE job_products SET stage='attached',observed=?
                    WHERE job=? AND stage IN ('matched','approved') AND preview=0""", (product_text, self.id))
                if updated.rowcount != 1:
                    raise RuntimeError("product not approved")

    def save_session(self, state):
        with self.store.db() as db:
            db.execute("UPDATE accounts SET session=?,expired=0 WHERE id=?", (json.dumps(state), self.account))
            db.execute("UPDATE jobs SET state='connected' WHERE id=?", (self.id,))

    def bind_douyin(self, state, uid, nickname):
        def legacy_ids(storage):
            return {c["value"] for c in storage.get("cookies", []) if c.get("name") in ("uid_tt", "uid_tt_ss")
                    and c.get("value") and (c.get("domain", "").lstrip(".") == "douyin.com"
                                            or c.get("domain", "").endswith(".douyin.com"))}

        with self.store.db() as db:
            db.execute("BEGIN IMMEDIATE")
            source = db.execute("SELECT * FROM accounts WHERE id=?", (self.account,)).fetchone()
            owner = source["owner"]
            match = db.execute("SELECT id FROM accounts WHERE owner=? AND douyin_uid=?", (owner, uid)).fetchone()
            current_ids = legacy_ids(state)
            if source["pending_profile"] and not match and current_ids:
                old = db.execute("""SELECT id,session FROM accounts WHERE owner=? AND platform='douyin'
                    AND douyin_uid IS NULL AND session IS NOT NULL""", (owner,))
                matches = [row for row in old if current_ids & legacy_ids(json.loads(row["session"]))]
                if len(matches) == 1:
                    match = matches[0]
            target = match["id"] if match else self.account
            if not source["pending_profile"]:
                old_ids = legacy_ids(json.loads(source["session"])) if source["session"] else set()
                if (target != self.account or source["douyin_uid"] not in (None, uid)
                        or (not source["douyin_uid"] and old_ids and current_ids and not old_ids & current_ids)):
                    db.execute("UPDATE jobs SET state='account_mismatch' WHERE id=?", (self.id,))
                    return
            label = nickname
            suffix = 1
            while db.execute("""SELECT 1 FROM accounts WHERE owner=? AND platform='douyin'
                    AND alias=? AND id<>?""", (owner, label, target)).fetchone():
                suffix += 1
                label = f"{nickname} ({suffix})"
            db.execute("""UPDATE accounts SET alias=?,douyin_uid=?,session=?,expired=0,pending_profile=0
                WHERE id=?""", (label, uid, json.dumps(state), target))
            db.execute("UPDATE jobs SET account=?,state='connected' WHERE id=?", (target, self.id))
            if target != self.account:
                db.execute("DELETE FROM accounts WHERE id=? AND pending_profile=1", (self.account,))

    def expire(self):
        with self.store.db() as db:
            db.execute("UPDATE accounts SET expired=1 WHERE id=?", (self.account,))
            db.execute("UPDATE jobs SET state='expired' WHERE id=?", (self.id,))

    def submitted(self, state):
        with self.store.db() as db:
            if state:
                db.execute("UPDATE accounts SET session=? WHERE id=?", (json.dumps(state), self.account))
            db.execute("UPDATE jobs SET state='submitted',submitted_at=COALESCE(submitted_at,unixepoch()) WHERE id=?", (self.id,))

    def fail(self):
        with self.store.db() as db:
            db.execute(f"""UPDATE jobs SET state=CASE WHEN state='submitting' THEN 'unknown'
                ELSE 'failed' END WHERE id=? AND state IN {ACTIVE}""", (self.id,))


def current_user(authorization):
    if not authorization.startswith("Bearer "):
        abort(401)
    try:
        with requests.Session() as session:
            session.trust_env = False
            response = session.get(f"http://127.0.0.1:{API_PORT}/user/mine", timeout=5,
                                   headers={"Authorization": authorization}, allow_redirects=False)
        if response.status_code >= 500:
            abort(503)
        data = response.json()
        if response.status_code == 200 and data.get("code") == 0:
            owner = (data.get("data") or {}).get("id")
            if isinstance(owner, str) and owner:
                return owner
    except (requests.RequestException, ValueError):
        abort(503)
    abort(401)


def make_app(store, run_browser, authenticate=current_user, social_runner=run_social):
    app = Flask(__name__)
    register_product_review(app, store)
    register_history(app, store)
    register_account_videos(app, store)
    app.config["MAX_CONTENT_LENGTH"] = 2 * 1024 ** 3

    @app.before_request
    def authorize():
        if request.host != f"127.0.0.1:{PORT}" or request.headers.get("Origin") not in ORIGINS:
            abort(403)
        if request.method == "OPTIONS":
            return "", 204
        g.owner = authenticate(request.headers.get("Authorization", ""))

    @app.after_request
    def cors(response):
        origin = request.headers.get("Origin")
        if origin in ORIGINS:
            response.headers.update({"Access-Control-Allow-Origin": origin, "Vary": "Origin",
                                     "Access-Control-Allow-Headers": "Authorization, Content-Type",
                                     "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS"})
        response.headers["Cache-Control"] = "no-store"
        return response

    @app.errorhandler(HTTPException)
    def http_error(exc):
        return jsonify(error=exc.code), exc.code

    @app.errorhandler(sqlite3.IntegrityError)
    def conflict(_exc):
        return jsonify(error=409), 409

    def account_for(db, aid):
        account = db.execute("SELECT * FROM accounts WHERE id=? AND owner=?", (aid, g.owner)).fetchone()
        if not account:
            abort(404)
        return account

    def start(job, social_platform=None, **kwargs):
        def work():
            try:
                if social_platform:
                    asyncio.run(social_runner(job, social_platform, **kwargs))
                else:
                    asyncio.run(run_browser(job, **kwargs))
            except Exception as exc:
                app.logger.warning("Job %s stopped (%s)", job.id, type(exc).__name__)
                job.fail()
            finally:
                if kwargs.get("video"):
                    kwargs["video"].unlink(missing_ok=True)
        try:
            Thread(target=work, daemon=True).start()
        except RuntimeError:
            job.fail()
            raise

    register_posts(app, store, account_for, start, Job)

    @app.get("/accounts")
    def channel_accounts():
        with store.db() as db:
            accounts = db.execute("""SELECT id,alias,platform,session IS NOT NULL AND expired=0 AS ready
                FROM accounts WHERE owner=? AND pending_profile=0 ORDER BY platform,alias,id""", (g.owner,)).fetchall()
        return jsonify(accounts=[dict(row) for row in accounts])

    @app.get("/state")
    def dashboard():
        platform = request.args.get("platform", "douyin")
        if platform not in CHANNELS:
            abort(400)
        with store.db() as db:
            accounts = db.execute("""SELECT id,alias,platform,session IS NOT NULL AND expired=0 AS ready
                FROM accounts WHERE owner=? AND platform=? AND pending_profile=0 ORDER BY alias""", (g.owner, platform)).fetchall()
            jobs = db.execute(f"""SELECT j.id,j.account,j.kind,j.state,j.title,j.created,
                p.link AS product_link,p.title AS product_title,p.stage AS product_stage,
                p.observed AS product_observed,p.work_url AS product_work_url FROM jobs j
                LEFT JOIN job_products p ON p.job=j.id
                JOIN accounts a ON a.id=j.account WHERE a.owner=? AND a.platform=? ORDER BY (j.state IN {ACTIVE}) DESC,
                j.created DESC,j.rowid DESC LIMIT 100""", (g.owner, platform)).fetchall()
        return jsonify(accounts=[dict(r) for r in accounts], jobs=[dict(r) for r in jobs])

    @app.post("/login")
    def begin_login():
        body = request.get_json()
        if not isinstance(body, dict):
            abort(400)
        aid = body.get("account")
        platform = body.get("platform", "douyin")
        if not isinstance(platform, str) or platform not in CHANNELS:
            abort(400)
        saved = None
        with store.db() as db:
            db.execute("BEGIN IMMEDIATE")
            # One foreground QR window per operator prevents accidentally confirming the wrong window.
            active = db.execute(f"""SELECT j.id,j.account,a.platform,a.pending_profile
                    FROM jobs j JOIN accounts a ON a.id=j.account
                    WHERE a.owner=? AND j.kind='login' AND j.state IN {ACTIVE}""", (g.owner,)).fetchone()
            if active:
                if active["platform"] == platform == "douyin" and (
                        active["account"] == aid or (aid is None and active["pending_profile"])):
                    return jsonify(id=active["id"]), 202
                abort(409)
            if aid is None:
                aid = str(uuid4())
                automatic = platform == "douyin"
                alias = aid if automatic else body.get("alias")
                if not isinstance(alias, str) or not 1 <= len(alias.strip()) <= 60:
                    abort(400)
                db.execute("INSERT INTO accounts (id,owner,alias,platform,pending_profile) VALUES (?,?,?,?,?)",
                           (aid, g.owner, alias.strip(), platform, int(automatic)))
            elif isinstance(aid, str):
                row = account_for(db, aid)
                if platform != row["platform"]:
                    abort(409)
                saved = row["session"]
            else:
                abort(400)
            jid = str(uuid4())
            db.execute("INSERT INTO jobs (id,account,kind,state) VALUES (?,?,'login','starting')", (jid, aid))
        job = Job(store, jid, aid)
        if platform == "douyin":
            start(job)
        else:
            start(job, social_platform=platform, saved=saved)
        return jsonify(id=jid), 202

    @app.post("/jobs/<uuid:jid>/confirm")
    def confirm(jid):
        with store.db() as db:
            updated = db.execute("""UPDATE jobs SET state='confirmed' WHERE id=? AND state='review'
                AND account IN (SELECT id FROM accounts WHERE owner=?)""", (str(jid), g.owner))
            if not updated.rowcount:
                abort(409)
        return "", 204

    @app.delete("/accounts/<uuid:account>")
    def remove(account):
        aid = str(account)
        with store.db() as db:
            db.execute("BEGIN IMMEDIATE")
            account_for(db, aid)
            if db.execute(f"SELECT 1 FROM jobs WHERE account=? AND state IN {ACTIVE}", (aid,)).fetchone():
                abort(409)
            db.execute("DELETE FROM accounts WHERE id=?", (aid,))
        return "", 204

    @app.post("/accounts/<uuid:account>/product-videos/<uuid:request_id>", defaults={"with_product": True})
    @app.post("/accounts/<uuid:account>/videos/<uuid:request_id>", defaults={"with_product": False})
    def post_video(account, request_id, with_product):
        aid, jid = str(account), str(request_id)
        product = None
        # Check ownership before parsing or spooling the multipart upload.
        with store.db() as db:
            if account_for(db, aid)["platform"] != "douyin":
                abort(400)
        if with_product:
            try:
                product = parse_product(request.form.get("productLink", ""), request.form.get("productTitle", ""))
                intent = request.form.get("intent", "publish")
                if intent not in ("preview", "publish"):
                    abort(400)
                product["preview"] = int(intent == "preview")
            except ValueError:
                abort(400)
        elif any(field in request.form for field in ("productLink", "productTitle", "intent")):
            abort(400)
        with store.db() as db:
            db.execute("BEGIN IMMEDIATE")
            row = account_for(db, aid)
            old = db.execute("SELECT account,kind FROM jobs WHERE id=?", (jid,)).fetchone()
            if old:
                if old["account"] != aid or old["kind"] != "video":
                    abort(409)
                saved = product_for(db, jid)
                if bool(saved) != with_product or (product and any(saved[k] != v for k, v in product.items())):
                    abort(409)
                return jsonify(id=jid), 200
            if not row["session"] or row["expired"]:
                abort(409)
            db.execute("INSERT INTO jobs (id,account,kind,state) VALUES (?,?,'video','receiving')", (jid, aid))
            if product:
                db.execute("INSERT INTO job_products(job,link,title,preview) VALUES (?,?,?,?)",
                           (jid, product["link"], product["title"], product["preview"]))
        job = Job(store, jid, aid)
        path = None
        try:
            title = request.form.get("title", "").strip()
            desc = request.form.get("description", "").strip()
            media = request.files.get("video")
            ext = Path(media.filename or "").suffix.lower() if media else ""
            if not 1 <= len(title) <= 30 or len(desc) > 2000 or ext not in VIDEO_TYPES:
                abort(400)
            path = store.media / (jid + ext)
            media.save(path)
            if not path.stat().st_size:
                abort(400)
            with store.db() as db:
                db.execute("UPDATE jobs SET title=? WHERE id=?", (title, jid))
            start(job, session=row["session"], video=path, title=title, description=desc)
        except Exception:
            job.fail()
            if path:
                path.unlink(missing_ok=True)
            raise
        return jsonify(id=jid), 202

    return app


if __name__ == "__main__":
    sys.path.insert(0, os.environ["AITO_SAU_ROOT"])
    from browser import run_browser

    # Reserve the port before recovering abandoned jobs so a second instance cannot interrupt the first.
    server = make_server("127.0.0.1", PORT, Flask(__name__), threaded=True)
    data_directory = os.environ["AITO_DOUYIN_DATA"]
    mongo_mode = os.environ.get("AITO_LOCAL_STORAGE") == "mongo"
    if mongo_mode:
        import time
        from mongo_worker import MainStore, make_remote_app
        store = MainStore(data_directory, os.environ["AITO_LOCAL_EXECUTOR_TOKEN"])
        deadline = time.monotonic() + 120
        while True:
            try:
                store.call("recover")
                break
            except HTTPException:
                if time.monotonic() >= deadline:
                    raise
                time.sleep(1)
        # No surviving browser thread can own these temporary files after process restart.
        for folder in (store.root / "social-jobs").glob("*"):
            try:
                UUID(folder.name)
            except ValueError:
                continue
            if folder.is_dir() and not folder.is_symlink() and folder.resolve().parent == folder.parent:
                shutil.rmtree(folder)
    else:
        if any((Path(data_directory) / marker).exists() for marker in ("mongo-storage.v1","migration-pending.v1","rollback-pending.v1")):
            raise RuntimeError("This database has migrated. Start the MongoDB-enabled debug launcher.")
        store = Store(data_directory)
    private_temp = store.root / "temp"
    private_temp.mkdir(exist_ok=True)
    tempfile.tempdir = str(private_temp)
    for key in ("TMP", "TEMP", "TMPDIR"):
        os.environ[key] = str(private_temp)
    server.app = make_remote_app(store, run_browser, current_user) if mongo_mode else make_app(store, run_browser)
    if mongo_mode:
        server.app.start_scheduler()
    server.serve_forever()
