import threading
import time
import unittest
from unittest.mock import patch

from fastapi.testclient import TestClient

from studio.host import LocalWriter
from studio.server import create_app
from studio.workroom import Sketchbook


class WorkroomTests(unittest.TestCase):
    def test_failed_voice_returns_to_drawing_and_next_comment_can_play(self):
        class RecoveringVoice:
            attempts = 0
            def prepare(self, text):
                self.attempts += 1
                if self.attempts == 1:
                    raise RuntimeError("模拟语音超时")
                return text, .03, [.4]
            def play(self, path):
                pass
            def stop(self):
                pass

        with patch.object(LocalWriter, "generate", return_value={"action":"chat","text":"我在画小鱼。"}), \
             TestClient(create_app(RecoveringVoice(), token="test", drawing_desk=True)) as client:
            for n in range(2):
                res = client.post("/send", headers={"X-Studio-Key":"test"}, json={"type":"comment",
                    "data":{"platform":"local","username":str(n),"content":"你画什么呀"}})
                self.assertEqual(res.json()["message"], "已接收")
                deadline = time.monotonic()+2
                while time.monotonic()<deadline:
                    state = client.get("/api/state").json()
                    if state["workroom"]["drawing"]:
                        break
                    time.sleep(.02)
                self.assertTrue(state["running"] and state["workroom"]["drawing"])
                self.assertEqual(state["error"], "模拟语音超时" if n == 0 else "")

    def test_progress_counts_drawing_time_only(self):
        now = [0.]
        book = Sketchbook(lambda: now[0])
        book.draw(True)
        now[0] = 12.
        book.draw(False)
        page = book.snapshot()
        self.assertIn("轮廓", page["detail"])
        now[0] = 1000.
        self.assertEqual(book.snapshot(), page)
        book.draw(True)
        now[0] += 25.
        self.assertIn("三个气泡", book.snapshot()["detail"])
        now[0] += 1.
        self.assertEqual(book.snapshot()["page"], 2)
        self.assertEqual(book.snapshot()["variant"], 1)

    def test_comment_uses_frozen_scene_and_resumes(self):
        started, release, spoken = threading.Event(), threading.Event(), threading.Event()
        observed = []

        class SilentVoice:
            def prepare(self, text):
                return text, .05, [.4]
            def play(self, path):
                spoken.set()
            def stop(self):
                pass

        def generate(writer, task, data, cancelled):
            observed.append(data)
            started.set()
            release.wait(3)
            return {"action":"chat", "text":"我先把草稿理好，纸角还空着呢。"}

        headers = {"X-Studio-Key":"test"}
        msg = {"type":"comment", "data":{"platform":"local", "content":"你在忙什么？", "event_id":"a"}}
        with patch.object(LocalWriter, "generate", generate), TestClient(
                create_app(SilentVoice(), token="test", drawing_desk=True)) as client:
            state = lambda: client.get("/api/state").json()
            self.assertIn("实时涂鸦", client.get("/stage").text)
            self.assertTrue(state()["workroom"]["drawing"])
            result = []
            t = threading.Thread(target=lambda: result.append(client.post("/send", headers=headers, json=msg)))
            t.start()
            try:
                self.assertTrue(started.wait(2))
                frozen = state()["workroom"]
                self.assertFalse(frozen["drawing"])
                self.assertEqual(frozen["detail"], observed[0]["刚刚的画面"])
                self.assertNotIn("商品名", observed[0])
                time.sleep(.04)
                self.assertEqual(state()["workroom"], frozen)
            finally:
                release.set()
                t.join(3)
            self.assertEqual(result[0].json()["message"], "已接收")
            self.assertTrue(spoken.wait(1))
            deadline = time.monotonic()+2
            while not state()["workroom"]["drawing"] and time.monotonic()<deadline:
                time.sleep(.03)
            self.assertTrue(state()["workroom"]["drawing"])
            client.post("/api/control", headers=headers, json={"action":"stop"}).raise_for_status()
            paused = state()["workroom"]
            time.sleep(.03)
            self.assertEqual(state()["workroom"], paused)
            self.assertFalse(paused["drawing"])
            self.assertEqual(client.post("/send", headers=headers, json={
                "type":"comment","data":{"platform":"douyin","content":"你好"}}).status_code, 403)
