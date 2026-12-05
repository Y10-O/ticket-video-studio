"""Offline requests and Chromium checks for the two local ticket flows."""
import asyncio
import io
import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import AsyncMock, patch
from uuid import uuid4
from time import time

from playwright.async_api import async_playwright

from browser import publish
from mongo_worker import make_remote_app
from tickets import matches_ticket, parse_ticket


def ticket(kind, target, match="甲队对乙队", day="2026-12-10"):
    return {"kind": kind, "target": target, "match": match, "date": day}


PAGE = r"""
<div><input type=file accept=video/mp4><div class=long-card><div>重新上传</div></div></div>
<div id=labels><div><div><span>添加标签</span></div></div><button role=combobox>添加</button><div id=card></div></div>
<div id=menu hidden><button role=option>小程序</button><button role=option>团购商品</button></div>
<div role=dialog hidden><input placeholder="搜索商品ID或粘贴链接"><button id=lookup>搜索</button>
<div id=results></div><button id=done>确定</button></div>
<button id=post>发布</button>
<script>
const $ = s => document.querySelector(s)
let kind, offer
$('[role=combobox]').onclick = () => $('#menu').hidden = false
for (const b of document.querySelectorAll('#menu button')) b.onclick = () => {
  kind = b.textContent; $('#menu').hidden = true; $('[role=dialog]').hidden = false
}
$('#lookup').onclick = () => {
  offer = window.offers[$('[role=dialog] input').value]
  if (!offer || kind === '小程序') return
  const row = document.createElement('button'); row.setAttribute('role','option')
  row.dataset.productId = offer.id; row.innerText = [offer.match, offer.date].join('\n'); row.onclick = () => row.remove()
  $('#results').replaceChildren(row)
}
$('#done').onclick = () => {
  $('[role=dialog]').hidden = true
  if (!offer) return
  const card = $('#card'); card.className = 'ticket-card'
  if (offer.id) card.dataset.productId = offer.id
  card.innerText = [kind === '小程序' ? '看个比赛' : '场馆官方票务', offer.match, offer.date].join('\n')
}
$('#post').onclick = () => window.submits++
</script>
"""


class Job:
    def __init__(self, config):
        self.config, self.states, self.stages = config, [], []
    def product(self):
        return self.config
    def set_state(self, state):
        self.states.append(state)
    def update_product(self, stage, observed):
        self.stages.append((stage, observed))
    def begin_submit(self, *_):
        raise AssertionError("preview attempted a submission")


class TicketBrowserTest(unittest.IsolatedAsyncioTestCase):
    async def test_preview_switch_match_and_picker_offline(self):
        a = ticket("mini_program", "https://v.douyin.com/fixture-a/")
        b = ticket("mini_program", "https://v.douyin.com/fixture-b/", "丙队对丁队", "2026-12-11")
        goods = {**b, "kind": "life_product", "target": "735001"}
        shared_goods = {**goods, "target": "https://v.douyin.com/fixture-ticket/"}
        offers = {x["target"]: {"match": x["match"], "date": x["date"]} for x in (a, b)}
        offers["735001"] = {**offers[b["target"]], "id": "735001"}
        offers[shared_goods["target"]] = offers["735001"]
        with tempfile.TemporaryDirectory() as folder, patch("browser.DouYinVideo.fill_title_and_description", new_callable=AsyncMock):
            video = Path(folder) / "fixture.mp4"
            video.write_bytes(b"mock")
            async with async_playwright() as pw:
                chromium = await pw.chromium.launch(channel="chromium", headless=True)
                try:
                    context = await chromium.new_context(service_workers="block")
                    await context.add_cookies([{"name":"uid_tt","value":"mock","url":"https://creator.douyin.com/"}])
                    async def offline(route):
                        if route.request.resource_type == "document" and route.request.method == "GET":
                            await route.fulfill(content_type="text/html; charset=utf-8", body=PAGE)
                        else:
                            await route.abort()
                    await context.route("**/*", offline)
                    page = await context.new_page()
                    await page.add_init_script("window.submits = 0; window.offers = " + json.dumps(offers))
                    for selection in (a, b, goods, shared_goods, b):
                        with self.subTest(selection=selection):
                            job = Job({**parse_ticket(selection), "preview": 1})
                            await publish(context, page, job, video, "fixture", "")
                            self.assertEqual(job.states[-1], "previewed")
                            stage, observed = job.stages[-1]
                            self.assertEqual(stage, "preview_matched")
                            self.assertIn(selection["match"], observed)
                            self.assertEqual(await page.evaluate("window.submits"), 0)
                finally:
                    await chromium.close()

    def test_wrong_date_same_venue_other_product_or_homepage(self):
        cfg = parse_ticket(ticket("life_product", "735001"))
        card = {"text": "看个比赛\n甲队对乙队\n2026年12月10日", "ids": ["735001"]}
        self.assertTrue(matches_ticket(card, cfg))
        opaque = parse_ticket(ticket("life_product", "https://v.douyin.com/ticket/"))
        self.assertFalse(matches_ticket(card, opaque, "735002"))
        mini = parse_ticket(ticket("mini_program", "https://v.douyin.com/fixture-a/"))
        self.assertTrue(matches_ticket(card, mini))
        self.assertFalse(matches_ticket({**card, "text": card["text"].replace("看个比赛", "仿看个比赛")}, mini))
        for update in ({"ids":["735002"]}, {"text":"看个比赛"}, {"text":"看个比赛\n同一体育馆"},
                       {"text":card["text"].replace("10日","11日")}, {"text":card["text"].replace("乙队","丙队")}):
            self.assertFalse(matches_ticket({**card, **update}, cfg))


class TicketRoutesTest(unittest.TestCase):
    def test_multipart_requests_do_not_drop_or_mix_targets(self):
        with tempfile.TemporaryDirectory() as folder:
            class Store:
                root = Path(folder)
                jobs = {}
                runs = []
                def call(self, op, **body):
                    if op == "platform": return {"platform":"douyin"}
                    if op == "start":
                        existing = body["id"] in self.jobs
                        self.jobs.setdefault(body["id"], body)
                        return dict(id=body["id"], account=body["account"], existing=existing, ticket="fixture", session="{}")
                    if op == "step" and body["action"] in ("title", "inspect"):
                        return self.jobs[body["id"]]
                    if op == "schedule-status":
                        return {"exists": body["id"] in self.jobs}
                    if op == "schedule":
                        self.jobs[body["id"]] = body
                        return {"id": body["id"]}
                    raise AssertionError(op)

            class RunInline:
                def __init__(self, *, target, daemon):
                    self.start = target

            store = Store()
            async def preview(job, **fields):
                store.runs.append((job.product(), fields["video"].read_bytes()))
            app = make_remote_app(store, preview, lambda auth: auth)
            client = app.test_client()
            account = uuid4()
            def post(cfg, route="ticket-videos", job=None, **extra):
                data = dict(ticket=json.dumps(cfg), title="fixture", video=(io.BytesIO(b"mock"), "f.mp4"), intent="preview")
                data.update(extra)
                with patch("mongo_worker.Thread", RunInline):
                    return client.post(f"/accounts/{account}/{route}/{job or uuid4()}", base_url="http://127.0.0.1:3086",
                        headers={"Origin":"http://127.0.0.1:6061","Authorization":"fixture"}, data=data)
            a = ticket("mini_program", "https://v.douyin.com/fixture-a/")
            b = ticket("mini_program", "https://v.douyin.com/fixture-b/", "丙队对丁队", "2026-12-11")
            c = {**b, "kind":"life_product", "target":"12345"}
            for value in (a, b, c, a):
                job = uuid4()
                self.assertEqual(post(value, job=job).status_code, 202)
                self.assertEqual(post(value, job=job).status_code, 200)
                self.assertEqual(store.runs[-1], ({**parse_ticket(value), "preview": 1}, b"mock"))
            for bad in ({**a,"kind":"shopping_cart"}, {**a,"date":"2026-02-30"}, {**a,"target":"123"},
                        {**a,"target":"https://douyin.com.other.site/a"}, {**a,"target":""}):
                self.assertEqual(post(bad).status_code, 400)
            self.assertEqual(post(c, productLink="old target").status_code, 400)
            self.assertEqual(post(c, route="videos").status_code, 400)
            self.assertEqual(post(c, intent="").status_code, 400)
            self.assertEqual(len(store.runs), 4)
            task = uuid4()
            schedule = dict(scheduledAt=str(int(time()) + 3600))
            self.assertEqual(post(a, "scheduled-ticket-videos", task, **schedule).status_code, 400)
            self.assertEqual(post(a, "scheduled-ticket-videos", task, intent="publish", **schedule).status_code, 202)
            self.assertEqual(post(c, "scheduled-ticket-videos", task, intent="publish", **schedule).status_code, 409)
            self.assertEqual(store.jobs[str(task)]["product"], {**parse_ticket(a), "preview": 0})
            self.assertEqual(len(store.runs), 4)


if __name__ == "__main__":
    unittest.main()
