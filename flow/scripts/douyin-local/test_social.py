import functools
import io
import json
import os
import sqlite3
import sys
import tempfile
import time
import unittest
from contextlib import closing
from pathlib import Path
from uuid import uuid4

from server import Store, make_app
from social import CHANNELS, run_social
from social_worker import account_file, command_args, invoke


class SocialChannelsTest(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        self.store = Store(self.root)
        self.seen = []
        self.api = make_app(self.store, None, lambda token: token,
                            functools.partial(run_social, execute=self.fixture)).test_client()
        sys.path.insert(0, os.environ["AITO_SAU_ROOT"])
        self.addCleanup(sys.path.remove, os.environ["AITO_SAU_ROOT"])
        from sau_cli import build_parser
        self.parser = build_parser()

    def fixture(self, platform, action, args, folder, timeout):
        saved = account_file(folder, platform)
        if platform != "tiktok":
            self.parser.parse_args(command_args(platform, action, args))
        if action == "login":
            saved.write_text(json.dumps({"cookies": [{"name": "fixture", "value": platform}]}))
            saved.with_suffix(".identity.json").write_text(json.dumps({"fixture": platform}))
            return 0
        state = json.loads(saved.read_text())
        self.assertEqual(state["cookies"][0]["value"], platform)
        if platform != "douyin":
            self.assertEqual(json.loads(saved.with_suffix(".identity.json").read_text())["fixture"], platform)
        if action.startswith("upload-"):
            self.seen.append((platform, action))
        return 0

    def call(self, method, path, user="operator", **kwargs):
        return self.api.open(path, method=method, base_url="http://127.0.0.1:3086",
                             headers={"Origin": "http://127.0.0.1:6061", "Authorization": user}, **kwargs)

    def wait(self, jid, state):
        for _ in range(200):
            with self.store.db() as db:
                current = db.execute("SELECT account,state FROM jobs WHERE id=?", (jid,)).fetchone()
            if current["state"] == state:
                return current["account"]
            self.assertNotIn(current["state"], ("failed", "unknown", "expired"))
            time.sleep(0.03)
        self.fail(f"{jid}: expected {state}, got {current['state']}")

    def test_all_local_channels_and_formats(self):
        from sau_cli import PLATFORMS
        self.assertEqual(set(CHANNELS), (set(PLATFORMS) - {"article"}) | {"tiktok"})
        for p, channel in CHANNELS.items():
            with self.subTest(platform=p):
                if p == "douyin":
                    aid = str(uuid4())
                    with self.store.db() as db:
                        db.execute("INSERT INTO accounts(id,owner,alias,session) VALUES (?,?,?,?)",
                                   (aid, "operator", "main", json.dumps({"cookies": [{"value": p}]})))
                else:
                    login = self.call("POST", "/login", json={"platform": p, "alias": "main"})
                    self.assertEqual(login.status_code, 202)
                    jid = login.json["id"]
                    aid = self.wait(jid, "review")
                    self.assertEqual(self.call("POST", f"/jobs/{jid}/confirm", user="other").status_code, 409)
                    self.assertEqual(self.call("POST", f"/jobs/{jid}/confirm").status_code, 204)
                    self.wait(jid, "connected")
                dashboard = self.call("GET", f"/state?platform={p}").json
                self.assertEqual([(a["id"], a["ready"]) for a in dashboard["accounts"]], [(aid, 1)])
                self.assertEqual(self.call("GET", f"/state?platform={p}", user="other").json["accounts"], [])
                directory = self.call("GET", "/accounts").json["accounts"]
                self.assertIn(dashboard["accounts"][0], directory)
                self.assertEqual(self.call("GET", "/accounts", user="other").json["accounts"], [])
                forms = self.call("GET", f"/social/{p}/forms").json
                self.assertEqual(set(forms), set(channel["modes"]))
                for mode, schema in forms.items():
                    if p == "douyin" and mode == "video":
                        continue  # Covered by test_local.py and test_product.py.
                    fields = {"title": "Fixture title", "body": "A local fixture."}
                    if mode == "video":
                        fields["media"] = (io.BytesIO(b"video"), "v.mp4")
                    elif mode == "note":
                        fields["media"] = (io.BytesIO(b"image"), "i.jpg")
                    if schema["cover"] == "required":
                        fields["cover"] = (io.BytesIO(b"cover"), "cover.jpg")
                    for f in schema["fields"]:
                        if f["required"]:
                            fields[f["name"]] = f["choices"][0] if f["choices"] else ("17" if f["name"] == "tid" else "Page")
                    jid = str(uuid4())
                    path = f"/accounts/{aid}/posts/{jid}/{mode}"
                    self.assertEqual(self.call("POST", path, user="other").status_code, 404)
                    self.assertEqual(self.call("POST", path, data=fields).status_code, 202)
                    self.wait(jid, "submitted")
                    self.assertEqual(self.call("POST", path).status_code, 200)
                    self.assertEqual(self.seen.count((p, "upload-" + mode)), 1)

    def test_real_worker_and_legacy_migration(self):
        old = self.root / "legacy"
        old.mkdir()
        with closing(sqlite3.connect(old / "accounts.sqlite3")) as db:
            db.executescript("""CREATE TABLE accounts(id TEXT PRIMARY KEY,owner TEXT,alias TEXT,
                session TEXT,expired INTEGER DEFAULT 0,UNIQUE(owner,alias));
                INSERT INTO accounts VALUES ('legacy','operator','main','saved-session',0);
                CREATE TABLE jobs(id TEXT PRIMARY KEY,account TEXT REFERENCES accounts(id) ON DELETE CASCADE,
                kind TEXT,state TEXT,title TEXT,created INTEGER);
                INSERT INTO jobs VALUES ('old-job','legacy','video','submitted','title',0);""")
        migrated = Store(old)
        with migrated.db() as db:
            row = db.execute("SELECT platform,session FROM accounts WHERE id='legacy'").fetchone()
            self.assertEqual(tuple(row), ("douyin", "saved-session"))
            self.assertEqual(db.execute("SELECT account FROM jobs").fetchone()[0], "legacy")
            db.execute("INSERT INTO accounts(id,owner,platform,alias) VALUES ('new','operator','weibo','main')")
        isolated = self.root / "child"
        isolated.mkdir()
        # The installed SAU CLI reports an absent account as invalid, without contacting the platform.
        self.assertEqual(invoke("kuaishou", "check", {}, isolated, 50), 1)
