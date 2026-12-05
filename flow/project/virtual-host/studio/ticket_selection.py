"""Resolve short ticket-shopping follow-ups against the current event's facts."""
import re
from dataclasses import dataclass
from datetime import date
from unicodedata import normalize

from . import catalog


@dataclass(frozen=True)
class Selection:
    tier: str = ""
    count: int = 0
    session: str = ""


COUNT = re.compile(r"(\d+|[一二两三四五六七八九十])(?:个人|人|张票|张|位)")
NUMBERS = dict(zip("一二两三四五六七八九十", (1, 2, 2, 3, 4, 5, 6, 7, 8, 9, 10)))
PERIOD = re.compile(r"晚场|晚上|下午场|下午|上午场|上午|早场")
WEEKDAY = re.compile(r"(?:周|星期|礼拜)([一二三四五六日天])")
CHEAP = re.compile(r"最便宜|最低价|最低")
AREA = re.compile(r"看台|区域|哪个区|哪一区")
DIFFERENCE = re.compile(r"差价|省多少|便宜多少|贵多少|差多少")
# Only consume questions composed of ticket-selection terms. Inventory, seat
# guarantees, children's tickets, other events and chat retain their own routing.
TERMS = re.compile(
    r"(?:请问|那场|那|么|这场|场|我想问|我们|想要|想|要|选|换成|换到|换|改成|如果|的话|的|是|在|和|一起去|一起看|一起|去看|去|"
    r"最便宜|最低价|最低|哪一档|哪档|哪个档|哪一|哪个|哪|档|票价|价格|票|"
    r"看台|区域|一区|区|多少钱|多少元|多少块|多少|钱|一共|总共|合计|总价|"
    r"差价|省|便宜|贵|差|能|开打|开场|开赛|几点|时间|呢|吗|呀|啊|每张|一张)"
)


def session_label(product, day, period):
    labels = product.get("sessionLabels", [])
    matches = []
    for label in labels:
        match = re.fullmatch(r"(周[一二三四五六日])\s+(\d{1,2}):(\d{2})", label)
        if not match or (day and day != match[1]):
            continue
        hour = int(match[2])
        slot = "晚" if hour >= 18 else "下午" if hour >= 12 else "上午"
        if not period or period.startswith(slot) or (slot == "上午" and period == "早场"):
            matches.append(label)
    return matches


def quote(product, question, previous):
    """Return (speech, card cue, selection), or defer to the ordinary ticket FAQ."""
    q = catalog.normalize(question).removeprefix("请问")
    for alias in (product["name"], *product["aliases"]):
        name = catalog.normalize(alias)
        if q.startswith(name):
            q = q[len(name):]
            break
    tiers = product.get("tiers")
    if not tiers:
        return None
    mentioned = [t for t in tiers if catalog.normalize(t["label"]) in q]
    if len(mentioned) > 1:
        return None
    count = COUNT.search(q)
    period = PERIOD.search(q)
    weekday = WEEKDAY.search(q)
    cheapest, area, difference = CHEAP.search(q), AREA.search(q), DIFFERENCE.search(q)
    asks_clock = re.search(r"几点|开场|开赛|开打|时间", q)
    if not any((mentioned, count, period, weekday, cheapest, area, difference, previous.session and asks_clock)):
        return None
    rest = q
    for word in (mentioned[0]["label"] if mentioned else "", count, period, weekday):
        if word:
            rest = rest.replace(catalog.normalize(word) if isinstance(word, str) else word[0], "", 1)
    if TERMS.sub("", rest):
        return None
    if count and re.search(r"[-+~到至点.]\s*\d+\s*(?:个?人|张|位)", normalize("NFKC", question)):
        return "你想按几张完整的票算？", "prices", None
    if cheapest and mentioned:
        return None
    if weekday or period:
        day = "周" + weekday[1].replace("天", "日") if weekday else ""
        slot = period[0] if period else ""
        if product.get("sessionLabels"):
            matches = session_label(product, day, slot)
            if not matches:
                return "模拟票单里没有这个场次。已列出的场次是" + "、".join(product["sessionLabels"]) + "。", "sessions", None
            session = matches[0] if len(matches) == 1 else ""
        elif product.get("stage") == "tickets":
            # Published prices are event-wide, and only recorded dates are valid.
            if weekday and not any(date.fromisoformat(d).weekday() == "一二三四五六日".index(day[-1])
                                   for d in product.get("sessionDates", [])):
                return None
            session = ""
        else:
            return None
    else:
        session = previous.session
    old = next((t for t in tiers if t["label"] == previous.tier), None)
    tier = mentioned[0] if mentioned else old
    if cheapest:
        tier = min(tiers, key=lambda t: t["price"])
    quantity = previous.count
    if count:
        raw = count[1]
        quantity = int(raw) if raw.isdecimal() else NUMBERS[raw]
        if quantity < 1:
            return "你想按几张票算？", "prices", None
    selection = Selection(tier["label"] if tier else "", quantity, session)
    asks_price = bool(cheapest or count or difference or re.search(r"钱|价|多少|合计|一共|总共", q))
    asks_time = bool(weekday or period or asks_clock)
    lines = []
    demo = product.get("stage") == "badminton"
    cue = tier["zone"] if tier else "prices"
    if asks_time:
        if demo:
            labels = [session] if session else product.get("sessionLabels", [])
            lines.append("这场排练的开场时间是" + "、".join(labels) + "。")
        else:
            lines.extend(row["answer"] for row in product["faq"] if row.get("cue") == "sessions")
        cue = "sessions"
    if tier:
        single = tier["price"]
        label = tier["label"]
        if asks_price or mentioned and not area and not asks_time:
            prefix = "按模拟票价，" if demo else "按本站公告票价，"
            if cheapest:
                prefix += "最便宜的是"
            if count and old == tier and not mentioned and not cheapest and not difference:
                lines.append(f"按刚才的{label}算，{quantity}张合计{quantity * single}元。")
            else:
                lines.append(f"{prefix}{label}，每张{single}元。")
                if quantity and (quantity > 1 or count):
                    lines.append(f"{quantity}张合计{quantity * single}元。")
            cue = tier["zone"]
        if difference:
            if old:
                delta = (old["price"] - single) * (quantity or 1)
                comparison = f"省{delta}元" if delta > 0 else f"多{-delta}元" if delta < 0 else "价格一样"
                lines.append(f"和刚才的{old['label']}比，{comparison}。")
            else:
                lines.append("你想和哪一档比？")
        if area:
            lines.append(f"{label}在{tier['area']}。" if tier.get("area") else f"{label}对应哪个看台，票单里没写。")
            cue = tier["zone"]
        if not demo and asks_time and asks_price:
            lines.append("票单没有单列这场的价格。")
    elif asks_price or area:
        options = "、".join(t["label"] for t in tiers)
        lines.append(f"你想看哪一档？这场有{options}。")
    if not lines:
        return None
    return "".join(lines), cue, selection


def attach_card(item, product, choice):
    cue = item["cue"]
    if cue == "sessions":
        if choice and choice.session:
            item["sessionCard"] = choice.session
        elif product.get("sessionLabels"):
            item["sessionCard"] = "　/　".join(product["sessionLabels"])
        else:
            item["sessionCard"] = next((r["answer"] for r in product["faq"] if r.get("cue") == cue), "")
    if not choice or not choice.tier:
        return
    tier = next(t for t in product["tiers"] if t["label"] == choice.tier)
    recap = {"kind":"接回", "product":product["id"], "dynamic":False}
    if cue == "sessions" and choice.session:
        recap.update(text=f"说回刚才的场次，开场时间是{choice.session}。", cue=cue, sessionCard=choice.session)
    else:
        recap.update(text=f"接着说刚才的{choice.tier}，每张{tier['price']}元。", cue=tier["zone"])
    item["recap"] = recap
    if choice.count and cue == tier["zone"]:
        item["quoteTotal"] = f"{choice.count}张合计{choice.count * tier['price']}元"
