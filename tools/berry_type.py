"""Build and probe the regional fonts used in Berry Hill. Install fonttools[woff] and Brotli."""
from argparse import ArgumentParser
from hashlib import sha256
import json
from pathlib import Path

from fontTools.ttLib import TTFont

import reading_type as reed

ROOT = Path(__file__).resolve().parents[1]
STUDY = ROOT / "studies/rowan"
SUBSETS = ROOT / "docs/fonts"
WORDS = json.loads((ROOT / "web/rowan/words.json").read_text(encoding="utf8"))


def names(tag):
    src = (ROOT / f"web/reed/words/{tag}.json").read_text(encoding="utf8")
    words = json.loads(src)
    return {k: words[k] for k in ("language", "name")}


def codes(entries):
    return {ord(c) for s in entries for c in s if ord(c) >= 0x2e80}


def cases():
    for tag, region in reed.LANGUAGES.items():
        strings = WORDS[tag] | names(tag)
        yield tag, region, "Sans", "Berry", SUBSETS, set(), strings
        if tag == "zh-Hant":
            yield tag, region, "Sans", "Omit", STUDY, set("保留這始"), {
                k: v for k, v in strings.items() if k not in ("keep", "replace")
            }
        heads = {k: strings[k] for k in ("title", "legend", "prompt", "keep", "replace")}
        yield tag, region, "Serif", "Hill", SUBSETS, set(), heads


def audit(build=False, fetch=False):
    records = []
    for tag, region, family, style, folder, missing, inventory in cases():
        chars = codes(inventory.values())
        if build:
            original = reed.OUT
            try:
                reed.OUT = folder
                path = reed.source(family, region, fetch)
                reed.cut(path, chars, style, region)
            finally:
                reed.OUT = original
        name = f"reed-{region.lower()}-{style.lower()}.woff2"
        path = folder / name
        face = TTFont(path)
        cmap = face.getBestCmap()
        assert chars == set(cmap), name
        assert all(face.getGlyphID(glyph) > 0 for glyph in cmap.values()), name
        if style == "Hill":
            expected = codes(inventory.values())
        else:
            expected = codes((WORDS[tag] | names(tag)).values())
        absent = sorted(expected - set(cmap))
        assert set(map(chr, absent)) == missing
        for key in ("keep", "replace", "title"):
            glyphs = "".join(c for c in WORDS[tag][key] if ord(c) >= 0x2e80 and ord(c) not in cmap)
            records.append([tag, name, key, len(cmap), glyphs or "-", sha256(path.read_bytes()).hexdigest()])
    content = "language\tfile\tkey\tmapped\tabsent\tsha256\n"
    content += "".join("\t".join(map(str, row)) + "\n" for row in records)
    target = STUDY / "letters.tsv"
    if build:
        target.write_bytes(content.encode("utf8"))
    assert target.read_text(encoding="utf8") == content
    print("All nine font files checked. Only the deliberate omission loses four action characters.")


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--build", action="store_true")
    parser.add_argument("--fetch", action="store_true", help="Get missing pinned sources when building")
    args = parser.parse_args()
    if not __debug__:
        raise SystemExit("Run without -O.")
    audit(args.build, args.fetch)
