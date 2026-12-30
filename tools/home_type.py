"""Subset the CJK fonts for the nine-language homepage.

Reuse the same pinned local sources and license as reading_type.py. Run that
script with --fetch first if the upstream font cache is empty.
"""

import argparse
import json
from hashlib import sha256

from reading_type import LANGUAGES, ROOT, cut, source


def glyphs(locale):
    def catalog(folder):
        path = ROOT / "web" / folder / (locale + ".json")
        return json.loads(path.read_text(encoding="utf8"))

    def codes(words):
        return {ord(c) for c in json.dumps(words, ensure_ascii=False) if ord(c) >= 0x2E80}

    home = catalog("home/words")
    commands = catalog("prompts/words")
    common = catalog("reed/words")
    more = [common[key] for key in ("language", "name", "short")]
    cover = json.loads((ROOT / "web/home/cover.json").read_text(encoding="utf8"))
    body = codes([home, commands, catalog("home/methods"), more, cover[locale]])
    hero = codes([home["hero"][key] for key in ("first", "middle", "em")])
    return body, hero, codes(more)


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("languages", nargs="*")
    args = p.parse_args()
    for family in ("Sans", "Serif"):
        data = source(family, None, False).read_bytes()
        assert sha256(data).hexdigest() == (
            "6a73f9541c2de74158c0e7cf6b0a58ef774f5a780bf191f2d7ec9cc53efe2bf2"
        )
    for locale in args.languages or LANGUAGES:
        region = LANGUAGES[locale]
        body, hero, labels = glyphs(locale)
        cut(source("Sans", region, False), labels, "Labels", region)
        cut(source("Sans", region, False), body, "Home", region)
        cut(source("Serif", region, False), hero, "Mast", region)


if __name__ == "__main__":
    main()
