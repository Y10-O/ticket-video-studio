"""Locally rehearsed ticket offers with traceable, published facts."""
import re
from datetime import date
from urllib.parse import urlsplit
from unicodedata import normalize

from .catalog import ROOT

CATALOG = ROOT / "resources" / "kange-tickets.json"
UNKNOWN = "这项信息在这站已核实的票务资料里没有写明。"
STOCK = "这场的实时余票还没核实，我手上只有公告票价。"
PURCHASE = "这场的抖音商品入口还没核实，暂时没有可以指给你的直播间编号。"


def work_key(link):
    # Douyin's share sheet can include a title and instructions around a URL.
    urls = re.findall(r"https?://[^\s，。；、<>]+", link)
    if len(urls) != 1:
        return None
    parts = urlsplit(urls[0])
    if parts.scheme not in ("https", "http") or parts.netloc.lower() not in ("www.douyin.com", "douyin.com"):
        return None
    return parts.path.rstrip("/") if re.fullmatch(r"/(?:video|note)/[0-9]+/?", parts.path) else None


def lookup_work(products, link):
    key = work_key(link)
    for p in products:
        if key and any(work_key(work) == key for work in p["source"]["works"]):
            return p["id"]
    raise ValueError("这条链接还没有已核实的票务记录，请使用已收录赛事的抖音作品链接。")


def reply(product, question):
    q = normalize("NFKC", question).lower()
    sport_names = ("足球", "篮球", "羽毛球", "乒乓球", "网球", "排球", "台球")
    named_stop = re.search(r"([\u4e00-\u9fff]{2})站", q)
    if (any(s in q for s in sport_names if s != product["sport"]) or
        (named_stop and named_stop[1] not in (product["station"], "这一", "这场", "比赛"))):
        return "我现在查的是" + product["name"] + "的资料，你问的那场需要另外核对。", "rules"
    if re.search(r"退[票款]|退改|能退|改签|优惠|半价|折扣|免票|连[坐座]|选座|座位|[几哪前后]排|第.{1,3}排|看台|边线|底线|会出场|上场|对阵|几张起|限购|套票", q):
        return UNKNOWN, "rules"
    if re.search(r"库存|余票|剩|有票(?!价|档)|还有.{0,5}票|有(?:没有)?\s*(?:[a-z]档|vip)\s*(?:么|吗|票)|售罄|售完|没票|有货|能买到|能订到|还能买|卖完|还有吗", q):
        return STOCK, "rules"
    if re.search(r"链接|哪[里儿]?买|哪下单|怎么买|怎么订|几号商品|几号车|上架|挂载|购物车|小黄车|团购|预约", q):
        return PURCHASE, "rules"
    facts = {row["cue"]:row["answer"] for row in product["faq"]}
    days = [date.fromisoformat(day) for day in product["sessionDates"]]
    month_day = re.search(r"(\d{1,2})月(\d{1,2})(?:日|号)?", q)
    weekday = re.search(r"(?:星期|周|礼拜)([一二三四五六日天])", q)
    if (month_day and not any((day.month, day.day) == (int(month_day[1]), int(month_day[2])) for day in days)
            or weekday and not any(day.weekday() == "一二三四五六日".index(weekday[1].replace("天","日")) for day in days)):
        return "已公布的赛程里没有你说的这一天。"+facts["sessions"], "sessions"
    price = re.search(r"多少钱|票价|价格|票档|几档|多少元|几块|多少块|最便宜|贵吗|贵不贵|价位|哪几档|多少一张", q)
    for cue, words in (
        ("children", r"儿童|小朋友|小孩|小孩儿|宝宝|岁|带娃"),
        ("venue", r"场馆|地点|地址|在哪里|在哪[里儿]?(?:打|比|办)|体育馆"),
        ("sessions", r"场次|赛程|日期|[几哪][号天点]|几点|什么时候|上午|下午|晚上|周[一二三四五六日末]|礼拜|星期|\d+月\d+日"),
        ("entry", r"实名|证件|身份证|检票|怎么入场|如何入场"),
    ):
        if cue in facts and re.search(words, q) and not (cue == "sessions" and price):
            return facts[cue], cue
    tiers = product["tiers"]
    labels = {t["label"].lower() for t in tiers}
    if any(label not in labels for label in re.findall(r"(?<![a-z])([a-z]档)", q)):
        return UNKNOWN, "rules"
    chosen = [t for t in tiers if re.search(r"(?<![a-z])"+re.escape(t["label"].lower().removesuffix("档"))+r"(?![a-z])", q)]
    if price or chosen:
        listed = chosen or tiers
        speech = "，".join(f'{t["label"]}{t["price"]}元' for t in listed)
        return f'{product["name"].replace(" · ", "")}的公告票价是，{speech}。', listed[0]["zone"] if len(listed) == 1 else "prices"
    if any(word in q for word in ("票", "场馆", "购买", "在哪", "座号", "入场", "赛区", "能选")):
        return UNKNOWN, "rules"
    return None
