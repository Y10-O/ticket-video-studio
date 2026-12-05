"""Exercise the real SAU product dialog and local endpoints using offline Chromium pages."""

import asyncio
import io
import json
import os
import sys
import tempfile
import time
import unittest
from unittest.mock import AsyncMock
from uuid import uuid4

sys.path.insert(0, os.environ["AITO_SAU_ROOT"])
from playwright.async_api import async_playwright

from browser import creator_path, publish
from product import compare_card, parse_product
from server import Store, make_app


LINK = "https://haohuo.jinritemai.com/views/product/item?product_id=123"
TITLE = "保温杯"
UPLOAD_HTML = """<input type=file class=upload-btn-input><input placeholder="填写作品标题">
<div class="zone-container" contenteditable="true"></div><div class="long-card"><div>重新上传</div></div>
<section><div><div><span>添加标签</span></div></div>
<button class="semi-select" onclick="choices.hidden=false">选择</button>
<div id=choices hidden role=listbox><button role=option onclick="fields.hidden=false">购物车</button></div>
<div id=fields hidden><input placeholder="粘贴商品链接"><span class="active"
onclick="editor.hidden=false">添加链接</span></div>
<div class="semi-modal-content" id=editor hidden><input id=short placeholder="请输入商品短标题">
<button class="enabled" onclick="editor.hidden=true;fields.hidden=true;card.hidden=false;card.textContent=short.value">完成编辑</button></div>
<div class="product-card" id=card hidden PRODUCT_ATTR></div></section>
<button onclick="location.href='/creator-micro/content/manage'">发布</button>"""


class ProductPublishTest(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.store = Store(temp.name)
        self.clicks = []
        self.account = str(uuid4())
        with self.store.db() as db:
            db.execute("INSERT INTO accounts(id,owner,alias,session) VALUES (?,?,?,?)",
                       (self.account, "alice", "主号", json.dumps({"cookies": [{"name": "sessionid",
                        "value": "fixture-account", "domain": ".douyin.com", "path": "/"}], "origins": []})))
        self.client = make_app(self.store, self.browser, lambda header: header).test_client()

    def api(self, method, path, owner="alice", **kwargs):
        return self.client.open(path, method=method, base_url="http://127.0.0.1:3086",
                                headers={"Origin": "http://localhost:6061", "Authorization": owner}, **kwargs)

    async def browser(self, job, video, title, description, session):
        async with async_playwright() as pw:
            browser = await pw.chromium.launch(channel="chromium", headless=True)
            try:
                context = await browser.new_context(storage_state=json.loads(session))
                async def route_page(route):
                    path = creator_path(route.request.url)
                    if path == "/creator-micro/content/upload":
                        attr = {"wrong": "data-product-id=99", "missing": "", "review": "", "reject": ""}.get(title, "data-product-id=123")
                        html = UPLOAD_HTML.replace("PRODUCT_ATTR", attr)
                        if title == "invalid":
                            html = html.replace('onclick="editor.hidden=false"', 'onclick="errorBox.hidden=false"')
                            html += '<div id=errorBox hidden>未搜索到对应商品<button>确定</button></div>'
                        if title == "missing":
                            html = html.replace('class="product-card"', 'class="unrelated"')
                        if title == "switched":
                            html = html.replace("card.textContent=short.value", "card.textContent=short.value;"
                                                "document.cookie='sessionid=other; Domain=douyin.com; Path=/; Secure'")
                    elif path == "/creator-micro/content/manage":
                        self.clicks.append(job.id)
                        if title == "lost":
                            await route.abort()
                            return
                        html = "作品管理"
                    else:
                        await route.abort()
                        return
                    await route.fulfill(body=html, content_type="text/html; charset=utf-8")
                await context.route("**/*", route_page)
                page = await context.new_page()
                # Only skip SAU's fixed sleeps; keep real selectors, clicks, handlers and URL waits.
                page.wait_for_timeout = AsyncMock()
                await asyncio.wait_for(publish(context, page, job, video, title, description),
                                       timeout=5 if title == "lost" else 20)
            finally:
                await browser.close()

    def start(self, title, intent="publish", link=LINK, jid=None, endpoint="product-videos"):
        jid = jid or str(uuid4())
        return jid, self.api("POST", f"/accounts/{self.account}/{endpoint}/{jid}", data={
            "title": title, "productTitle": TITLE, "productLink": link, "intent": intent,
            "video": (io.BytesIO(b"fixture"), "video.mp4")})

    def wait(self, jid, state=None, stage=None):
        until = time.monotonic() + 28
        while time.monotonic() < until:
            job = next(j for j in self.api("GET", "/state").json["jobs"] if j["id"] == jid)
            if (not state or job["state"] == state) and (not stage or job["product_stage"] == stage):
                return job
            time.sleep(0.1)
        self.fail(f"Expected {state}/{stage}; found {job}")

    def test_preview_and_one_click_publish(self):
        jid, result = self.start("preview", "preview")
        self.assertEqual(result.status_code, 202)
        self.wait(jid, "previewed", "preview_matched")
        self.assertEqual(self.clicks, [])
        jid, result = self.start("match")
        self.assertEqual(result.status_code, 202)
        self.assertEqual(self.start("match", jid=jid)[1].status_code, 200)
        self.assertEqual(self.start("match", link=LINK+"4", jid=jid)[1].status_code, 409)
        self.wait(jid, "submitted", "attached")
        path = f"/jobs/{jid}/product-review"
        review = {"action": "verify_live", "workUrl": "https://www.douyin.com/video/456"}
        self.assertEqual(self.api("POST", path, owner="bob", json=review).status_code, 404)
        self.assertEqual(self.api("POST", path, json=review).status_code, 204)
        self.wait(jid, "submitted", "verified_live")
        self.assertEqual(self.clicks, [jid])

    def test_mismatch_invalid_and_ordinary_route(self):
        self.assertEqual(self.start("invalid", endpoint="videos")[1].status_code, 400)
        self.assertEqual(self.start("invalid", link="https://example.com/")[1].status_code, 400)
        for title, stage in [("wrong", "mismatch"), ("invalid", "mount_failed"),
                             ("missing", "card_missing"), ("switched", "account_changed")]:
            jid, result = self.start(title)
            self.assertEqual(result.status_code, 202)
            self.wait(jid, "failed", stage)
        self.assertEqual(self.clicks, [])

    def test_manual_decisions_and_lost_receipt(self):
        for title, action, expected in [("reject", "reject", "failed"), ("review", "approve", "submitted")]:
            jid, _ = self.start(title)
            self.wait(jid, "uploading", "needs_review")
            path = f"/jobs/{jid}/product-review"
            self.assertEqual(self.api("POST", path, owner="bob", json={"action": action}).status_code, 404)
            self.assertEqual(self.api("POST", path, json={"action": action}).status_code, 204)
            self.wait(jid, expected)
        lost, _ = self.start("lost")
        self.wait(lost, "unknown", "attached")
        self.assertEqual(self.start("lost", jid=lost)[1].status_code, 200)
        self.assertEqual(self.clicks, [jid, lost])

    def test_identity_namespaces_and_format(self):
        for url in ("https://douyin.com.example.org/", "https://name@douyin.com/", "http://douyin.com/"):
            with self.assertRaises(ValueError):
                parse_product(url, TITLE)
        short_link = "https://v.douyin.com/abcd/"
        promotion = {"ids": [["promotion_id", "123"]], "links": []}
        self.assertEqual(compare_card(LINK, promotion), "needs_review")
        self.assertEqual(compare_card(short_link, promotion), "needs_review")
        self.assertEqual(compare_card(LINK, None), "card_missing")
        with self.assertRaises(ValueError):
            parse_product(LINK, "1" * 11)


if __name__ == "__main__":
    unittest.main()
