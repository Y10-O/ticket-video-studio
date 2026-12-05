"""Exercise browser autoplay restrictions against a local matrix rehearsal room."""
import socket
import tempfile
import threading
import time
import unittest
import wave
from pathlib import Path
from unittest.mock import patch
from uuid import uuid4

import uvicorn
from playwright.sync_api import expect, sync_playwright

from studio.host import LocalWriter
from studio.matrix_room import StageVoice, room_app, ticket


class StageAudioTests(unittest.TestCase):
    def test_enable_sound_before_and_during_a_reply(self):
        with tempfile.TemporaryDirectory() as tmp, socket.socket() as listener, sync_playwright() as driver:
            folder = Path(tmp)
            setup = dict(session=str(uuid4()), key=uuid4().hex, hostName="试听", catalog="workroom")
            app = room_app(setup, folder)
            listener.bind(("127.0.0.1", 0))
            origin = f"http://127.0.0.1:{listener.getsockname()[1]}"
            server = uvicorn.Server(uvicorn.Config(app, log_level="error", access_log=False))
            worker = threading.Thread(target=server.run, kwargs={"sockets": [listener]}, daemon=True)
            worker.start()
            try:
                deadline = time.monotonic() + 10
                while not server.started and worker.is_alive() and time.monotonic() < deadline:
                    time.sleep(.02)
                self.assertTrue(server.started)
                browser = driver.chromium.launch(channel="chrome", args=["--autoplay-policy=document-user-activation-required"])

                def open_stage(role):
                    page = browser.new_page()
                    page.goto(f"{origin}/enter/{ticket(setup['key'], role)}/{role}")
                    return page

                output = open_stage("output")
                enable = output.get_by_role("button", name="开启舞台声音")
                enable.click()
                expect(enable).to_be_hidden()
                preview = open_stage("preview")
                preview.wait_for_function("state?.workroom")
                self.assertTrue(preview.evaluate("stageAudio === null"))
                self.assertEqual(preview.get_by_role("button", name="开启舞台声音").count(), 0)

                sound = folder / "speech" / "reply.wav"
                with wave.open(str(sound), "wb") as wav:
                    wav.setparams((1, 1, 8000, 0, "NONE", "PCM"))
                    wav.writeframes((bytes([144]) * 20 + bytes([112]) * 20) * 2400)
                playing = "stageAudio.currentSrc.includes('/audio?start=') && !stageAudio.paused && stageAudio.currentTime > 0.2"
                desk = open_stage("desk")
                frame = desk.locator('iframe[title="主播画面预览"]').element_handle().content_frame()
                frame.get_by_role("button", name="开启导播台监听").click()
                frame.evaluate("""async () => {
                    const context = new AudioContext();
                    window.meter = context.createAnalyser();
                    context.createMediaElementSource(stageAudio).connect(meter);
                    meter.connect(context.destination);
                    await context.resume();
                }""")
                with patch.object(LocalWriter, "generate", return_value={"action": "chat", "text": "我在画鱼。"}), \
                     patch.object(StageVoice, "prepare_dynamic", return_value=(sound, 12, [.4])):
                    desk.get_by_role("textbox", name="测试弹幕").fill("你在画什么？")
                    desk.get_by_role("button", name="发测试弹幕").click()
                    frame.wait_for_function("""() => {
                        const samples = new Float32Array(meter.fftSize);
                        meter.getFloatTimeDomainData(samples);
                        return samples.some(sample => Math.abs(sample) > 0.02);
                    }""", timeout=5000)
                frame.get_by_role("button", name="关闭导播台监听").click()
                self.assertTrue(frame.evaluate("stageAudio.paused"))
                output.wait_for_function(playing, timeout=5000)
                late = open_stage("output")
                late.get_by_role("button", name="开启舞台声音").click()
                late.wait_for_function(playing, timeout=5000)
                self.assertTrue(preview.evaluate("stageAudio === null"))
                browser.close()
            finally:
                server.should_exit = True
                worker.join(timeout=10)
