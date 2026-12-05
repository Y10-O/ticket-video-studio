import tempfile
import threading
import time
import unittest
import wave
from pathlib import Path
from unittest.mock import Mock

from fastapi.testclient import TestClient

from studio import catalog
from studio.semantic import select_answer
from studio.server import create_app
from studio.session import Show
from studio.voice import DesktopVoice
from studio.host import idle_opening

SAMPLE = catalog.ROOT / "resources" / "products.example.json"

class TestVoice:
    def __init__(self):
        self.spoken = []
        self.gate = threading.Event()
        self.gate.set()

    def prepare(self, text):
        self.gate.wait(3)
        return text, .08, [.5]

    def play(self, path):
        self.spoken.append(path)

    def stop(self):
        pass

def wait_until(predicate):
    deadline = time.monotonic() + 4
    while not predicate():
        if time.monotonic() >= deadline:
            raise AssertionError("timed out")
        time.sleep(.01)

class CatalogTests(unittest.TestCase):
    def setUp(self):
        self.rows = catalog.read(SAMPLE)

    def test_current_and_explicit_product(self):
        self.assertIn("七十九",catalog.answer_for(self.rows,"cup500",None,"2号多少钱")[1])
        self.assertIn("五百毫升",catalog.answer_for(self.rows,"cup500",None,"这个多大？")[1])

    def test_previous_no_previous_and_ambiguous(self):
        self.assertIn("五十九",catalog.answer_for(self.rows,"cup750","cup500","上一款多少钱")[1])
        self.assertIn("编号",catalog.answer_for(self.rows,"cup750",None,"上一款")[1])
        self.assertIn("哪一款",catalog.answer_for(self.rows,"cup750",None,"1号和2号哪个好")[1])
        self.assertIn("没有这个编号",catalog.answer_for(self.rows,"cup750",None,"11号多少钱")[1])

    def test_unknown_without_semantic_service(self):
        for query in ("新疆明天能到吗","能便宜到十元吗","能放冰箱吗","杯盖是什么材质"):
            self.assertEqual(select_answer(self.rows[0],query),catalog.UNKNOWN)

    def test_reject_ambiguous_catalog(self):
        self.rows[1]["aliases"].append("1号")
        with self.assertRaises(ValueError):
            catalog.validate(self.rows)

class SessionTests(unittest.TestCase):
    def setUp(self):
        self.rows=catalog.read(SAMPLE)
        self.voice=TestVoice()
        writer=Mock(last_error="")
        writer.next_round.return_value=(tuple(self.rows[0]["intro"]),(),False)
        self.show=Show(self.rows,self.voice,semantic=lambda p,q:catalog.UNKNOWN,writer=writer)
        self.addCleanup(self.show.close)

    def test_comment_interrupts_between_sentences(self):
        self.voice.gate.clear()
        self.show.control("start","rehearsal")
        wait_until(lambda:self.show.snapshot()["playing"])
        self.show.comment("多少钱")
        self.voice.gate.set()
        wait_until(lambda:len(self.voice.spoken)>=3)
        parts=idle_opening(self.rows[0])
        self.assertEqual(self.voice.spoken[:3],[self.rows[0]["faq"][1]["answer"],parts[0],parts[1]])

    def test_switch_during_synthesis_invalidates_old_audio(self):
        self.voice.gate.clear()
        self.show.control("start","rehearsal")
        wait_until(lambda:self.show.snapshot()["playing"])
        self.show.comment("多少钱")
        self.show.select("cup750")
        self.voice.gate.set()
        wait_until(lambda:len(self.voice.spoken)>=2)
        self.assertEqual(self.voice.spoken[:2],list(idle_opening(self.rows[1])[:2]))

    def test_late_semantic_result_cannot_cross_product_switch(self):
        gate=threading.Event()
        entered=threading.Event()
        def delayed(product, question):
            entered.set()
            gate.wait(3)
            return "旧商品回复"
        self.show.semantic=delayed
        self.show.control("start","operator")
        worker=threading.Thread(target=self.show.comment,args=("另外一个问题",))
        worker.start()
        self.assertTrue(entered.wait(2))
        self.show.select("cup750")
        gate.set()
        worker.join(3)
        self.assertFalse(self.show.snapshot()["drafts"])

    def test_operator_approval_and_duplicate_comments(self):
        self.show.control("start","operator")
        self.assertEqual(self.show.comment("多少钱",event_id="1"),"已接收")
        self.assertEqual(self.show.comment("多少钱",event_id="1"),"重复弹幕")
        draft=self.show.snapshot()["drafts"][0]
        self.assertFalse(self.voice.spoken)
        self.show.approve(draft["id"])
        wait_until(lambda:self.voice.spoken)
        self.assertIn("五十九",self.voice.spoken[0])
        with self.assertRaises(ValueError):
            self.show.approve(draft["id"])

    def test_contextual_followup_scoped_to_viewer(self):
        self.show.control("start","operator")
        self.show.comment("多少钱","甲")
        self.show.select("cup750")
        self.show.comment("这个多少钱","甲")
        self.show.comment("刚才那款呢","甲")
        self.show.comment("刚才那款呢","乙")
        drafts=self.show.snapshot()["drafts"]
        self.assertIn("七十九",drafts[0]["text"])
        self.assertIn("五十九",drafts[1]["text"])
        self.assertEqual(drafts[2]["text"],self.rows[0]["intro"][0])

    def test_pause_discards_waiting_audio(self):
        self.voice.gate.clear()
        self.show.control("start","rehearsal")
        wait_until(lambda:self.show.snapshot()["playing"])
        self.show.control("stop","operator")
        self.voice.gate.set()
        time.sleep(.12)
        self.assertFalse(self.voice.spoken)
        self.assertEqual(self.show.comment("多少钱"),"已暂停")

class IntegrationTests(unittest.TestCase):
    def test_native_message_and_persistence(self):
        with tempfile.TemporaryDirectory() as tmp:
            path=Path(tmp)/"products.json"
            catalog.save(catalog.read(SAMPLE),path)
            with TestClient(create_app(TestVoice(),path,"demo")) as client:
                headers={"X-Studio-Key":"demo"}
                self.assertEqual(client.post("/api/select",json={"id":"cup750"}).status_code,403)
                client.post("/api/control",json={"action":"start","mode":"operator"},headers=headers).raise_for_status()
                body={"type":"comment","data":{"platform":"dy","username":"小夏","content":"多少钱"}}
                self.assertEqual(client.post("/send",json=body,headers=headers).json()["message"],"已接收")
                self.assertIn("五十九",client.get("/api/state").json()["drafts"][0]["text"])
                self.assertEqual(client.post("/api/catalog",json=[],headers=headers).status_code,400)
                rows=catalog.read(path)
                rows[0]["name"]="自有商品"
                client.post("/api/catalog",json=rows,headers=headers).raise_for_status()
            with TestClient(create_app(TestVoice(),path,"demo")) as restarted:
                self.assertEqual(restarted.get("/api/state").json()["product"],"自有商品")
                self.assertFalse(restarted.get("/api/state").json()["running"])

    @unittest.skipUnless((catalog.ROOT / "resources/kokoro-int8-multi-lang-v1_1/model.int8.onnx").is_file(), "optional offline voice")
    def test_real_chinese_synthesis(self):
        with tempfile.TemporaryDirectory() as tmp:
            voice=DesktopVoice(Path(tmp),settings={"engine":"kokoro","speaker_id":3,"speed":1.08})
            path,duration,envelope=voice.prepare("规格不同，价格也不同。")
            self.assertGreater(duration,1)
            self.assertGreater(max(envelope),.1)
            self.assertEqual(path.read_bytes()[:4],b"RIFF")
            self.assertEqual(voice.prepare("规格不同，价格也不同。")[0],path)
            # The default neural voice and the original Windows voice must never share cached audio.
            with wave.open(str(path)) as clip:
                self.assertEqual(clip.getframerate(),24000)
            legacy=DesktopVoice(Path(tmp),settings={"engine":"windows"})
            old_path,old_duration,_=legacy.prepare("规格不同，价格也不同。")
            self.assertNotEqual(old_path,path)
            self.assertGreater(old_duration,1)

if __name__=="__main__":
    unittest.main()
