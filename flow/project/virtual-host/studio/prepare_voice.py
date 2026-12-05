"""Pre-render the current catalog without starting playback or a network service."""
from .catalog import UNKNOWN, read
from .host import idle_opening
from .upstream import narration_segments
from .voice import DesktopVoice


def main():
    voice = DesktopVoice()
    texts = {UNKNOWN, "唔，让我想想。"}
    for product in read():
        texts.update(product["intro"])
        texts.update(idle_opening(product))
        texts.update(narration_segments(tuple(product["intro"])))
        texts.update(faq["answer"] for faq in product["faq"])
    for index, text in enumerate(sorted(texts), start=1):
        voice.prepare(text)
        print(f"{index}/{len(texts)}", flush=True)


if __name__ == "__main__":
    main()
