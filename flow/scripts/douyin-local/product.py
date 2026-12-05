"""Product attachment for a single Creator Center video. Login stays with the local worker."""

import asyncio
import re
from urllib.parse import parse_qs, urlsplit


def parse_product(link, title):
    link, title = link.strip(), title.strip()
    url = urlsplit(link)
    if (url.scheme != "https" or url.username is not None or url.password is not None
            or url.port not in (None, 443) or len(link) > 2048
            or re.search(r"[\s\\\x00-\x1f]", link)
            or not any(url.hostname == domain or (url.hostname or "").endswith("." + domain)
                       for domain in ("jinritemai.com", "douyin.com"))
            or not 1 <= len(title) <= 10):
        raise ValueError("invalid product")
    return {"link": link, "title": title}


def init_products(db):
    db.execute("""CREATE TABLE IF NOT EXISTS job_products (
        job TEXT PRIMARY KEY REFERENCES jobs(id) ON DELETE CASCADE,
        link TEXT NOT NULL, title TEXT NOT NULL, stage TEXT NOT NULL DEFAULT 'pending',
        observed TEXT NOT NULL DEFAULT '', work_url TEXT NOT NULL DEFAULT '',
        preview INTEGER NOT NULL DEFAULT 0)""")


def product_for(db, jid):
    row = db.execute("SELECT link,title,stage,observed,work_url,preview FROM job_products WHERE job=?", (jid,)).fetchone()
    return dict(row) if row else None


def stage(job, value, observed=""):
    job.update_product(value, observed)


def identities(link):
    """Product and promotion IDs have different namespaces. Ignore ambiguous/opaque URLs."""
    query = parse_qs(urlsplit(link).query)
    return {(key, value) for key in ("product_id", "promotion_id") for value in query.get(key, [])
            if re.fullmatch(r"[0-9]{1,30}", value)}


def account_marker(cookies, expected_name=None):
    # A fresh context is created from this local account's storage state. Avoid comparing
    # display names, and do not persist or expose cookie values in receipts.
    for name in ([expected_name] if expected_name else ("uid_tt", "uid_tt_ss", "sessionid")):
        values = {c["value"] for c in cookies if c["name"] == name and c["value"]}
        if len(values) == 1:
            return name, values.pop()
    return None


async def read_card(page, short_title):
    # Same label container used by SAU to choose the shopping cart. Never read the video caption.
    label = page.get_by_text("添加标签", exact=True)
    if await label.count() != 1:
        return None
    area = label.locator("../../..")
    if await area.count() != 1:
        return None
    return await area.evaluate("""(root, title) => {
        if (['BODY','HTML'].includes(root.tagName)) return null
        const visible = el => !!el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden'
        const cards = [...root.querySelectorAll('[data-product-id],[data-promotion-id],a[href],[class*="product-card" i],[class*="productCard"],[class*="goods-card" i],[class*="goodsCard"]')].filter(visible)
        const productNodes = cards.filter(el => el.matches('[data-product-id],[data-promotion-id],[class*="product-card" i],[class*="productCard"],[class*="goods-card" i],[class*="goodsCard"]'))
        if (productNodes.filter(el => !productNodes.some(other => other !== el && other.contains(el))).length > 1) return null
        const hits = cards.filter(el => el.innerText?.split(/\\n/).some(line => line.trim() === title)
            || el.title === title || [...el.querySelectorAll('[title]')].some(n => visible(n) && n.title === title))
        const outer = hits.filter(el => !hits.some(other => other !== el && other.contains(el)))
        if (outer.length === 0 && root.innerText.includes('购物车')) {
            // Unlabelled card layouts need operator review. Require a visible item action
            // in the same product row, not just the operator's typed short title.
            const labels = [...root.querySelectorAll('span,div')].filter(el =>
                visible(el) && !el.childElementCount && el.textContent.trim() === title)
            if (labels.length === 1) {
                let row = labels[0].parentElement
                while (row && row !== root) {
                    const controls = [...row.querySelectorAll('button,[role=button],a,span')].filter(visible)
                    if (controls.some(el => /^(删除|移除|编辑)(商品)?$/.test(el.textContent.trim())))
                        return {text: row.innerText.trim().slice(0,300), ids: [], links: []}
                    row = row.parentElement
                }
            }
        }
        if (outer.length !== 1) return null
        const card = outer[0], nodes = [card,...card.querySelectorAll('[data-product-id],[data-promotion-id],a[href]')].filter(visible)
        return {text: card.innerText.trim().slice(0,300),
            ids: nodes.flatMap(n => [['product_id',n.dataset.productId],['promotion_id',n.dataset.promotionId]]).filter(([,v]) => !!v),
            links: nodes.filter(n => n.tagName === 'A').map(n => n.href)}
    }""", short_title)


def compare_card(link, card):
    if not card:
        return "card_missing"
    expected = identities(link)
    actual = {tuple(pair) for pair in card["ids"]}
    for href in card["links"]:
        try:
            actual.update(identities(parse_product(href, "x")["link"]))
        except ValueError:
            continue
    comparable = {key for key, _ in expected} & {key for key, _ in actual}
    for key in comparable:
        requested_ids = {value for namespace, value in expected if namespace == key}
        observed_ids = {value for namespace, value in actual if namespace == key}
        if len(observed_ids) != 1 or observed_ids != requested_ids:
            return "mismatch"
    return "matched" if comparable else "needs_review"


async def prepare_product(page, job, uploader, product):
    if not await uploader.set_product_link(page, product["link"], product["title"]):
        stage(job, "mount_failed")
        raise ValueError("product not attached")
    card = await read_card(page, product["title"])
    verdict = compare_card(product["link"], card)
    observed = card["text"] if card else ""
    stage(job, verdict, observed)
    if product["preview"] and verdict in ("matched", "needs_review"):
        stage(job, "preview_matched" if verdict == "matched" else "preview_review", observed)
        job.set_state("previewed")
        return None
    if verdict == "needs_review":
        for _ in range(300):
            review = job.product()["stage"]
            if review in ("approved", "rejected"):
                break
            if page.is_closed():
                break
            await asyncio.sleep(1)
        if review != "approved":
            if review != "rejected":
                stage(job, "review_expired", observed)
            raise ValueError("product not confirmed")
    elif verdict != "matched":
        raise ValueError("product could not be verified")
    return card


def register_product_review(app, store):
    from flask import abort, g, request

    @app.post("/jobs/<uuid:jid>/product-review")
    def review_product(jid):
        body = request.get_json()
        action = body.get("action") if isinstance(body, dict) else None
        if action not in ("approve", "reject", "verify_live"):
            abort(400)
        with store.db() as db:
            db.execute("BEGIN IMMEDIATE")
            row = db.execute("""SELECT j.state,p.stage FROM jobs j JOIN accounts a ON a.id=j.account
                JOIN job_products p ON p.job=j.id WHERE j.id=? AND a.owner=?""", (str(jid), g.owner)).fetchone()
            if not row:
                abort(404)
            if action == "verify_live":
                if row["state"] not in ("submitted", "unknown") or row["stage"] != "attached":
                    abort(409)
                url = body.get("workUrl")
                if not isinstance(url, str) or not re.fullmatch(r"https://(?:www\.)?douyin\.com/video/[0-9]{1,30}/?", url):
                    abort(400)
                db.execute("UPDATE job_products SET stage='verified_live',work_url=? WHERE job=?", (url, str(jid)))
                db.execute("UPDATE jobs SET state='submitted' WHERE id=?", (str(jid),))
            else:
                if (row["state"], row["stage"]) != ("uploading", "needs_review"):
                    abort(409)
                db.execute("UPDATE job_products SET stage=? WHERE job=?", (
                    "approved" if action == "approve" else "rejected", str(jid)))
        return "", 204
