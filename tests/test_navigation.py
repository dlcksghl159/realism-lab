"""Validate what is reachable from the installed skill, offline and in isolation."""

from pathlib import Path
from posixpath import dirname, join, normpath
import json
import re
import sys
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "tools"))
import package_skill


def prose(text):
    return re.sub(r"(?ms)^```[^\n]*\n.*?^```[ \t]*$", "", text)


def destinations(text):
    return [p for p in re.findall(r"\]\(([^)\s]+)\)", prose(text)) if not p.startswith("https://")]


class Guide(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.files = {
            path.removeprefix("realism-lab/"): data.decode("utf8")
            for path, data in package_skill.files().items()
        }

    def test_every_guide_is_one_link_away(self):
        targets = {path.partition("#")[0] for path in destinations(self.files["SKILL.md"])}
        pages = {k for k in self.files if k.startswith("references/")}
        self.assertTrue(pages)
        self.assertEqual(pages - targets, set())

    def test_every_script_has_a_catalog_link(self):
        scripts = {k for k in self.files if k.startswith("scripts/")}
        links = {normpath(join("references", p)) for p in destinations(self.files["references/tools.md"])}
        self.assertTrue(scripts)
        self.assertEqual(scripts - links, set())

    def test_portable_links_and_sections(self):
        for filename, text in self.files.items():
            if not filename.endswith(".md"):
                continue
            for path in destinations(text):
                target, _, anchor = path.partition("#")
                file = normpath(join(dirname(filename), target)) if target else filename
                with self.subTest(filename=filename, path=path):
                    self.assertIn(file, self.files.keys())
                    if anchor and file == "scripts/rowan.html":
                        # URL states exercised in both built copies by tests/rowan.mjs.
                        self.assertIn(anchor, {"en/small", "en/gray", "zh-Hant/fixed"})
                    elif anchor and file == "scripts/shade.html":
                        # Playable states, parsed by web/shade/desk/model.mjs.
                        self.assertIn(anchor, {
                            "en/scrim", "en/shots/306/wipe/54",
                            "en/paper/306/taper/chord/60/-14/80/24/18/100/move",
                        })
                    elif anchor and file == "scripts/guide.html":
                        # Reader routes use translated keys in the offline data, exercised by guide-search.mjs.
                        data = self.files[file].split('<script id="data" type="application/json">')[1]
                        book = json.loads(data.split("</script>")[0])
                        tag, slash, key = anchor.partition("/")
                        self.assertEqual(slash, "/")
                        self.assertIn(tag, book["editions"])
                        language = book["editions"][tag]
                        if key == "own":
                            # A separate form, exercised by tests/guide-own.mjs.
                            self.assertIn('<dialog id="own"', self.files[file])
                            self.assertNotIn(key, book["map"])
                            self.assertNotIn(key, book["exercises"])
                            for words in book["editions"].values():
                                for label in ("makeCheck", "pair", "solo", "previewLabel"):
                                    self.assertTrue(words[label].strip())
                                for field in ("scene", "works", "protect"):
                                    self.assertTrue(words[field + "Label"].strip())
                                    self.assertTrue(words[field + "Hint"].strip())
                                    self.assertIn(f'<textarea id="{field}"', self.files[file])
                        elif key.startswith("q-"):
                            self.assertIn(key[2:], book["routes"])
                            self.assertIn(key[2:], language["items"])
                        else:
                            table = "exercises" if key in book["exercises"] else "checks"
                            self.assertIn(key, language[table])
                            self.assertIn(key, book["exercises"] if table == "exercises" else book["map"])
                    elif anchor:
                        headings = re.findall(r"^#+ (.+)$", prose(self.files[file]), re.M)
                        anchors = {re.sub("[^0-9a-z -]", "", h.lower()).replace(" ", "-") for h in headings}
                        self.assertIn(anchor, anchors)

    def test_one_predictable_entry(self):
        guide = self.files["SKILL.md"]
        header = guide.split("---\n", 2)[1].splitlines()
        self.assertEqual(header[0], "name: realism-lab")
        self.assertTrue(header[1].startswith("description: "))
        self.assertLessEqual(len(header[1].split(": ", 1)[1]), 1024)
        self.assertIn("$realism-lab", self.files["agents/openai.yaml"])
