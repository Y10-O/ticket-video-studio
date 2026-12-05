import json
import tempfile
import unittest
from unittest.mock import patch
from uuid import uuid4

from publish_history import find_work
from server import Job, Store, make_app


class WorkList:
    url = "https://creator.douyin.com/creator-micro/content/manage"

    def __init__(self, pages):
        self.pages = pages

    async def evaluate(self, _script, args):
        cursor, _status = args
        return json.dumps(self.pages[cursor])


def page(items, more=False):
    return {"status_code": 0, "aweme_list": items, "has_more": more, "max_cursor": 1}


def item(wid, title="样片", **status):
    return {"aweme_id": wid, "item_title": title, "create_time": 1010, "author_user_id": "88", "status": status}


class WorkMatching(unittest.IsolatedAsyncioTestCase):
    async def test_pagination_precision_and_no_ambiguous_match(self):
        row = dict(title="样片", created=1000, submit_time=None, douyin_uid="88", work_id=None)
        wid = "9990000000000111111"
        pages = {"0": page([item(wid, in_reviewing=True)], True), "1": page([])}
        self.assertEqual(await find_work(WorkList(pages), row), ("matched", (wid, "reviewing", 1010)))
        pages["1"] = page([item("2")])
        self.assertEqual(await find_work(WorkList(pages), row), ("ambiguous", None))
        row.update(work_id=wid, title="改过标题")
        pages["0"] = page([item("2")], True)
        pages["1"] = page([item(wid, is_private=True)])
        self.assertEqual(await find_work(WorkList(pages), row), ("matched", (wid, "private", 1010)))
        row["douyin_uid"] = "99"
        self.assertEqual(await find_work(WorkList(pages), row), ("not_found", None))


class HistoryAPI(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.store = Store(tmp.name)
        self.client = make_app(self.store, None, authenticate=lambda auth: auth).test_client()
        self.jid = str(uuid4())
        with self.store.db() as db:
            for owner in ("alice", "bob"):
                db.execute("INSERT INTO accounts(id,owner,alias) VALUES (?,?,?)", (owner, owner, "号"))
            db.execute("INSERT INTO jobs(id,account,kind,state,title,created) VALUES (?,'alice','video','submitted','样片',1000)", (self.jid,))
            for aid, kind in (("alice", "login"), ("bob", "video")):
                db.execute("INSERT INTO jobs(id,account,kind,state) VALUES (?,?,?,'failed')", (str(uuid4()), aid, kind))
            db.execute("INSERT INTO jobs(id,account,kind,state) VALUES ('preview','alice','video','previewed')")
            db.execute("INSERT INTO job_products(job,link,title,stage,preview) VALUES ('preview','','','preview_matched',1)")

    def api(self, path, owner="alice", method="GET"):
        return self.client.open(path, method=method, base_url="http://127.0.0.1:3086",
                                headers={"Origin": "http://127.0.0.1:6061", "Authorization": owner})

    def test_old_job_owner_filter_and_persistent_receipt(self):
        self.assertEqual(self.api("/publish-history").json["total"], 1)
        self.assertEqual(self.api("/publish-history?page=2").json["items"], [])
        check = f"/publish-history/{self.jid}/check"
        with patch("publish_history.read_creator_list", return_value=("matched", ("123", "listed", 1010))) as lookup:
            self.assertEqual(self.api(check, "bob", "POST").status_code, 404)
            lookup.assert_not_awaited()
            self.assertEqual(self.api(check, method="POST").json["result"], "matched")
        with patch("publish_history.read_creator_list", return_value=("unavailable", None)):
            self.assertEqual(self.api(check, method="POST").json["result"], "unavailable")
        row = self.api("/publish-history").json["items"][0]
        self.assertEqual((row["state"], row["work_id"], row["platform_state"]), ("submitted", "123", "listed"))
        self.assertNotIn("session", row)
        calendar = self.api("/calendar-records?start=1010&end=1011").json["items"]
        self.assertEqual([(r["id"], r["time_source"]) for r in calendar], [(self.jid, "platform")])
        self.assertEqual(self.api("/calendar-records?start=1000&end=1010").json["items"], [])

    def test_calendar_owner_range_previews_and_all_media(self):
        with self.store.db() as db:
            db.execute("INSERT INTO accounts(id,owner,alias,platform) VALUES ('wx','alice','公众号','wechat')")
            db.execute("INSERT INTO accounts(id,owner,alias,platform) VALUES ('red','alice','小红书','xiaohongshu')")
            db.executemany("INSERT INTO jobs(id,account,kind,state,title,created,submitted_at) VALUES (?,?,?,?,?,?,?)", [
                ('article','wx','article','submitted','文章',990,1011),
                ('note','red','note','unknown','图文',1012,None),
                ('other-owner','bob','video','submitted','他人作品',1000,None),
                ('not-submitted','alice','note','failed','失败',1000,None),
            ])
            db.execute("UPDATE jobs SET state='submitted',created=1000 WHERE id='preview' OR kind='login'")
        rows = self.api("/calendar-records?start=1000&end=1013").json["items"]
        self.assertEqual([(r["id"],r["platform"],r["time_source"],r["publish_time"]) for r in rows], [
            (self.jid,"douyin","created",1000), ("article","wechat","submission",1011),
            ("note","xiaohongshu","created",1012)])
        self.assertEqual(self.api("/calendar-records?start=1011&end=1012").json["items"], [rows[1]])
        for query in ("start=2&end=1", "start=bad&end=2", "start=0&end=999999999999999999999999", "start=12"):
            self.assertEqual(self.api("/calendar-records?" + query).status_code, 400)

    def test_local_submission_time_is_saved(self):
        Job(self.store, self.jid, "alice").submitted(None)
        with self.store.db() as db:
            stamp = db.execute("SELECT submitted_at FROM jobs WHERE id=?", (self.jid,)).fetchone()[0]
        rows = self.api(f"/calendar-records?start={stamp}&end={stamp+1}").json["items"]
        self.assertEqual([(r["id"],r["time_source"]) for r in rows], [(self.jid,"submission")])

    def test_two_local_jobs_cannot_claim_same_work(self):
        with self.store.db() as db:
            db.execute("INSERT INTO jobs(id,account,kind,state,title,created) VALUES ('other','alice','video','unknown','样片',1001)")
        with patch("publish_history.read_creator_list", return_value=("matched", ("123", "listed", 1010))):
            self.assertEqual(self.api(f"/publish-history/{self.jid}/check", method="POST").json["result"], "ambiguous")
        self.assertTrue(all(r["work_id"] is None for r in self.api("/publish-history").json["items"]))
