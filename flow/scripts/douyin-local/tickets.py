"""Select the ticket on the signed-in Creator Center page and verify the attached card."""
import asyncio
import re
from datetime import date
from urllib.parse import parse_qs, urlsplit

from playwright.async_api import TimeoutError as PlaywrightTimeout


def parse_ticket(data):
    if not isinstance(data, dict) or set(data) != {"kind", "target", "match", "date"}:
        raise ValueError("invalid ticket fields")
    if not all(isinstance(value, str) for value in data.values()):
        raise ValueError("invalid ticket")
    kind, target, match = data["kind"], data["target"].strip(), data["match"].strip()
    day = date.fromisoformat(data["date"]).isoformat()
    if kind not in ("mini_program", "life_product") or not 1 <= len(match) <= 100 or day != data["date"]:
        raise ValueError("invalid ticket")
    if not (kind == "life_product" and re.fullmatch(r"[0-9]{1,30}", target)):
        url = urlsplit(target)
        if (url.scheme != "https" or not re.fullmatch(r"(?:[a-z0-9-]+\.)*(?:douyin|iesdouyin)\.com", url.hostname or "")
                or url.username is not None or url.password is not None or url.port not in (443, None)
                or len(target) > 2048 or re.search(r"[\s\\\x00-\x1f]", target)):
            raise ValueError("invalid ticket target")
    return {"kind": kind, "link": target, "title": match, "date": day}


def product_id(target):
    if re.fullmatch(r"[0-9]{1,30}", target):
        return target
    query = parse_qs(urlsplit(target).query)
    ids = {v for key in ("product_id", "goods_id") for v in query.get(key, []) if re.fullmatch(r"[0-9]{1,30}", v)}
    return ids.pop() if len(ids) == 1 else None


def matches_ticket(card, ticket, selected_id=None):
    if not card:
        return False
    lines = [re.sub(r"\s+", "", line).casefold() for line in card["text"].splitlines()]
    if ticket["kind"] == "mini_program" and not any(re.fullmatch(r"(?:小程序[：:]?)?看个比赛", line) for line in lines):
        return False
    day = date.fromisoformat(ticket["date"])
    dates = re.compile(r"(?<!\d)(\d{4})[-./年](\d{1,2})[-./月](\d{1,2})日?(?!\d)")
    found = {(int(y), int(m), int(d)) for line in lines for y, m, d in dates.findall(line)}
    if found != {(day.year, day.month, day.day)}:
        return False
    match = re.sub(r"\s+", "", ticket["title"]).casefold()
    if not any(match == dates.sub("", line).strip("·|｜,，-") for line in lines):
        return False
    if ticket["kind"] == "life_product":
        expected = selected_id or product_id(ticket["link"])
        if expected and set(card["ids"]) != {expected}:
            return False
    return True


# Read the same ticket identifiers in the account's picker and in its attached card.
CARD_DATA = """row => {
    const ids = new Set()
    for (const el of [row, ...row.querySelectorAll('[data-product-id],[data-goods-id],a[href]')]) {
        for (const id of [el.dataset.productId, el.dataset.goodsId]) if (id) ids.add(id)
        if (el.tagName === 'A') for (const key of ['product_id','goods_id']) {
            const id = new URL(el.href, document.baseURI).searchParams.get(key)
            if (id) ids.add(id)
        }
    }
    return {text: row.innerText.trim().slice(0, 600), ids: [...ids].sort()}
}"""


def label_area(page):
    return page.get_by_text("添加标签", exact=True).locator("../../..")


async def read_ticket_card(page, ticket):
    area = label_area(page)
    if await area.count() != 1:
        return None
    return await area.evaluate(r"""(root, marker) => {
        if (['HTML','BODY'].includes(root.tagName)) return null
        const visible = el => el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden'
        const identifiesTarget = el => el.innerText.replace(/\s+/g, '').toLowerCase().includes(marker)
        const cards = [...root.querySelectorAll('[data-product-id],[data-goods-id],[data-app-id],[class*="card" i],a[href]')]
          .filter(el => visible(el) && !el.closest('[role=dialog],[role=listbox],.semi-modal-content'))
        for (const control of root.querySelectorAll('button,[role=button],span')) {
          if (!visible(control) || control.childElementCount || !/^(删除|移除)(商品|小程序|团购)?$/.test(control.textContent.trim())) continue
          let row = control.parentElement
          while (row && row !== root && !identifiesTarget(row)) row = row.parentElement
          if (row && row !== root) cards.push(row)
        }
        const rows = [...new Set(cards)].filter(el => identifiesTarget(el) && !el.querySelector('input,textarea,[role=combobox]'))
        const outer = rows.filter(el => !rows.some(other => other !== el && other.contains(el)))
        if (outer.length !== 1) return null
        return (""" + CARD_DATA + """)(outer[0])
    }""", "看个比赛" if ticket["kind"] == "mini_program" else re.sub(r"\s+", "", ticket["title"]).lower())


async def select_ticket(page, ticket):
    area = label_area(page)
    if await area.count() != 1:
        return False
    trigger = area.locator('[role=combobox]:visible,.semi-select:visible')
    await trigger.first.click(timeout=5000)
    mini = ticket["kind"] == "mini_program"
    labels = re.compile(r"^小程序$" if mini else r"^(团购|团购带货|团购商品|生活服务商品|添加团购)$")
    option = page.get_by_role("option", name=labels)
    await option.click(timeout=5000)
    editor = page.locator('[role=dialog]:visible,.semi-modal-content:visible')
    placeholder = re.compile(r"(链接|地址)" if mini else r"(搜索|链接|商品ID|商品名称)", re.I)
    box = area.get_by_placeholder(placeholder).or_(editor.get_by_placeholder(placeholder)).filter(visible=True)
    await box.wait_for(state="visible", timeout=5000)
    dialog = box.locator("xpath=ancestor::*[@role='dialog' or contains(@class,'semi-modal-content')][1]")
    panel = dialog if await dialog.count() else area
    await box.fill(ticket["link"] if mini else product_id(ticket["link"]) or ticket["link"], timeout=5000)
    lookup = panel.get_by_role("button", name=re.compile(r"^(解析|搜索|添加链接|查询)$"))
    if await lookup.count():
        await lookup.click(timeout=5000)
    elif not mini:
        await box.press("Enter")
    selected = True
    if not mini:
        # Select an unambiguous offer from this account's picker, never a generic cart or POI.
        results = panel.locator('[role=option]:visible,[data-product-id]:visible,[data-goods-id]:visible,[class*="goods-item" i]:visible,[class*="product-item" i]:visible')
        await results.first.wait_for(timeout=5000)
        expected = product_id(ticket["link"])
        hits = []
        for row in await results.all():
            candidate = await row.evaluate(CARD_DATA)
            ids = candidate["ids"]
            if len(ids) != 1 or not re.fullmatch(r"[0-9]{1,30}", ids[0]):
                continue
            eligible = ids[0] == expected if expected else matches_ticket(candidate, ticket)
            if eligible:
                hits.append((row, ids[0]))
        if len(hits) != 1:
            return False
        row, selected = hits[0]
        choose = row.get_by_role("button", name=re.compile(r"^(选择|添加)$"))
        await (choose if await choose.count() == 1 else row).click(timeout=5000)
    confirm = panel.get_by_role("button", name=re.compile(r"^(确定|确认|完成|添加)$"))
    if await confirm.count() == 1 and await confirm.is_visible():
        await confirm.click(timeout=5000)
    return selected


async def prepare_ticket(page, job, ticket):
    try:
        selected = await select_ticket(page, ticket)
    except PlaywrightTimeout:
        selected = False
    if not selected:
        job.update_product("ticket_unavailable", "")
        raise ValueError("ticket picker unavailable")
    selected_id = selected if ticket["kind"] == "life_product" else None
    card = None
    for _ in range(20):
        card = await read_ticket_card(page, ticket)
        if matches_ticket(card, ticket, selected_id):
            break
        await asyncio.sleep(.25)
    matched = matches_ticket(card, ticket, selected_id)
    observed = card["text"] if card else ""
    if ticket["preview"]:
        job.update_product("preview_matched" if matched else "ticket_unverified", observed)
        job.set_state("previewed")
    elif matched:
        job.update_product("matched", observed)
    else:
        job.update_product("ticket_unverified", observed)
        raise ValueError("unverified ticket card")
    return card
