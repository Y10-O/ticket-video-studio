"""Local badminton rehearsal. Match facts and the camera cue travel with each utterance."""
import re
from unicodedata import normalize

from .catalog import ROOT, question_key

CATALOG = ROOT / "resources" / "badminton.json"
UNCONFIRMED = "这场是排练示例，这项票务信息还没有录入，晓伊手上没有可以确认的答案。"
MISSING = re.compile(r"退|改签|换票|实名|证件|身份证|儿童|小孩|小朋友|半价|学生|库存|余票|剩几|还剩|还有票|有票吗|售[完罄]|折扣|优惠|打折|团购|免票|免费|赠|售票|开票|入[场馆]|进[场馆]|核销|兑[换票]|购票|怎么买|下单|出票|电子票|纸票|地点|地址|城市|场馆|在哪[里儿]?(?:打|比|办|举办)|哪天|几号|日期|几点|时间|开赛|赛程|场次|对阵|阵容|参赛|名单|上场|出场|停车|无障碍|遮挡")
SEATS = re.compile(r"连[坐座]|挨[着在]|坐.{0,3}一起|一起坐|相邻|座位号|座号|排号|(?:选|挑|指定).{0,3}(?:排|座|位置)|第.{1,4}[排座]|[前后]排|具体.{0,2}[座位]|[几哪]排")
PRICE = re.compile(r"钱|价格|票价|票档|价位|预算|便宜|贵|多少元|多少块|多少钱|几块|几元|哪几档|有哪些档|最低|最划算")
SIDE = re.compile(r"边线|侧[面边]|脚步|步法|前后跑|跑动|补位|扑球|a\s*[档区]")
END = re.compile(r"底线|端线|落点|球路|直线|斜线|b\s*[档区]")
GENERAL = re.compile(r"看台|门票|看球|观赛|第一次|新手|区域|两档|哪[档区]|[坐选].{0,3}(哪|好)|区别|推荐|怎么选")
FANTASY = re.compile(r"小猫|猫咪|猫猫|猫教练|小狗|仓鼠|熊猫|奶茶|外星|月亮|成精|会说话|讲笑话")


def active(product):
    return product.get("stage") == "badminton"


def answer(product, question):
    """Return (speech, cue) for ticket questions, or None for the usual chat writer."""
    q = normalize("NFKC", question).lower()
    for row in product["faq"]:
        if row["cue"] == "sessions" and any(question_key(q) == question_key(alias) for alias in row["questions"]):
            return row["answer"], row["cue"]
    if MISSING.search(q) or re.search(r"(?:哪位|哪个|哪些|都有啥|有没有|有谁).{0,3}(?:选手|球星|球员)|谁.{0,3}(?:参加|打这场)|(?:票|[ab]档).{0,3}还有吗|在哪里买|在哪买|能转[赠让]|什么时候", q):
        return UNCONFIRMED, "rules"
    if SEATS.search(q):
        cue = "seating"
    else:
        if FANTASY.search(q) and not PRICE.search(q):
            return None
        side, end = bool(SIDE.search(q)), bool(END.search(q))
        zone = "side" if side and not end else "end" if end and not side else None
        comparing = ("区别" in q or "怎么选" in q) and not zone
        if not comparing and (PRICE.search(q) or re.fullmatch(r"(?:那|那么)?[ab]档(?:呢|吗|呀|啊)?[？?。!！]?", q)):
            tiers = [t for t in product["tiers"] if zone is None or t["zone"] == zone]
            prices = "，".join(f'{t["label"]}{t["area"]}{t["price"]}元' for t in tiers)
            return f"排练示例票价是，{prices}。", zone or "prices"
        cue = zone or ("overview" if GENERAL.search(q) or side or end else None)
    for row in product["faq"]:
        if row["cue"] == cue:
            return row["answer"], cue
    return None


def narration_cue(text):
    if "边线" in text and "底线" not in text:
        return "side"
    if "底线" in text and "边线" not in text:
        return "end"
    return "overview"
