"""Exploratory game labels. Compare isolated graphemes against a fully shaped label."""

import argparse
import json
import unicodedata
from collections import Counter

from probe import ROOT, fetch, manifest, save, table


def pieces(word):
    out = []
    for c in word:
        # Only these labels. The browser test checks every boundary with Intl.Segmenter.
        if c == "ำ" or unicodedata.category(c) == "Mn":
            out[-1] += c
        else:
            out.append(c)
    return out


def layout(hb, font, text, lang, kern, rtl):
    if not text:
        return (), 0
    run = hb.Buffer()
    run.add_str(text)
    run.direction = "rtl" if rtl else "ltr"
    run.script = "Arab" if rtl else "Thai"
    run.language = lang
    hb.shape(font, run, {} if kern else {"kern": False})
    pen = 0
    glyphs = []
    for info, pos in zip(run.glyph_infos, run.glyph_positions):
        if not info.codepoint:
            raise ValueError("Missing glyph")
        glyphs.append((info.codepoint, pos.x_offset + pen, pos.y_offset))
        pen += pos.x_advance
    return tuple(glyphs), pen


def evaluate(hb, face, word, lang, kern):
    rtl = lang == "ar"
    draw = lambda text: layout(hb, face, text, lang, kern, rtl)
    glyphs, width = draw(word)
    whole = tuple((k, x - width if rtl else x, y) for k, x, y in glyphs)
    prefix = ""
    drawn = ()
    for s in pieces(word):
        pen = draw(prefix)[1]
        strip, advance = draw(s)
        if rtl:
            pen = -pen - advance
        ink = tuple((k, x + pen, y) for k, x, y in strip)
        drawn = ink + drawn if rtl else drawn + ink
        prefix += s
    if [g[0] for g in drawn] != [g[0] for g in whole]:
        return "glyphs", "-"
    largest = max(max(abs(x - u), abs(y - v)) for (_, x, y), (_, u, v) in zip(drawn, whole))
    return ("position" if largest else "same"), largest


def run(write):
    import uharfbuzz as hb

    if (hb.__version__, hb.version_string()) != ("0.56.4", "15.0.0"):
        raise RuntimeError("Use uharfbuzz 0.56.4 with HarfBuzz 15.0.0")
    extra = json.loads((ROOT / "extra.json").read_text(encoding="utf-8"))
    records = [("language", "face", "word", "breaks", "upem", "effect", "shift", "no_kern", "shift_off")]
    for lang, items in (("th", manifest()), ("ar", extra["fonts"])):
        for item in items:
            font = hb.Font(hb.Face(fetch(item)))
            for w in extra[lang]:
                parts = "|".join(pieces(w))
                records.append((lang, item["name"], w, parts, font.face.upem,
                                *evaluate(hb, font, w, lang, True),
                                *evaluate(hb, font, w, lang, False)))
    print(Counter((r[0], r[5], r[7]) for r in records[1:]))
    save("more.tsv", table(records), write)


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--write", action="store_true")
    run(cli.parse_args().write)
