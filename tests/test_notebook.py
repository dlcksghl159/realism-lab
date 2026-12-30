"""Check the offline search and its links to the public collection."""

from collections import Counter
import json
from pathlib import Path
import re
import subprocess
import sys
import tempfile
import unittest
from urllib.parse import urlsplit
import zipfile

ROOT = Path(__file__).resolve().parents[1]
WEB = ROOT / "docs"
sys.path.insert(0, str(ROOT / "tools"))
import package_skill  # noqa: E402

sys.path.insert(0, str(package_skill.SOURCE / "scripts"))
import notes  # noqa: E402


class Notebook(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.rows = notes.read_notes()

    def test_published_copy(self):
        self.assertEqual(self.rows, json.loads((WEB / "notebook.json").read_bytes()))
        subprocess.run(
            [sys.executable, "-S", ROOT / "tools/notebook.py", "--check"],
            check=True,
            stdout=subprocess.PIPE,
        )
        self.assertEqual(set(notes.SCOPES), {n["scope"] for n in self.rows})
        languages = Counter(n["lang"] for n in self.rows)
        self.assertEqual(set(languages), set("ko en fr pt es ja zh ru de".split()))
        self.assertEqual(len({n["topic"] for n in self.rows}), 14)

    def test_destinations(self):
        for row in self.rows:
            with self.subTest(note=row["id"]):
                self.assertRegex(row["id"], r"^[a-z][0-9]+$")
                self.assertRegex(row["guide"], r"^[a-z]+$")
                self.assertIn(f"references/{row['guide']}.md", package_skill.CONTENTS)
                path = urlsplit(row["related"])
                self.assertFalse(path.scheme or path.netloc)
                target = (WEB / path.path).resolve()
                if target.is_dir():
                    target /= "index.html"
                self.assertTrue(target.is_relative_to(WEB))
                self.assertTrue(target.is_file())
                self.assertEqual(target.suffix, ".html")
                if path.fragment:
                    ids = re.findall(r'\bid="([^"]+)"', target.read_text(encoding="utf8"))
                    self.assertIn(path.fragment, ids)
                if row["scope"] in ("clip", "krclip"):
                    self.assertEqual(row["lang"], "ko" if row["scope"] == "krclip" else "en")

    def test_keywords_and_filters(self):
        def matches(query, **kw):
            return [n["id"] for n in notes.find(self.rows, query, **kw)]

        self.assertGreaterEqual(len(self.rows), 1000)
        self.assertEqual(matches("P340"), ["p340"])
        self.assertEqual(matches("도트"), matches("pixel art"))
        self.assertIn("p640", matches("camera snap"))
        self.assertIn("p324", matches("hitstop", topic="feedback"))
        self.assertIn("p348", matches("thumbstick deadzone"))
        self.assertIn("p328", matches("xag 108"))
        self.assertIn("p376", matches("grenzen", lang="de", scope="report"))
        self.assertIn("p395", matches("jevremovic"))
        self.assertEqual(matches("저세상개발자"), matches("jeosesang developer"))
        self.assertEqual(len(matches("저세상개발자", lang="ko")), 47)
        self.assertEqual(matches("저세상개발자", lang="en"), [])
        self.assertEqual(matches("guard-000234zzz"), [])

    def test_unpacked_and_offline(self):
        with tempfile.TemporaryDirectory() as d:
            folder = Path(d)
            package_skill.package(folder)
            with zipfile.ZipFile(folder / "realism-lab.zip") as archive:
                archive.extractall(folder)
            tools = folder / "realism-lab" / "scripts"

            def run(*args):
                return subprocess.run(
                    [sys.executable, "-IS", tools / "notes.py", *args],
                    cwd=folder,
                    stdout=subprocess.PIPE,
                    stderr=subprocess.PIPE,
                    encoding="utf8",
                )

            result = run("--json", "저세상개발자", "--limit", "1")
            self.assertEqual(result.returncode, 0, result.stderr)
            self.assertEqual(json.loads(result.stdout), [self.rows[0]])
            self.assertIn("references/playtest.md", run("p340").stdout)
            self.assertIn("0 of 0 matches", run("xyzq000zz").stdout)
            self.assertNotEqual(run("--limit", "0").returncode, 0)

            shelf = notes.EDITIONS
            lookup = ROOT / "studies" / "lookup"
            prompts = (lookup / "needs.tsv").read_text(encoding="utf8").splitlines()
            title = next(s for s in prompts if s.startswith("n45\t")).split("\t")[1:]
            for code, query in zip(shelf, title, strict=True):
                with self.subTest(edition=code):
                    proc = run("--edition", code, "--json", query)
                    self.assertEqual(proc.returncode, 0, proc.stderr)
                    matching = next(i for i in json.loads(proc.stdout) if i["id"] == "n45")
                    self.assertEqual(matching["edition"], code)
                    self.assertEqual(
                        (matching["title"], matching["test"]), notes.translated(matching, code)
                    )
                    self.assertEqual(matching["href"], next(i["href"] for i in self.rows if i["id"] == "n45"))
            self.assertEqual(json.loads(run("p340", "--json").stdout),
                             [r for r in self.rows if r["id"] == "p340"])
            self.assertNotEqual(run("--edition", "../README").returncode, 0)
            words = "손전등을 꺼도 안개에 빛줄기가 남아요"
            self.assertEqual(json.loads(run("--json", words).stdout), [])
            first = json.loads(run("--partial", "--json", "--limit", "1", words).stdout)
            self.assertEqual(first[0]["id"], "q291")
            self.assertIn("전등", first[0]["fragments"])
            exact = json.loads(run("--partial", "--json", "--lang", "en", "--edition", "ko", "자막").stdout)
            self.assertEqual(exact[0]["id"], "p386")
            self.assertTrue(all(r["lang"] == "en" and "fragments" not in r for r in exact))

    def test_language_and_filters(self):
        import unicodedata
        camera = "카메라 떨림"
        self.assertEqual(notes.choose_edition(unicodedata.normalize("NFD", camera)), "ko")
        self.assertEqual(notes.choose_edition("ﾄﾞｯﾄ絵"), "ja")
        self.assertEqual(notes.choose_edition("滑步"), "zh-Hans")
        self.assertEqual(notes.choose_edition("control"), "en")
        self.assertNotEqual(notes.normalize("か"), notes.normalize("が"))
        self.assertEqual(notes.normalize("câmera"), "camera")
        self.assertEqual(
            [r["id"] for r in notes.find(self.rows, camera, edition="auto")][:2], ["p639", "p640"]
        )
        self.assertEqual(
            notes.find(self.rows, camera, edition="ko"),
            notes.find(self.rows, unicodedata.normalize("NFD", camera), edition="auto"),
        )
        for q in ("", "   ", "p99999", "xqzzzzwq", "g", "ㅁ"):
            self.assertFalse(notes.partial(self.rows, q))
        self.assertFalse(notes.find(self.rows, "안개에 남는 빛", lang="ko", edition="ko"))
        for r, _ in notes.partial(self.rows, "손전등을 꺼도 안개에 빛줄기가 남아요", lang="ko"):
            self.assertEqual(r["lang"], "ko")
            self.assertNotEqual(r["id"], "q291")
        with self.assertRaises(ValueError):
            notes.find(self.rows, "fog", edition="it")
