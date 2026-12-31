"""Local CJK subsets for the uncaptioned film and viewing notes. See reading_type.py."""
import argparse
import json
from fontTools.ttLib import TTFont
import reading_type as reed


def faces(build, fetch):
    text = json.loads((reed.ROOT / "web/quiet/words.json").read_text("utf-8"))
    for locale, region in reed.LANGUAGES.items():
        used = "".join(text[locale].values())
        points = {ord(x) for x in used if ord(x) >= 0x2e80}
        if build:
            reed.cut(reed.source("Sans", region, fetch), points, "Satin", region)
        path = reed.OUT / f"reed-{region.lower()}-satin.woff2"
        font = TTFont(path)
        assert set(font.getBestCmap()) == points
        assert font["name"].getDebugName(1) == "Reed Satin " + region
        assert all(font.getGlyphID(key) > 0 for key in font.getBestCmap().values())
        print(locale, len(points), "glyphs")


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--build", action="store_true")
    p.add_argument("--fetch", action="store_true")
    opts = p.parse_args()
    faces(opts.build, opts.fetch)
