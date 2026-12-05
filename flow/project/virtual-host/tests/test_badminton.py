import unittest

from studio import badminton, catalog
from studio.host import idle_opening


class BadmintonRehearsalTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.event = catalog.read(badminton.CATALOG)[0]

    def test_comment_selects_camera_and_facts_together(self):
        for question, cue in [("想看两个人的脚步", "side"), ("我更想看球路", "end"),
                              ("票档有什么区别", "overview"), ("可以选第三排吗", "seating"),
                              ("儿童票在边线区多少钱", "rules"), ("边线区有余票吗", "rules")]:
            with self.subTest(question=question):
                self.assertEqual(badminton.answer(self.event, question)[1], cue)
        for tier in self.event["tiers"]:
            speech, cue = badminton.answer(self.event, tier["label"] + "多少钱")
            self.assertIn(str(tier["price"]), speech)
            self.assertEqual(cue, tier["zone"])

    def test_playful_comment_goes_to_writer_and_idle_tours_both_stands(self):
        self.assertIsNone(badminton.answer(self.event, "小猫教练会怎么练脚步？"))
        angles = {badminton.narration_cue(line) for line in idle_opening(self.event)}
        self.assertTrue({"side", "end"} <= angles)

    def test_demo_session_and_spaced_ticket_label(self):
        self.assertEqual(badminton.answer(self.event, "周六有哪几场？")[1], "sessions")
        text, cue = badminton.answer(self.event, "晚场 A 档多少钱？")
        self.assertEqual(cue, "side")
        self.assertIn("128元", text)
        self.assertNotIn("88元", text)
