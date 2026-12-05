"""Offline integration tests. Chromium only sees pages fulfilled by the test."""

import io
import json
import os
import sys
import tempfile
import time
import unittest
from uuid import uuid4

sys.path.insert(0, os.environ["AITO_SAU_ROOT"])
from playwright.async_api import async_playwright

from browser import HOME, creator_path, login, publish
from server import Job, Store, make_app


class LocalDouyinTest(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.store = Store(temp.name)
        self.posts = []
        self.active_sessions = set()
        self.profile = ("9100000000000000001", "门店")
        self.client = make_app(self.store, self.fixture_browser, lambda auth: auth).test_client()

    def api(self, method, path, owner="alice", **options):
        return self.client.open(path, method=method, base_url="http://127.0.0.1:3086",
                                headers={"Origin": "http://127.0.0.1:6061", "Authorization": owner}, **options)

    def wait(self, jid, state):
        deadline = time.monotonic() + 30
        while time.monotonic() < deadline:
            jobs = self.api("GET", "/state").json["jobs"]
            current = next(j for j in jobs if j["id"] == jid)
            if current["state"] == state:
                return current
            self.assertNotIn(current["state"], {"failed", "unknown", "interrupted"})
            time.sleep(0.1)
        self.fail(f"Expected {state}, found {current['state']}")

    async def fixture_browser(self, job, session=None, video=None, title="", description=""):
        async with async_playwright() as pw:
            browser = await pw.chromium.launch(channel="chromium", headless=True)
            try:
                context = await browser.new_context(storage_state=json.loads(session) if session else None)
                async def fixture(route):
                    path = creator_path(route.request.url)
                    if path == "/":
                        if video:
                            html = "扫码登录"
                        else:
                            html = '<script>location.href="/creator-micro/home"</script>'
                    elif path == "/creator-micro/home":
                        self.active_sessions.add(job.account)
                        html = f'<script>document.cookie="sessionid={job.account};path=/;Secure"</script>'
                    elif path == "/aweme/v1/creator/pc/user/info/":
                        await route.fulfill(json={"status_code": 0, "uid": int(self.profile[0])})
                        return
                    elif path == "/aweme/v1/creator/user/info/":
                        await route.fulfill(json={"status_code": 0, "user_profile": {"nick_name": self.profile[1]}})
                        return
                    elif path == "/creator-micro/content/upload":
                        cookie = (await context.cookies(HOME))[0]["value"]
                        if cookie not in self.active_sessions:
                            html = '<script>location.href="/"</script>'
                        else:
                            html = """<input class="upload-btn-input" type=file accept="video/*">
                                <input placeholder="填写作品标题">
                                <div class="zone-container" contenteditable="true"></div>
                                <div class="long-card"><div>重新上传</div></div>
                                <button onclick="location.href='/creator-micro/content/manage'">发布</button>"""
                    elif path == "/creator-micro/content/manage":
                        self.posts.append(((await context.cookies(HOME))[0]["value"], title))
                        html = "作品管理"
                    elif path == "/janus/douyin/creator/pc/work_list":
                        with self.store.db() as db:
                            uid = db.execute("SELECT douyin_uid FROM accounts WHERE id=?", (job.account,)).fetchone()[0]
                        await route.fulfill(json={"status_code": 0, "has_more": False, "aweme_list": [{
                            "aweme_id": uid + "123", "author_user_id": uid, "item_title": title,
                            "create_time": int(time.time()), "status": {"in_reviewing": True},
                        }]})
                        return
                    else:
                        await route.abort()
                        return
                    await route.fulfill(content_type="text/html; charset=utf-8", body=html)
                await context.route("**/*", fixture)
                page = await context.new_page()
                if video:
                    await publish(context, page, job, video, title, description)
                else:
                    await login(context, page, job)
            finally:
                await browser.close()

    def connect(self, uid, nickname):
        self.profile = (uid, nickname)
        response = self.api("POST", "/login", json={"platform": "douyin"})
        self.assertEqual(response.status_code, 202)
        jid = response.json["id"]
        self.assertEqual(self.api("POST", "/login", json={"platform": "douyin"}).json["id"], jid)
        self.assertEqual(self.api("POST", f"/jobs/{jid}/confirm", owner="bob").status_code, 409)
        return self.wait(jid, "connected")["account"]

    def test_nickname_duplicates_rescan_and_wrong_account(self):
        first = self.connect("9100000000000000001", "门店")
        second = self.connect("9100000000000000002", "门店")
        self.assertNotEqual(first, second)
        self.assertEqual([a["alias"] for a in self.api("GET", "/state").json["accounts"]], ["门店", "门店 (2)"])
        self.assertEqual(self.connect("9100000000000000001", "新昵称"), first)
        self.profile = ("9100000000000000002", "门店")
        jid = self.api("POST", "/login", json={"account": first}).json["id"]
        self.wait(jid, "account_mismatch")
        self.profile = ("9100000000000000002", "")
        jid = self.api("POST", "/login", json={"platform": "douyin"}).json["id"]
        self.wait(jid, "profile_failed")
        accounts = self.api("GET", "/state").json["accounts"]
        self.assertEqual({a["id"]: a["alias"] for a in accounts}, {first: "新昵称", second: "门店 (2)"})

    def send_video(self, account, jid, title):
        return self.api("POST", f"/accounts/{account}/videos/{jid}",
                        data={"title": title, "video": (io.BytesIO(b"offline fixture"), "test.mp4")})

    def test_two_accounts_receipt_retry_and_expiry(self):
        first = self.connect("1001", "主号")
        other = self.connect("1002", "分号")
        self.assertEqual(self.api("GET", "/state", owner="bob").json, {"accounts": [], "jobs": []})
        self.assertEqual(self.api("DELETE", f"/accounts/{other}", owner="bob").status_code, 404)
        for account in [other, first]:
            jid = str(uuid4())
            self.assertEqual(self.send_video(account, jid, account[:30]).status_code, 202)
            self.assertEqual(self.send_video(account, jid, account[:30]).status_code, 200)
            self.wait(jid, "submitted")
            deadline = time.monotonic() + 5
            while time.monotonic() < deadline:
                receipt = next(r for r in self.api("GET", "/publish-history").json["items"] if r["id"] == jid)
                if receipt["platform_state"] == "reviewing":
                    break
                time.sleep(0.05)
            self.assertEqual(receipt["platform_state"], "reviewing")
        self.assertEqual(self.posts, [(other, other[:30]), (first, first[:30])])
        self.active_sessions.remove(first)
        jid = str(uuid4())
        self.assertEqual(self.send_video(first, jid, "expired").status_code, 202)
        self.wait(jid, "expired")
        states = {a["id"]: a["ready"] for a in self.api("GET", "/state").json["accounts"]}
        self.assertEqual(states, {first: 0, other: 1})
        self.assertEqual(self.api("DELETE", f"/accounts/{first}").status_code, 204)

    def test_rescan_updates_legacy_account_in_place(self):
        cookies = {"cookies": [{"name": "uid_tt", "domain": ".douyin.com", "value": "fixture-user"}]}
        with self.store.db() as db:
            db.execute("INSERT INTO accounts(id,owner,alias,session) VALUES ('old','alice','测试主号',?)",
                       (json.dumps(cookies),))
            db.execute("INSERT INTO accounts(id,owner,alias,pending_profile) VALUES ('new','alice','new',1)")
            db.execute("INSERT INTO jobs(id,account,kind,state) VALUES ('scan','new','login','identifying')")
        Job(self.store, "scan", "new").bind_douyin(cookies, "1001", "抖音昵称")
        result = self.api("GET", "/state").json
        self.assertEqual([(a["id"], a["alias"], a["ready"]) for a in result["accounts"]], [("old", "抖音昵称", 1)])
        self.assertEqual((result["jobs"][0]["account"], result["jobs"][0]["state"]), ("old", "connected"))

    def test_recovery_and_origin(self):
        with self.store.db() as db:
            for jid, state in [("a", "uploading"), ("b", "submitting")]:
                db.execute("INSERT INTO accounts(id,owner,alias) VALUES (?,?,?)", (jid, "alice", jid))
                db.execute("INSERT INTO jobs(id,account,kind,state) VALUES (?,?,'video',?)", (jid, jid, state))
        abandoned = self.store.media / "abandoned.mp4"
        abandoned.write_bytes(b"fixture")
        new_store = Store(self.store.root)
        self.assertFalse(abandoned.exists())
        self.assertEqual(Job(new_store, "a", "a").state(), "interrupted")
        self.assertEqual(Job(new_store, "b", "b").state(), "unknown")
        self.assertEqual(self.client.get("/state", base_url="http://127.0.0.1:3086",
                         headers={"Origin": "https://example.org"}).status_code, 403)


if __name__ == "__main__":
    unittest.main()
