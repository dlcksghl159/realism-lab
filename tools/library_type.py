"""Build the regional fonts for translated research notes from the local font cache.

Use reading_type.py --fetch once to populate .local/reed/type. Keep the same
pinned upstream license and renamed families as our other reading surfaces.
"""

import argparse
import json
from hashlib import sha256

from reading_type import LANGUAGES, ROOT, cut, source


def glyphs(locale):
    def catalog(folder):
        path = ROOT / "web" / folder / (locale + ".json")
        return json.loads(path.read_text(encoding="utf8"))

    notes = ROOT / "docs/library/text" / (locale + ".tsv")
    guides = [row[0] for row in catalog("prompts/field")["checks"].values()]
    text = json.dumps([catalog("library/words"), guides], ensure_ascii=False)
    text += catalog("reed/words")["name"] + notes.read_text(encoding="utf8")
    return {ord(c) for c in text if ord(c) >= 0x2E80}


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("languages", nargs="*")
    args = p.parse_args()
    license_file = source("Sans", None, False)
    assert sha256(license_file.read_bytes()).hexdigest() == (
        "6a73f9541c2de74158c0e7cf6b0a58ef774f5a780bf191f2d7ec9cc53efe2bf2"
    )
    for locale in args.languages or LANGUAGES:
        if not args.languages and not (ROOT / "web/library/words" / (locale + ".json")).exists():
            continue
        region = LANGUAGES[locale]
        cut(source("Sans", region, False), glyphs(locale), "Notes", region)


if __name__ == "__main__":
    main()
