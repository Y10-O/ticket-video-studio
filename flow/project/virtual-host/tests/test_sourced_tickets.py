import unittest
from studio import catalog, tickets


class PublishedTicketTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.rows = catalog.read(tickets.CATALOG)
        cls.event = cls.rows[0]

    def test_two_posts_resolve_one_record(self):
        for url in self.event["source"]["works"]:
            self.assertEqual(tickets.lookup_work(self.rows, url + "?from=share"), self.event["id"])
            self.assertEqual(tickets.lookup_work(self.rows, "复制打开抖音 " + url + " 看个比赛"), self.event["id"])
        with self.assertRaises(ValueError):
            tickets.lookup_work(self.rows, "https://www.douyin.com/video/1")
        self.assertIsNone(self.event["source"]["douyinProductUrl"])

    def test_label_price_and_specific_session(self):
        for question, price, cue in [("瑞昌站A档多少钱？",188,"tier-a"), ("周六晚场 B 档多少钱",88,"tier-b"), ("VIP呢",288,"tier-vip")]:
            text, actual_cue = tickets.reply(self.event, question)
            self.assertEqual(actual_cue, cue)
            self.assertIn(f"{price}元",text)
        self.assertEqual(tickets.reply(self.event,"周日A档多少钱")[1],"sessions")
        self.assertEqual(tickets.reply(self.event,"12月7号还有比赛吗")[1],"sessions")

    def test_unknown_does_not_sell(self):
        for q in ["篮球A档多少钱","杭州站A档多少钱","VIP能连座吗","C档多少钱","买了能退票吗"]:
            self.assertEqual(tickets.reply(self.event,q)[1], "rules")
        self.assertEqual(tickets.reply(self.event,"A档还有票吗")[0],tickets.STOCK)
        self.assertEqual(tickets.reply(self.event,"还有 A档 吗")[0],tickets.STOCK)
        self.assertEqual(tickets.reply(self.event,"怎么买")[0],tickets.PURCHASE)
        self.assertIsNone(tickets.reply(self.event,"小猫当裁判怎么判压线球？"))
