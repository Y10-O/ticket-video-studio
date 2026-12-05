"""The project-local AI-Vtuber integration shared by the desk and the bridge."""
import sys
import re
from functools import lru_cache
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
UPSTREAM = ROOT / "AI-Vtuber"
sys.path.insert(0, str(UPSTREAM))

from luna.common.helpers import Common
from luna.infra.models import SendMessage

_text = Common()

@lru_cache(maxsize=128)
def narration_segments(paragraphs):
    segments = []
    for paragraph in paragraphs:
        for sentence in _text.split_sentences(paragraph):
            if len(sentence) <= 14:
                segments.append(sentence)
                continue
            # Chinese copy often uses a comma between the product name and its selling point.
            # Yield there when both sides make a speakable phrase, preserving all text.
            start = 0
            for mark in re.finditer(r"[，,；;]", sentence):
                end = mark.end()
                if end - start >= 6 and len(sentence) - end >= 5:
                    segments.append(sentence[start:end])
                    start = end
            segments.append(sentence[start:])
    return tuple(segments)
