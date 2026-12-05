import json
import os
import re
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CATALOG = ROOT / "resources" / "products.json"
UNKNOWN = "这项信息在当前商品资料中还没有确认，我先为你核实。"
PREVIOUS = ("刚才那款", "刚刚那款", "上一款", "上一个", "上款", "前一款")
FILLERS = ("请问一下", "请问", "我想问下", "我想知道", "主播", "这款", "这个", "这件", "这只", "杯子")
TAILS = ("请问", "是多少", "吗", "呢", "呀", "啊", "嘛", "吧")

def normalize(value):
    return re.sub(r"[^\w\u4e00-\u9fff]", "", unicodedata.normalize("NFKC", value).casefold())

def question_key(text):
    text = normalize(text)
    for word in FILLERS:
        text = text.replace(word, "")
    for suffix in TAILS:
        if text.endswith(suffix) and len(text) > len(suffix):
            text = text[:-len(suffix)]
    return text

def validate(rows):
    def string(value, limit):
        return isinstance(value, str) and 0 < len(value.strip()) <= limit
    def strings(value, limit, maximum):
        return isinstance(value, list) and 0 < len(value) <= maximum and all(string(x, limit) for x in value)
    if not isinstance(rows, list) or not 1 <= len(rows) <= 100:
        raise ValueError("请填写 1 至 100 款商品")
    used_ids, used_names = set(), set()
    for p in rows:
        if not isinstance(p, dict) or not re.fullmatch(r"[a-zA-Z0-9_-]{1,64}", str(p.get("id", ""))) or not isinstance(p.get("id"), str):
            raise ValueError("商品 ID 只能包含字母、数字、下划线和连字符")
        if p["id"] in used_ids or not string(p.get("name"), 80):
            raise ValueError("商品 ID 不能重复，名称不能为空")
        used_ids.add(p["id"])
        if not strings(p.get("aliases"), 40, 40) or not strings(p.get("intro"), 200, 100):
            raise ValueError("每款商品都需要简称和分段讲稿，每段最多 200 字")
        for name in {normalize(a) for a in [p["name"], *p["aliases"]]}:
            if not name or name in used_names:
                raise ValueError("商品名称和简称必须能区分不同商品")
            used_names.add(name)
        if not isinstance(p.get("faq"), list) or not 1 <= len(p["faq"]) <= 100:
            raise ValueError("每款商品需要 1 至 100 条问答")
        seen = {}
        for faq in p["faq"]:
            if not isinstance(faq, dict) or not string(faq.get("answer"), 240) or not strings(faq.get("questions"), 120, 50):
                raise ValueError("每条问答都需要问题写法和经确认的答复")
            for question in faq["questions"]:
                key = question_key(question)
                if not key or key in seen and seen[key] != faq["answer"]:
                    raise ValueError("同一商品不能为同一个问题设置不同答案")
                seen[key] = faq["answer"]
    return rows

def save(rows, path=CATALOG):
    validate(rows)
    temp = path.with_suffix(".tmp")
    temp.write_text(json.dumps(rows, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    os.replace(temp, path)

def read(path=CATALOG):
    return validate(json.loads(path.read_text(encoding="utf-8-sig")))

def topic_text(product, question):
    clean = normalize(question)
    for name in sorted([product["name"], *product["aliases"], *PREVIOUS], key=len, reverse=True):
        clean = clean.replace(normalize(name), "")
    return question_key(clean)

def answer_for(rows, active, previous, question):
    clean = normalize(question)
    def mentions(alias):
        name = normalize(alias)
        prefix = r"(?<!\d)" if name[0].isdigit() else ""
        suffix = r"(?!\d)" if name[-1].isdigit() else ""
        return re.search(prefix + re.escape(name) + suffix, clean)
    matches = [p for p in rows if any(mentions(a) for a in [p["name"], *p["aliases"]])]
    if re.search(r"\d+号", clean) and not matches:
        return active, "商品资料中没有这个编号，请确认一下要问的是哪一款。"
    if len(matches) > 1:
        return active, "你想问的是哪一款？请告诉我商品编号，我按那一款的资料回答。"
    refers_back = any(word in clean for word in PREVIOUS)
    if refers_back and not previous and not matches:
        return active, "请告诉我商品编号，我再帮你查这款商品。"
    product = matches[0] if matches else next(p for p in rows if p["id"] == (previous if refers_back else active))
    key = topic_text(product, question)
    if not key or key in ("怎么样", "介绍一下", "介绍", "讲讲", "是什么", "呢"):
        return product["id"], product["intro"][0]
    for faq in product["faq"]:
        if any(key == question_key(q) for q in faq["questions"]):
            return product["id"], faq["answer"]
    return product["id"], UNKNOWN
