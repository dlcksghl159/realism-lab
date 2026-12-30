"""Small local subsets for the two editions of Twin Lights. Install fonttools[woff] and Brotli."""

from argparse import ArgumentParser
from hashlib import sha256
import json

from fontTools.ttLib import TTFont

import reading_type as reed


def audit(build=False, fetch=False):
    root = reed.ROOT / "web"
    data = json.loads((root / "twins/words.json").read_text("utf-8"))
    for tag, region in reed.LANGUAGES.items():
        locale = json.loads((root / "reed/words" / (tag + ".json")).read_text("utf-8"))
        body = "".join(data[tag].values()) + locale["name"] + locale["language"]
        for style, face, words in (
            ("Coast", "Sans", body), ("Beacon", "Serif", data[tag]["title"]),
        ):
            points = {ord(c) for c in words if ord(c) >= 0x2E80}
            if build:
                reed.cut(reed.source(face, region, fetch), points, style, region)
            path = reed.OUT / f"reed-{region.lower()}-{style.lower()}.woff2"
            font = TTFont(path)
            table = font.getBestCmap()
            assert set(table) == points
            assert all(font.getGlyphID(key) > 0 for key in table.values())
            assert font["name"].getDebugName(1) == f"Reed {style} {region}"
            print(tag, face, len(table), sha256(path.read_bytes()).hexdigest())


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--build", action="store_true")
    parser.add_argument("--fetch", action="store_true")
    args = parser.parse_args()
    if not __debug__:
        raise SystemExit("Run without -O.")
    audit(args.build, args.fetch)
