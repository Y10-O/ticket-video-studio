import time
import unittest
from unittest.mock import patch

from fastapi.testclient import TestClient

from studio import badminton, catalog, tickets
from studio.host import Reaction
from studio.server import create_app
from studio.session import Show


class QuietVoice:
    def prepare(self, text):
        return text, .025, [.4]

    def play(self, path):
        pass

    def stop(self):
        pass


class TicketSelectionTests(unittest.TestCase):
    def open_show(self, path):
        show = Show(catalog.read(path), QuietVoice(), path)
        self.addCleanup(show.close)
        show.control("start", "operator")
        return show

    def ask(self, show, question, viewer="小周"):
        self.assertEqual(show.comment(question, viewer), "已接收")
        return show.snapshot()["drafts"][-1]

    def test_comparison_and_scope(self):
        show = self.open_show(badminton.CATALOG)
        lowest = self.ask(show, "最便宜哪档")
        self.assertEqual(lowest["cue"], "end")
        self.assertNotIn("128", lowest["text"])
        self.assertEqual(self.ask(show, "两个人一共多少钱")["quoteTotal"], "2张合计176元")
        evening = self.ask(show, "那晚上那场呢")
        self.assertEqual(evening["sessionCard"], "周六 19:00")
        self.assertNotIn("14:00", evening["text"])
        other = self.ask(show, "那两个人呢", "小林")
        self.assertIn("哪一档", other["text"])
        self.assertNotIn("176", other["text"])
        self.assertIn("底线区", self.ask(show, "在哪个看台")["text"])
        comparison = self.ask(show, "换A档差多少")
        self.assertIn("多80元", comparison["text"])
        self.assertEqual(comparison["quoteTotal"], "2张合计256元")
        with show.cond:
            key = ("测试", "小周")
            choice, _ = show.ticket_choices[key]
            show.ticket_choices[key] = choice, time.monotonic()-181
        self.assertIn("哪一档", self.ask(show, "总共两张多少钱")["text"])
        show.control("stop", "operator")
        show.control("start", "operator")
        self.assertIn("哪一档", self.ask(show, "在哪个看台")["text"])

    def test_missing_fields_and_unverified_offers(self):
        show = self.open_show(tickets.CATALOG)
        answer = self.ask(show, "瑞昌站周六晚场A档多少钱，在哪个看台")
        self.assertIn("188元", answer["text"])
        self.assertIn("看台，票单里没写", answer["text"])
        self.assertIn("没有单列", answer["text"])
        self.assertEqual(answer["cue"], "tier-a")
        self.assertEqual(self.ask(show, "A档还有票吗")["text"], tickets.STOCK)
        self.assertEqual(self.ask(show, "A档两张能连座吗")["text"], tickets.UNKNOWN)
        self.assertIn("没有你说的这一天", self.ask(show, "周日A档多少钱")["text"])
        self.assertIn("另外核对", self.ask(show, "足球A档多少钱")["text"])

    def test_pending_count_and_switch(self):
        rows = catalog.read(badminton.CATALOG) + catalog.read(tickets.CATALOG)
        show = Show(rows, QuietVoice())
        self.addCleanup(show.close)
        show.control("start", "operator")
        self.assertIn("哪一档", self.ask(show, "两个人一共多少钱")["text"])
        self.assertEqual(self.ask(show, "B档")["quoteTotal"], "2张合计176元")
        show.select(rows[1]["id"])
        self.assertIn("哪一档", self.ask(show, "那两个人呢")["text"])

    def test_chat_returns_to_spoken_session_through_rehearsal_api(self):
        product = catalog.read(badminton.CATALOG)[0]
        with patch("studio.host.LocalWriter.reply", return_value=Reaction("闲聊", "招牌是猫爪奶盖。")), \
             patch("studio.host.LocalWriter.next_round", return_value=(product["intro"], (), False)), \
             TestClient(create_app(QuietVoice(), badminton.CATALOG, "test")) as client:
            hdr = {"X-Studio-Key":"test"}
            client.post("/api/control", headers=hdr, json={"action":"start","mode":"rehearsal"}).raise_for_status()
            for viewer, question in (("小周","最便宜哪档"), ("小周","晚场呢"), ("小林","小猫当奶茶店长会卖什么")):
                response = client.post("/send", headers=hdr, json={
                    "type":"comment", "data":{"platform":"local","username":viewer,"content":question}})
                self.assertEqual(response.json()["message"], "已接收")
            deadline = time.monotonic() + 6
            while time.monotonic() < deadline:
                events = list(reversed(client.get("/api/state").json()["events"]))
                if any(e["kind"] == "接回" for e in events):
                    break
                time.sleep(.03)
            spoken = [e for e in events if e["kind"] in ("闲聊","答疑","接回")]
            self.assertEqual([e["kind"] for e in spoken], ["答疑","答疑","闲聊","接回"])
            self.assertIn("19:00", spoken[-1]["text"])
