"""Audit the four hosted fonts against the actual catalogs in trials.py. Use fonttools[woff] and Brotli."""
from argparse import ArgumentParser
from hashlib import sha256

from fontTools.ttLib import TTFont

import reading_type as reed
import trials


def audit(build=False, fetch=False):
    assert trials.REGIONS == reed.LANGUAGES
    for tag, chars in trials.inventory().items():
        region = trials.REGIONS[tag]
        if build:
            reed.cut(reed.source("Sans", region, fetch), chars, "Study", region)
        path = reed.OUT / ("reed-" + region.lower() + "-study.woff2")
        font = TTFont(path)
        table = font.getBestCmap()
        assert set(table) == chars
        assert all(font.getGlyphID(key) > 0 for key in table.values())
        assert font["name"].getDebugName(1) == "Reed Study " + region
        print(tag, len(table), sha256(path.read_bytes()).hexdigest())


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--build", action="store_true")
    parser.add_argument("--fetch", action="store_true")
    args = parser.parse_args()
    if not __debug__:
        raise SystemExit("Run without -O.")
    audit(args.build, args.fetch)
