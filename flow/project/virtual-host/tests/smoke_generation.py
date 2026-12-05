"""Run the installed Chinese models through the normal show queue without audio playback."""
import json
import time

from studio import catalog
from studio.host import LocalWriter, MODEL
from studio.session import Show
from studio.voice import DesktopVoice


class MutedOutput:
    def prepare(self, text):
        return text, 0.1, []

    def play(self, path):
        pass

    def stop(self):
        pass


def run():
    products = catalog.read(catalog.ROOT / "resources" / "products.example.json")
    assert MODEL.is_file(), str(MODEL)
    report = {"model": MODEL.name, "弹幕": []}
    writer = LocalWriter()
    show = Show(products, MutedOutput(), writer=writer)
    try:
        show.control("start", "operator")
        questions = [
            ("如果月亮开咖啡店，会卖什么？", "闲聊"),
            ("这个多少钱？", "答疑"),
            ("新疆明天能到吗？", "待核实"),
            ("加微信领返现", "跳过"),
        ]
        for question, expected in questions:
            start = time.monotonic()
            result = show.comment(question, "阿夏")
            seconds = round(time.monotonic() - start, 2)
            if result == "已跳过":
                kind, text = "跳过", ""
            else:
                draft = show.snapshot()["drafts"][-1]
                kind, text = draft["kind"], draft["text"]
            row = {"问题": question, "处理": kind, "答复": text, "秒": seconds}
            print(json.dumps(row, ensure_ascii=False), flush=True)
            assert kind == expected, row
            report["弹幕"].append(row)
        assert "五十九元" in report["弹幕"][1]["答复"]
        assert report["弹幕"][2]["答复"] == catalog.UNKNOWN
        voice = DesktopVoice()
        path, duration, envelope = voice.prepare_dynamic(report["弹幕"][0]["答复"])
        assert duration > 0.5 and max(envelope) > 0
        report["静音合成"] = {"路径": str(path.relative_to(catalog.ROOT)), "语音秒数": round(duration, 2)}

        show.control("start", "rehearsal")
        question = "能给一只爱摸鱼的猫起个外号吗？"
        assert show.comment(question, "小猫") == "已接收"
        with show.cond:
            ready = show.cond.wait_for(
                lambda: show.round >= 2 and show.history.get(("测试", "小猫")), timeout=100)
            assert ready, show.snapshot()
            assert show.script_source == "AI 编排", show.snapshot()
            assert set(row["answer"] for row in products[0]["faq"][:2]).issubset(show.lines)
            report["自动播出的回复"] = show.history[("测试", "小猫")][-1][1][1]
            report["第二轮讲稿"] = list(show.lines)
            report["第二轮来源"] = show.script_source
            show.control("stop", "rehearsal")
        assert not writer.last_error
    finally:
        show.close()
    destination = catalog.ROOT / "runtime" / "logs" / "dynamic-smoke.json"
    destination.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(report, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    run()
