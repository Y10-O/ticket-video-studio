"""Exercise the extension's DOM selection and delivery on a synthetic chat page."""
import unittest
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]

class ExtensionTests(unittest.TestCase):
    def test_selected_feed_emits_new_comments_once_and_stops(self):
        with sync_playwright() as driver:
            browser=driver.chromium.launch(channel="chrome")
            page=browser.new_page()
            page.route("http://127.0.0.1:18793/",lambda route:route.fulfill(content_type="text/html;charset=utf-8",body="<div id='chat'><p>甲：第一条</p><p>乙：第二条</p></div>"))
            page.goto("http://127.0.0.1:18793/")
            page.evaluate("""() => { window.forwarded=[]; Object.defineProperty(window.chrome,'runtime',{value:{
              onMessage:{addListener: f=>window.receive=f}, sendMessage:async m=>{window.forwarded.push(m);return '已接收'}
            }}) }""")
            page.add_script_tag(path=str(ROOT/"extension"/"content.js"))
            page.evaluate("receive({action:'pick'}, {}, ()=>{})")
            page.locator("#chat p").first.click()
            page.evaluate("""() => {const a=document.createElement('p');a.textContent='观众：这款多少钱？';chat.append(a)}""")
            page.wait_for_function("forwarded.length===1")
            event=page.evaluate("forwarded[0]")
            self.assertEqual((event["user"],event["text"]),("观众","这款多少钱？"))
            page.evaluate("receive({action:'stop'}, {}, ()=>{})")
            page.evaluate("chat.insertAdjacentHTML('beforeend','<p>观众：停止以后</p>')")
            page.wait_for_timeout(100)
            self.assertEqual(page.evaluate("forwarded.length"),1)
            browser.close()
