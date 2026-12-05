import json
import os
import tempfile
import threading
import unittest
import wave
from pathlib import Path
from unittest.mock import Mock, patch
from uuid import uuid4

from fastapi.testclient import TestClient
from studio.host import LocalWriter
from studio.matrix_room import StageVoice, read_oba, room_app, run, ticket, write_json
from studio import catalog


class MatrixRoomTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.folder = Path(self.tmp.name)

    def client(self, name, scene="products"):
        folder = self.folder / name
        folder.mkdir()
        setup = {"key": uuid4().hex, "session": str(uuid4()), "catalog": scene, "hostName": name,
                 "mode": "rehearsal"}
        client = self.enterContext(TestClient(room_app(setup, folder)))
        return client, setup, folder

    def test_report_retries_a_windows_file_in_use(self):
        report = self.folder / "report.json"
        write_json(report, {"state": "ready"})
        replace = os.replace
        locked = PermissionError("file in use")
        locked.winerror = 5
        attempts = []

        def attempt(source, target):
            attempts.append(target)
            if len(attempts) == 1:
                raise locked
            self.assertEqual(json.loads(report.read_text()), {"state": "ready"})
            replace(source, target)

        with patch("studio.matrix_room.os.replace", side_effect=attempt):
            write_json(report, {"state": "stopped"})
        self.assertEqual(attempts, [report, report])
        self.assertEqual(json.loads(report.read_text()), {"state": "stopped"})

    def test_account_can_select_each_installed_voice_engine(self):
        choices = (("windows", "windows", None), ("kokoro:102", "kokoro", 102),
                   ("zh-CN-XiaoxiaoNeural", "edge-tts", "zh-CN-XiaoxiaoNeural"))
        for value, engine, speaker in choices:
            with self.subTest(value=value), patch("studio.matrix_room.StageVoice", wraps=StageVoice) as factory:
                room_app({"session": str(uuid4()), "key": uuid4().hex, "catalog": "workroom",
                          "hostName": "测试", "voice": value}, self.folder)
                settings = factory.call_args.kwargs["settings"]
                self.assertEqual(settings["engine"], engine)
                if engine == "kokoro":
                    self.assertEqual(settings["speaker_id"], speaker)
                if engine == "edge-tts":
                    self.assertEqual(settings["voice"], speaker)

    def test_browser_entry_sets_cookie_for_top_level_redirect(self):
        client, setup, _ = self.client("stage")
        for role, target in (("preview", "/stage"), ("output", "/stage?audio=1"), ("desk", "/")):
            with self.subTest(role=role):
                client.cookies.clear()
                entry = client.get(f"/enter/{ticket(setup['key'], role)}/{role}", follow_redirects=False)
                self.assertEqual(entry.status_code, 303)
                self.assertEqual(entry.headers["location"], target)
                cookie = entry.headers["set-cookie"].lower()
                self.assertIn("samesite=lax", cookie)
                self.assertIn("httponly", cookie)
                self.assertEqual(client.get(target).status_code, 200)
                self.assertEqual(client.get("/api/pair").status_code, 200 if role == "desk" else 403)

    def test_unpaired_browser_navigation_explains_how_to_reopen_room(self):
        client, _, _ = self.client("stage")
        for path in ("/", "/stage?audio=1"):
            response = client.get(path, headers={"Accept": "text/html"})
            self.assertEqual(response.status_code, 403)
            self.assertIn("矩阵直播", response.text)
        self.assertEqual(client.get("/api/state").status_code, 403)

    def test_scope_and_catalog_isolation(self):
        a, sa, folder_a = self.client("A")
        b, sb, _ = self.client("B")
        self.assertEqual(a.get("/api/state").status_code, 403)
        for client, setup in [(a, sa), (b, sb)]:
            token = ticket(setup["key"], "preview")
            self.assertEqual(client.get(f"/enter/{token}/preview").status_code, 200)
            self.assertEqual(client.get("/api/pair").status_code, 403)
            self.assertEqual(client.get(f"/enter/{token}/desk").status_code, 403)
            self.assertEqual(client.get(f"/enter/{ticket(setup['key'], 'desk')}/desk").status_code, 200)
        key_a = a.get("/api/pair").json()["key"]
        key_b = b.get("/api/pair").json()["key"]
        self.assertNotEqual(key_a, key_b)
        rows = a.get("/api/catalog").json()
        rows[0]["name"] = "仅限 A"
        self.assertEqual(a.post("/api/catalog", headers={"X-Studio-Key": key_a}, json=rows).status_code, 200)
        self.assertEqual(catalog.read(folder_a / "catalog.json")[0]["name"], "仅限 A")
        self.assertNotEqual(b.get("/api/catalog").json()[0]["name"], "仅限 A")
        self.assertEqual(b.post("/api/control", headers={"X-Studio-Key": key_a}, json={"action":"stop"}).status_code, 403)

    def test_audio_reads_only_current_clip(self):
        a, setup, _ = self.client("audio")
        a.get(f"/enter/{ticket(setup['key'], 'output')}/output")
        sound = self.folder / "test.wav"
        with wave.open(str(sound), "wb") as out:
            out.setparams((1, 2, 8000, 0, "NONE", "NONE"))
            out.writeframes(b"\0\0" * 80)
        show = a.app.state.show
        with show.cond:
            show.voice.play(sound)
            show.playing = {"start": 2.0}
        self.assertEqual(a.get("/audio?start=2").content, sound.read_bytes())
        self.assertEqual(a.get("/audio?start=3").status_code, 404)
        show.voice.stop()
        self.assertEqual(a.get("/audio?start=2").status_code, 404)

    def test_workroom_comment_uses_room_name_and_audio(self):
        a, sa, folder_a = self.client("小鱼", "workroom")
        b, sb, folder_b = self.client("阿茶", "workroom")
        for client, setup, folder in ((a, sa, folder_a), (b, sb, folder_b)):
            preview = client.get(f"/enter/{ticket(setup['key'], 'preview')}/preview")
            self.assertEqual(preview.url.path, "/stage")
            self.assertFalse(preview.url.query)
            self.assertIn("实时涂鸦", preview.text)
            self.assertFalse((folder / "catalog.json").exists())
            state = client.get("/api/state").json()
            self.assertEqual(state["product"], setup["hostName"] + "的工位")
            self.assertEqual(state["hostName"], setup["hostName"])
            self.assertTrue(state["running"] and state["workroom"]["drawing"])
            self.assertEqual(client.app.state.show.voice.directory, folder / "speech")
        self.assertEqual(b.get(f"/enter/{ticket(sa['key'], 'desk')}/desk").status_code, 403)
        a.get(f"/enter/{ticket(sa['key'], 'desk')}/desk")
        headers = {"X-Studio-Key": a.get("/api/pair").json()["key"]}
        msg = {"type": "comment", "data": {"content": "你画的是什么？", "platform": "dy"}}
        self.assertEqual(a.post("/send", headers=headers, json=msg).status_code, 403)
        msg["data"]["platform"] = "local"
        sound = folder_a / "speech" / "reply.wav"
        with wave.open(str(sound), "wb") as out:
            out.setparams((1, 2, 8000, 0, "NONE", "NONE"))
            out.writeframes(b"\x01\x00" * 8000)
        show = a.app.state.show
        with patch.object(LocalWriter, "generate", return_value={"action": "chat", "text": "我正画条鱼呢。"}) as reply, \
             patch.object(StageVoice, "prepare_dynamic", return_value=(sound, 1.0, [.4])):
            self.assertEqual(a.post("/send", headers=headers, json=msg).json()["message"], "已接收")
            with show.cond:
                self.assertTrue(show.cond.wait_for(lambda: show.playing and "start" in show.playing, 2))
                start = show.playing["start"]
            self.assertEqual(a.get("/audio", params={"start": start}).content, sound.read_bytes())
        self.assertEqual(reply.call_args.args[1]["主播显示名"], "小鱼")
        self.assertIn("小鱼", reply.call_args.args[1]["刚刚的画面"])
        self.assertEqual(b.get("/audio", params={"start": start}).status_code, 404)
        a.post("/api/control", headers=headers, json={"action": "stop"}).raise_for_status()
        self.assertFalse(a.get("/api/state").json()["running"])
        other = b.get("/api/state").json()
        self.assertTrue(other["running"] and other["workroom"]["drawing"])
        self.assertEqual(other["events"], [])

    def test_workroom_stream_fails_before_opening_stage_or_obs(self):
        (self.folder / "setup.json").write_text(json.dumps({"mode": "stream", "catalog": "workroom"}))
        with patch("studio.matrix_room.Obs") as obs, patch("studio.matrix_room.room_app") as app:
            run(self.folder)
        obs.assert_not_called()
        app.assert_not_called()
        report = json.loads((self.folder / "report.json").read_text())
        self.assertEqual((report["state"], report["detail"]), ("failed", "workroomRehearsalOnly"))

    def test_oba_uses_account_port_and_filters_events(self):
        room = self.folder / "session"
        settings = self.folder / "oba.json"
        settings.write_text(json.dumps({"A": 7011, "B": 7012}))
        for account, port in (("A", 7011), ("B", 7012)):
            with self.subTest(account=account), patch("studio.matrix_room.create_connection") as connect:
                stopping = threading.Event()
                show = Mock()
                packets = iter([{"msg_type": "gift"}, {"msg_type": "comment", "msg_id": account,
                                "nick_name": "visitor", "content": "hello " + account}])
                def receive():
                    event = next(packets, None)
                    if event is None:
                        stopping.set()
                        return ""
                    return json.dumps(event)
                connect.return_value.recv.side_effect = receive
                read_oba(room, account, show, stopping)
                self.assertEqual(connect.call_args.args, (f"ws://127.0.0.1:{port}",))
                show.comment.assert_called_once_with("hello " + account, "visitor", account, "抖音弹幕")
        settings.write_text(json.dumps({"A": 7011, "B": 7011}))
        with patch("studio.matrix_room.create_connection") as connect:
            read_oba(room, "A", Mock(), threading.Event())
            connect.assert_not_called()

    def test_recovery_checks_output_before_stopping_it(self):
        room = self.folder / "session"
        room.mkdir()
        (room / "setup.json").write_text(json.dumps({"account": "A"}))
        (room / "obs-output.json").write_text(json.dumps({"port": 4455, "source": "stage", "url": "room-A"}))
        (self.folder / "obs.json").write_text(json.dumps({"A": {"port": 4455}, "B": {"port": 4456}}))
        for owns in (False, True):
            with self.subTest(owns=owns), patch("studio.matrix_room.Obs") as connect, patch("studio.matrix_room.obs_password"):
                control = connect.return_value
                control.owns.return_value = owns
                control.call.side_effect = [{"outputActive": True}, {}, {"outputActive": False}]
                run(room, recover=True)
                control.owns.assert_called_once_with("stage", "room-A")
                calls = [call.args[0] for call in control.call.call_args_list]
                self.assertEqual("StopStream" in calls, owns)
                self.assertEqual(json.loads((room / "report.json").read_text())["state"], "verify" if owns else "unknown")

    def test_workroom_starts_its_account_listener_in_rehearsal(self):
        setup = {"mode": "rehearsal", "catalog": "workroom", "account": "B", "hostName": "晓伊",
                 "session": str(uuid4()), "key": uuid4().hex}
        (self.folder / "setup.json").write_text(json.dumps(setup), encoding="utf-8")
        connected = threading.Event()
        with patch("studio.matrix_room.read_oba", side_effect=lambda *_: connected.set()) as listener, \
             patch("studio.matrix_room.Obs") as obs:
            worker = threading.Thread(target=run, args=(self.folder,), daemon=True)
            worker.start()
            try:
                self.assertTrue(connected.wait(5))
                folder, account, show, _ = listener.call_args.args
                self.assertEqual((folder, account), (self.folder, "B"))
                self.assertTrue(show.snapshot()["workroom"]["drawing"])
            finally:
                (self.folder / "stop").touch()
                worker.join(8)
            obs.assert_not_called()
        self.assertFalse(worker.is_alive())

    def test_oba_drops_a_frame_if_the_port_was_reassigned_during_receive(self):
        room = self.folder / "session"
        settings = self.folder / "oba.json"
        settings.write_text(json.dumps({"A": 7011}))

        def receive():
            settings.write_text(json.dumps({"B": 7011}))
            return json.dumps({"msg_type": "comment", "content": "only room B should see this"})

        show = Mock()
        with patch("studio.matrix_room.create_connection") as connect:
            connect.return_value.recv.side_effect = receive
            stopping = Mock()
            stopping.is_set.return_value = False
            read_oba(room, "A", show, stopping)
            connect.assert_called_once()
            connect.return_value.close.assert_called_once()
            show.comment.assert_not_called()
