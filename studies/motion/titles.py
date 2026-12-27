"""Typography shared by the video studies. Fonts live in docs/fonts."""

from functools import lru_cache
from io import BytesIO
from pathlib import Path
from PIL import ImageFont
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

ROOT = Path(__file__).resolve().parents[2]
SIZE = (1600, 900)
WHITE = "#f4f2ec"


@lru_cache(maxsize=8)
def sfnt(family, weight):
    font = TTFont(ROOT / "docs" / "fonts" / f"{family}.woff2")
    if "fvar" in font:
        instantiateVariableFont(font, {"wght": weight}, inplace=True)
    font.flavor = None
    buf = BytesIO()
    font.save(buf)
    return buf.getvalue()


@lru_cache(maxsize=32)
def font(family, size, weight):
    return ImageFont.truetype(BytesIO(sfnt(family, weight)), size)


def type_at(d, pos, s, size, fill=WHITE, weight=600, anchor="lm", family=None, maxwidth=None):
    family = family or ("pretendard" if any(ord(k) > 0x2FFF for k in s) else "instrument")
    face = font(family, size, weight)
    x0, y0, x1, y1 = d.textbbox(pos, s, font=face, anchor=anchor)
    if x0 < 0 or x1 > SIZE[0] or y0 < 0 or y1 > SIZE[1] or (maxwidth and x1 - x0 > maxwidth):
        raise ValueError(f"Text outside layout: {s!r} {x0, y0, x1, y1}")
    d.text(pos, s, font=face, fill=fill, anchor=anchor)
