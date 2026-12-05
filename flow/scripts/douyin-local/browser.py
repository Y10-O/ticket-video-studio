"""Creator Center operations. Each job owns a fresh browser context."""

import asyncio
import json
from urllib.parse import urlsplit

from playwright.async_api import async_playwright
from uploader.douyin_uploader.main import DouYinVideo, _is_douyin_login_completed
from product import account_marker, prepare_product, product_for, read_card, stage
from publish_history import reconcile
from tickets import prepare_ticket, read_ticket_card


HOME = "https://creator.douyin.com/"
UPLOAD = HOME + "creator-micro/content/upload"


def creator_path(url):
    parsed = urlsplit(url)
    return parsed.path if parsed.scheme == "https" and parsed.hostname == "creator.douyin.com" else ""


async def login(context, page, job):
    await page.goto(HOME, wait_until="domcontentloaded")
    job.set_state("scan")
    while not (creator_path(page.url).startswith("/creator-micro/") and await _is_douyin_login_completed(page)):
        if page.is_closed():
            raise RuntimeError("closed")
        await asyncio.sleep(1)

    job.set_state("identifying")
    state = await context.storage_state()
    if not any(c["name"] == "sessionid" and c["value"] and
               (c["domain"].lstrip(".") == "douyin.com" or c["domain"].endswith(".douyin.com"))
               for c in state["cookies"]):
        raise RuntimeError("session unavailable")
    # These are the Creator Center's own signed-in profile responses. Read JSON in
    # Python so numeric account IDs keep their precision.
    try:
        raw = await page.evaluate("""async () => {
            if (location.origin !== 'https://creator.douyin.com') throw Error();
            return Promise.all(['/aweme/v1/creator/pc/user/info/', '/aweme/v1/creator/user/info/']
                .map(async path => {
                    const res = await fetch(path, {redirect: 'error', cache: 'no-store',
                        signal: AbortSignal.timeout(12000)});
                    if (!res.ok) throw Error();
                    return res.text();
                }));
        }""")
        fast, profile = map(json.loads, raw)
        uid = str(fast.get("uid", ""))
        nickname = (profile.get("user_profile") or {}).get("nick_name")
        if (fast.get("status_code") != 0 or profile.get("status_code") != 0 or not uid.isdecimal()
                or not isinstance(nickname, str) or not nickname.strip()):
            raise ValueError("Incomplete creator profile")
    except Exception:
        job.set_state("profile_failed")
        return
    job.bind_douyin(state, uid, nickname.strip())


async def publish(context, page, job, video, title, description):
    job.set_state("uploading")
    product = job.product()
    if product:
        identity = account_marker(await context.cookies(HOME))
    await page.goto(UPLOAD, wait_until="domcontentloaded")
    upload = page.locator('input.upload-btn-input, input[type=file][accept*="video"], '
                          'div[class^="container"] input[type=file][accept]').first
    for _ in range(90):
        if await upload.count():
            break
        if creator_path(page.url) == "/" or await page.get_by_text("扫码登录", exact=True).first.is_visible():
            job.expire()
            return
        await asyncio.sleep(1)
    await upload.set_input_files(str(video), timeout=5000)
    uploader = DouYinVideo(title, str(video), [], 0, None, desc=description)
    await uploader.fill_title_and_description(page, title, description)
    await page.locator('[class^="long-card"] div:has-text("重新上传")').first.wait_for(timeout=600000)
    if product:
        if not identity or identity != account_marker(await context.cookies(HOME), identity[0]):
            stage(job, "account_changed")
            raise ValueError("account not verified")
        if product.get("kind"):
            card = await prepare_ticket(page, job, product)
        else:
            card = await prepare_product(page, job, uploader, product)
        if product["preview"]:
            return
    submit = page.get_by_role("button", name="发布", exact=True)
    await submit.click(trial=True, timeout=120000)
    if product:
        if identity != account_marker(await context.cookies(HOME), identity[0]):
            stage(job, "account_changed")
            raise ValueError("account changed before submit")
        current = await read_ticket_card(page, product) if product.get("kind") else await read_card(page, product["title"])
        if current != card:
            stage(job, "card_changed")
            raise ValueError("product card changed before submit")
    # Persist before the one real click. A lost acknowledgement must never trigger another click.
    job.begin_submit(card["text"] if product else None)
    await submit.click(timeout=15000)
    await page.wait_for_url(lambda url: creator_path(url).rstrip("/") == "/creator-micro/content/manage",
                            timeout=180000)
    try:
        updated = await context.storage_state()
    except Exception:
        updated = None
    job.submitted(updated)
    await reconcile(job.store, job.id, page=page, ticket=getattr(job, "ticket", None))


async def run_browser(job, session=None, video=None, title="", description=""):
    async with async_playwright() as playwright:
        browser = await playwright.chromium.launch(headless=False, channel="chromium")
        try:
            context = await browser.new_context(storage_state=json.loads(session) if session else None)
            page = await context.new_page()
            if video is None:
                await asyncio.wait_for(login(context, page, job), timeout=300)
            else:
                await asyncio.wait_for(publish(context, page, job, video, title, description), timeout=1200)
        finally:
            await browser.close()
