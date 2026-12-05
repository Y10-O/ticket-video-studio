import tempfile
import unittest
from unittest.mock import patch
from uuid import uuid4

from account_videos import list_page
from server import Store, make_app
from test_publish_history import WorkList, item


class CreatorVideos(unittest.IsolatedAsyncioTestCase):
    async def test_cursor_id_visibility_stats_and_account(self):
        manual = item(9007199254740993123, is_private=False)
        manual["statistics"] = {"play_count": 0}
        scheduled = dict(item("12", is_private=False), public_time=4000000000)
        items = [manual, manual, scheduled, item("13", in_reviewing=True),
                 dict(item("14"), author_user_id="99"), dict(item("15"), images=["pic"]), item("16")]
        rows = WorkList({"0": {"status_code": 0, "data": {"work_list": items, "has_more": True, "max_cursor": 5678}}})
        result, data = await list_page(rows, {"douyin_uid": "88"}, "0", "all")
        self.assertEqual(result, "ok")
        self.assertEqual(data["nextCursor"], "5678")
        self.assertEqual([(w["id"], w["state"]) for w in data["items"]],
                         [("9007199254740993123", "published"), ("12", "scheduled"), ("13", "reviewing"), ("16", "unknown")])
        self.assertEqual((data["items"][0]["plays"], data["items"][0]["likes"]), (0, None))
        _, data = await list_page(rows, {"douyin_uid": "88"}, "0", "scheduled")
        self.assertEqual([w["id"] for w in data["items"]], ["12"])
        rows.url = "https://creator.douyin.com/"
        self.assertEqual(await list_page(rows, {}, "0", "all"), ("login_required", None))


class AccountVideosAPI(unittest.TestCase):
    def setUp(self):
        directory = tempfile.TemporaryDirectory()
        self.addCleanup(directory.cleanup)
        self.store = Store(directory.name)
        self.client = make_app(self.store, None, authenticate=lambda auth: auth).test_client()
        self.a, self.b, self.foreign = [str(uuid4()) for _ in range(3)]
        with self.store.db() as db:
            for aid, owner, alias in ((self.a, "me", "A"), (self.b, "me", "B"), (self.foreign, "other", "A")):
                db.execute("INSERT INTO accounts(id,owner,alias,session) VALUES (?,?,?,?)", (aid, owner, alias, "{}"))
                for i in range(21):
                    db.execute("INSERT INTO jobs(id,account,kind,state,title,created) VALUES (?,?,'video',?,?,?)",
                               (aid + str(i), aid, "failed" if i == 0 else "submitted", alias + str(i), i))
                db.execute("INSERT INTO douyin_receipts(job,work_id) VALUES (?,?)", (aid + "20", "9007199254740993123"))

    def get(self, path):
        return self.client.get(path, base_url="http://127.0.0.1:3086",
                               headers={"Origin": "http://127.0.0.1:6061", "Authorization": "me"})

    def test_filter_before_paging_and_counting(self):
        path = "/account-video-tasks?account=" + self.a
        first = self.get(path).json
        self.assertEqual((first["total"], len(first["items"]), first["items"][0]["title"]), (21, 20, "A20"))
        self.assertEqual([r["title"] for r in self.get(path + "&page=2").json["items"]], ["A0"])
        self.assertEqual(self.get(path + "&state=failed").json["total"], 1)
        for query in ("&page=bad", "&page=0", "&state=bad"):
            self.assertEqual(self.get(path + query).status_code, 400)
        self.assertEqual(self.get("/account-video-tasks?account=" + self.foreign).status_code, 404)

    def test_work_links_only_from_selected_account_and_login_required(self):
        response = {"items": [{"id": "9007199254740993123"}, {"id": "22"}], "nextCursor": None}
        with patch("account_videos.with_creator_page", return_value=("ok", response)) as browser:
            self.assertEqual(self.get(f"/accounts/{self.foreign}/works").status_code, 404)
            self.assertEqual(self.get(f"/accounts/{self.a}/works?cursor=-2").status_code, 400)
            browser.assert_not_awaited()
            data = self.get(f"/accounts/{self.b}/works").json
            self.assertEqual(data["items"][0]["task"]["title"], "B20")
            self.assertIsNone(data["items"][1]["task"])
            self.assertNotIn("session", str(data))
            with self.store.db() as db:
                db.execute("UPDATE accounts SET expired=1 WHERE id=?", (self.b,))
            self.assertEqual(self.get(f"/accounts/{self.b}/works").json, {"result": "login_required"})
            browser.assert_awaited_once()
