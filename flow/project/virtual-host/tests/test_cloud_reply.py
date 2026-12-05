import json
import os
import secrets
import tempfile
import threading
import unittest
import wave
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from unittest.mock import AsyncMock, patch

from fastapi.testclient import TestClient

from studio import catalog
from studio.server import create_app
from studio.voice import DesktopVoice
from studio.host import LocalWriter


class QuietVoice:
    def prepare(self, text):
        return text, .02, [.5]

    def play(self, path):
        pass

    def stop(self):
        pass


class CloudReplyTests(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.settings = Path(temp.name) / "chat-api.json"
        self.secret = secrets.token_urlsafe(28)
        self.calls = []
        self.status = 200
        self.reply = {"action":"chat", "text":"给月亮留一杯星光拿铁。"}
        owner = self

        class Provider(BaseHTTPRequestHandler):
            def log_message(self, *args):
                pass

            def do_POST(self):
                body = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
                owner.calls.append((self.path, self.headers.get("Authorization") == "Bearer " + owner.secret, body))
                self.send_response(owner.status)
                if owner.status == 302:
                    self.send_header("Location", "/wrong-target")
                self.end_headers()
                if owner.status != 200:
                    self.wfile.write(owner.secret.encode())
                    return
                content = json.dumps(owner.reply, ensure_ascii=False)
                response = {"choices":[{"message":{"content":content}}]}
                if self.path == "/v1/responses":
                    response = {"status":"completed","output":[{"type":"reasoning"},
                                {"type":"message","content":[{"type":"output_text","text":content}]}]}
                self.wfile.write(json.dumps(response).encode())

        server = ThreadingHTTPServer(("127.0.0.1", 0), Provider)
        self.addCleanup(server.server_close)
        self.addCleanup(server.shutdown)
        threading.Thread(target=server.serve_forever, daemon=True).start()
        self.url = f"http://127.0.0.1:{server.server_port}/v1"
        self.settings.write_text(json.dumps({"base_url":self.url,"model":"test-chat","api_key":""}),encoding="utf-8")
        self.enterContext(patch("studio.chat_api.SETTINGS", self.settings))
        self.enterContext(patch.dict(os.environ, {"SHOP_CHAT_API_KEY": self.secret}))

    def test_douyin_input_routes_facts_unknowns_noise_and_cloud_chat(self):
        with TestClient(create_app(QuietVoice(), token="pair")) as client:
            headers = {"X-Studio-Key":"pair"}
            client.post("/api/control", headers=headers, json={"action":"start","mode":"operator"}).raise_for_status()
            def send(text):
                response = client.post("/send",headers=headers,json={
                    "type":"comment","data":{"platform":"dy","username":"观众","content":text}})
                response.raise_for_status()
                return response.json()["message"]
            send("这个多少钱？")
            send("这个杯子有几种颜色？")
            self.assertEqual(send("加微信领返现"), "已跳过")
            self.assertFalse(self.calls)
            self.assertEqual(send("如果月亮开咖啡店，会卖什么？"), "已接收")
            send("新疆明天能到吗？")
            self.assertEqual(len(self.calls), 1)
            path, authenticated, body = self.calls[0]
            self.assertEqual((path, authenticated, body["model"]), ("/v1/chat/completions",True,"test-chat"))
            self.assertNotIn(self.secret, json.dumps(body))
            state = client.get("/api/state").json()
            self.assertNotIn(self.secret, json.dumps(state))
            drafts = state["drafts"]
            self.assertEqual([d["kind"] for d in drafts], ["答疑","待核实","闲聊","待核实"])
            self.assertIn("五十九", drafts[0]["text"])
            self.assertEqual(drafts[2]["text"], self.reply["text"])

    def test_user_filled_file_key_and_cancellation_after_request(self):
        self.settings.write_text(json.dumps({"api_key": self.secret, "base_url": self.url,
                                             "model": "test-chat"}), encoding="utf-8")
        writer = LocalWriter()
        with patch.dict(os.environ, {"SHOP_CHAT_API_KEY": ""}):
            # The epoch changes while the in-flight response is still being processed.
            result = writer.reply(catalog.read()[0], "给小猫起个外号", [], lambda: bool(self.calls))
            self.assertTrue(self.calls[0][1])
            self.assertEqual(result.kind, "跳过")

    def test_auth_errors_echoes_and_redirects_do_not_expose_key(self):
        writer = LocalWriter()
        for self.status in (401, 429, 302, 200):
            self.reply = {"action":"chat","text":self.secret}
            with self.assertLogs("studio.host", level="WARNING") as logs:
                reaction = writer.reply(catalog.read()[0],"给月亮取个外号",[],lambda:False)
            self.assertEqual(reaction.kind, "跳过")
            self.assertNotIn(self.secret, "".join(logs.output) + writer.last_error + reaction.text)
        self.assertEqual([p for p,_,_ in self.calls], ["/v1/chat/completions"] * 4)

    def test_responses_endpoint_receives_native_request_and_reads_message(self):
        self.settings.write_text(json.dumps({"base_url": self.url + "/responses/", "model": "test-chat"}))
        question = "如果小猫当奶茶店长，它会卖什么？"
        result = LocalWriter().reply(catalog.read()[0], question, [], lambda:False)
        self.assertEqual(result.text, self.reply["text"])
        path, authenticated, body = self.calls[0]
        self.assertEqual(path, "/v1/responses")
        self.assertTrue(authenticated)
        self.assertFalse(body["store"])
        self.assertIn("instructions", body)
        self.assertEqual(json.loads(body["input"])["观众弹幕"], question)

    def test_no_key_leaves_faq_available_and_no_cloud_request(self):
        with patch.dict(os.environ, {"SHOP_CHAT_API_KEY":""}):
            writer = LocalWriter()
            with self.assertLogs("studio.host", level="WARNING"):
                reaction = writer.reply(catalog.read()[0], "来个冷笑话", [], lambda:False)
            self.assertEqual(reaction.kind, "跳过")
            self.assertFalse(self.calls)
            self.assertIn("补全", writer.last_error)
            self.settings.write_text("{}",encoding="utf-8")
            with self.assertLogs("studio.host", level="WARNING"):
                self.assertEqual(writer.reply(catalog.read()[0],"来个冷笑话",[],lambda:False).kind,"跳过")
            self.assertIn("API Key", writer.last_error)
            self.assertFalse(self.calls)

    def test_model_missing_and_invalid_claim_cannot_be_spoken_as_product_facts(self):
        writer = LocalWriter()
        self.reply = {"action":"missing","text":"编造的属性"}
        self.assertEqual(writer.reply(catalog.read()[0], "拆开是什么样", [], lambda:False).text, catalog.UNKNOWN)
        self.reply = {"action":"chat","text":"这款今天包邮！"}
        self.assertEqual(writer.reply(catalog.read()[0], "说个有趣的小秘密", [], lambda:False).kind, "跳过")


class XiaoyiTests(unittest.TestCase):
    def test_default_voice_decodes_pcm_envelope_and_reuses_cache(self):
        with tempfile.TemporaryDirectory() as directory:
            voice = DesktopVoice(Path(directory))
            self.assertEqual((voice.engine, voice.edge_voice, voice.edge_rate), ("edge-tts","zh-CN-XiaoyiNeural","+0%"))
            mp3 = (catalog.ROOT/"resources"/"试听"/"晓伊暖场与弹幕接话.mp3").read_bytes()
            with patch.object(voice, "_edge_audio", new_callable=AsyncMock, return_value=mp3) as synth:
                path, duration, envelope = voice.prepare_dynamic("给月亮留一杯星光拿铁。")
                self.assertEqual(voice.prepare_dynamic("给月亮留一杯星光拿铁。")[0], path)
                synth.assert_awaited_once()
            self.assertGreater(duration, 1)
            self.assertGreater(max(envelope), .1)
            with wave.open(str(path)) as clip:
                self.assertEqual((clip.getframerate(),clip.getnchannels(),clip.getsampwidth()),(24000,1,2))

    def test_synthesis_error_does_not_publish_an_empty_cache_file(self):
        with tempfile.TemporaryDirectory() as directory:
            voice = DesktopVoice(Path(directory))
            with patch.object(voice, "_edge_audio", new_callable=AsyncMock, return_value=b"broken"):
                with self.assertRaisesRegex(RuntimeError, "晓伊"):
                    voice.prepare("测试失败")
            self.assertFalse(list(Path(directory).glob("*.wav")))


class UpstreamLogTests(unittest.TestCase):
    def test_sdk_failure_does_not_log_a_key_even_if_echoed(self):
        from luna.llm import chatgpt

        secret = secrets.token_urlsafe(28)
        adapter = chatgpt.Chatgpt({"api":"https://example.invalid/v1", "api_key":[secret]},
                                  {"model":"test", "preset":"聊天"})
        error = chatgpt.openai.OpenAIError("Your access was terminated due to violation of our policies " + secret)
        with patch.object(chatgpt, "logger") as logs, patch.object(chatgpt.openai, "api_key", None), \
                patch.object(chatgpt.openai, "OpenAI", side_effect=error):
            self.assertIsNone(adapter.chat_with_gpt([]))
            self.assertIsNone(adapter.chat_stream("你好", "测试日志"))
        self.assertNotIn(secret, str(logs.mock_calls))
