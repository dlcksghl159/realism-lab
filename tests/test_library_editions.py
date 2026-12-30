"""Catch missing or outdated translations with the Python-only checks."""

import hashlib
import json
from pathlib import Path
import re
import unittest

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / "docs/library"
WORDS = ROOT / "web/library/words"
ROWS = json.loads((ROOT / "docs/notebook.json").read_bytes())
EDITION = {f.stem for f in WORDS.glob("*.json")}
LOCAL = EDITION - {"en"}
REGION = {"ko": "kr", "ja": "jp", "zh-Hans": "sc", "zh-Hant": "tc"}


class ReadingEditions(unittest.TestCase):
    def test_revision(self):
        original = "\n".join("\t".join([r["id"], r["tag"], r["en"]]) for r in ROWS)
        self.assertEqual(
            hashlib.sha256(original.encode()).hexdigest(),
            "56904e28438ceab99f71f59c9639793706f75664634a14a65f8787abddf7eb73",
            "Review changed English exercises against all editions before updating this digest.",
        )

    def test_destinations(self):
        self.assertIn("en", EDITION)
        self.assertIn("ko", LOCAL)
        self.assertEqual({f.stem for f in (SITE / "text").glob("*.tsv")}, LOCAL)
        self.assertEqual({f.stem for f in SITE.glob("*.html")}, LOCAL | {"index"})
        for tag in EDITION:
            with self.subTest(lang=tag):
                path = "index.html" if tag == "en" else tag + ".html"
                html = (SITE / path).read_text(encoding="utf8")
                self.assertIn(f'<html lang="{tag}">', html)
                self.assertIn(f'value="{tag}" selected', html)
                self.assertEqual(set(re.findall('hreflang="([^"]+)"', html)), EDITION | {"x-default"})
                meta = re.search(r'<script type="application/json" id="words">(.*?)</script>', html)
                actual = json.loads(meta[1])
                for key, values in json.loads((WORDS / (tag + ".json")).read_bytes()).items():
                    self.assertEqual(actual[key], values)
                if tag in REGION:
                    font = f"reed-{REGION[tag]}-notes.woff2"
                    self.assertIn("../fonts/" + font, html)
                    self.assertEqual((SITE.parent / "fonts" / font).read_bytes()[:4], b"wOF2")
                if tag in LOCAL:
                    self.assertIn(f'href="text/{tag}.tsv"', html)
                    self.assertIn('id="original"', html)

    def test_experiment_translations(self):
        for tag in LOCAL:
            with self.subTest(lang=tag):
                raw = (SITE / "text" / (tag + ".tsv")).read_text(encoding="utf8")
                lines = raw.splitlines()
                self.assertEqual(lines.pop(0), "id\ttitle\ttest")
                self.assertEqual(len(lines), len(ROWS))
                titles, tests = set(), set()
                for row, item in zip(ROWS, lines, strict=True):
                    key, title, test = item.split("\t")
                    self.assertEqual(key, row["id"])
                    self.assertNotEqual(test, row["en"], key)
                    for text, collection in ((title, titles), (test, tests)):
                        self.assertTrue(text and text.strip() == text, key)
                        self.assertNotRegex(text, r"^[=+@-]|[\x00-\x1f\ufffd]", key)
                        self.assertNotIn(text, collection, key)
                        collection.add(text)
                    numbers = re.findall(r"\d+(?:[.,]\d+)?", row["tag"] + " " + row["en"])
                    for number in numbers:
                        self.assertIn(number, (title + " " + test).replace(",", "."), key)


if __name__ == "__main__":
    unittest.main()
