"""Check the public artifact boundaries without downloading a model or contacting a server."""

import csv
from collections import Counter
import hashlib
import json
from pathlib import Path
import re
from statistics import fmean
import sys
import tempfile
import unittest
from urllib.parse import parse_qs, urlsplit
import zipfile

ROOT = Path(__file__).resolve().parents[1]
DOCS = ROOT / "docs"
sys.path.insert(0, str(ROOT / "tools"))
import package_skill


def read(path):
    return json.loads(path.read_bytes())


class Release(unittest.TestCase):
    def test_build_and_test_commands_have_unique_names(self):
        # A repeated npm script key silently hides the first test suite.
        def unique(items):
            names = Counter(name for name, _ in items)
            self.assertEqual([name for name, count in names.items() if count > 1], [])
            return dict(items)

        package = json.loads((ROOT / "package.json").read_bytes(), object_pairs_hook=unique)
        self.assertTrue(package["scripts"])

    def test_skill_contents_and_repeatable_archive(self):
        root = package_skill.SOURCE
        names = {
            path.relative_to(root).as_posix()
            for path in root.rglob("*")
            if path.is_file() and "__pycache__" not in path.parts
        }
        self.assertEqual(names, set(package_skill.CONTENTS))
        self.assertEqual([p for p in (ROOT / "skills").rglob("SKILL.md")], [root / "SKILL.md"])
        with tempfile.TemporaryDirectory() as folder:
            a, b = Path(folder) / "first", Path(folder) / "second"
            self.assertEqual(package_skill.package(a), package_skill.package(b))
            with zipfile.ZipFile(a / "realism-lab.zip") as z:
                self.assertEqual(set(z.namelist()), {"realism-lab/" + k for k in names})
                self.assertEqual(
                    z.read("realism-lab/SKILL.md").splitlines()[1], b"name: realism-lab"
                )

    def test_links_resolve(self):
        targets = set()
        for path in [
            *ROOT.glob("*.md"),
            *(ROOT / "skills").rglob("*.md"),
            *(ROOT / "studies").rglob("*.md"),
        ]:
            # Bracketed function notation in fenced equations, e.g. F[n](p), is not a link.
            prose = re.sub(r"(?ms)^```[^\n]*\n.*?^```[ \t]*$", "", path.read_text(encoding="utf8"))
            for link in re.findall(r"\]\(([^)\s]+)\)", prose):
                if link.startswith("https://github.com/dlcksghl159/realism-lab/"):
                    m = re.search(r"/(?:blob|tree)/main/([^#?]+)", link)
                    if m:
                        targets.add(ROOT / m[1])
                    continue
                url = urlsplit(link)
                if not url.scheme and url.path:
                    targets.add((path.parent / url.path).resolve())
                if url.netloc == "dlcksghl159.github.io":
                    targets.add(DOCS / url.path.removeprefix("/realism-lab/"))
        self.assertGreater(len(targets), 30)
        for file in sorted(targets):
            self.assertTrue(file.resolve().is_relative_to(ROOT) and file.exists(), file)

    def test_assets_match_input_lock(self):
        lock = read(ROOT / "studies" / "assets.lock.json")
        self.assertEqual(set(lock["filter"]), set(read(ROOT / "studies/filter/cohort.json")))
        for group in lock.values():
            for info in group.values():
                self.assertEqual(info["license"], "CC0-1.0")
                self.assertTrue(info["artists"])
                self.assertTrue(info["source"].startswith("https://polyhaven.com/a/"))
                for f in info["files"]:
                    self.assertTrue(f["url"].startswith("https://dl.polyhaven.org/file/ph-assets/"))
                    self.assertRegex(f["sha256"], r"^[a-f0-9]{64}$")
        expected = {"THREE-LICENSE.txt", "occlusion.png", "viewer.min.js"}
        for name, info in lock["viewer"].items():
            names = {f["path"] for f in info["files"]}
            for item in info["files"]:
                dest = DOCS / "live" / name / item["path"]
                expected.add(dest.relative_to(DOCS / "live").as_posix())
                self.assertEqual(dest.stat().st_size, item["bytes"])
                self.assertEqual(hashlib.sha256(dest.read_bytes()).hexdigest(), item["sha256"])
                if dest.suffix == ".gltf":
                    manifest = read(dest)
                    for ref in manifest["buffers"] + manifest["images"]:
                        self.assertIn(ref["uri"], names)
        self.assertEqual(
            expected,
            {
                p.relative_to(DOCS / "live").as_posix()
                for p in (DOCS / "live").rglob("*")
                if p.is_file()
            },
        )

    def test_stills_and_sizes(self):
        index = read(DOCS / "media" / "captures.json")
        self.assertEqual(
            {n: len(t["files"]) for n, t in index.items()}, {"desk": 6, "grove": 4, "street": 5}
        )
        for scene in index.values():
            self.assertEqual(
                (scene["controls"]["width"], scene["controls"]["height"]), (1920, 1080)
            )
            for k, v in scene["files"].items():
                path = DOCS / "media" / (k + ".webp")
                self.assertEqual(
                    hashlib.sha256(path.read_bytes()).hexdigest(), v["display_webp_sha256"]
                )
                thumb = path.with_name(k + "-sm.webp")
                self.assertEqual(thumb.read_bytes()[8:12], b"WEBP")
        self.assertEqual((DOCS / "media/realism-lab.mp4").read_bytes()[4:8], b"ftyp")
        self.assertIn(b"ANIM", (DOCS / "media/preview.webp").read_bytes()[:64])

    def test_notes_are_unique_and_scoped(self):
        notes = read(DOCS / "notebook.json")
        self.assertGreaterEqual(len(notes), 1000)
        readme = (ROOT / "README.md").read_text(encoding="utf8")
        homepage = (DOCS / "index.html").read_text(encoding="utf8")
        self.assertIn(f"Search {len(notes):,} notes", readme)
        self.assertIn(f"Search {len(notes):,} field notes", homepage)
        offline = package_skill.SOURCE / "references/field-notes.jsonl"
        lines = offline.read_text(encoding="utf8").splitlines()
        self.assertEqual([json.loads(line) for line in lines], notes)
        for key in ("id", "href"):
            self.assertEqual(len({r[key] for r in notes}), len(notes))
        for row in notes:
            parsed = urlsplit(row["href"])
            self.assertEqual(parsed.scheme, "https")
            self.assertTrue(parsed.hostname)
            self.assertIsNone(parsed.username)
            self.assertTrue(
                all(row[k].strip() for k in ("en", "topic", "scope", "source", "tag"))
            )
            if row["scope"] in ("clip", "krclip"):
                args = parse_qs(parsed.query)
                self.assertEqual(parsed.hostname, "www.youtube.com")
                self.assertRegex(args["t"][0], r"^\d+s$")
                self.assertRegex(args["v"][0], r"^[A-Za-z0-9_-]{11}$")
        scopes = Counter(row["scope"] for row in notes)
        self.assertEqual(scopes["clip"] + scopes["krclip"], 110)

    def test_documented_download_commands(self):
        """Parse documented source selections with the actual CLI. Never touch the network."""
        import contextlib
        import io
        import runpy
        import shlex
        from unittest.mock import patch

        script = ROOT / "studies/fetch.py"
        run = runpy.run_path(str(script))["main"]

        def blocked(*args):
            self.fail("Download attempted by an offline test")

        count = 0
        for page in (ROOT / "studies").rglob("*.md"):
            for line in page.read_text(encoding="utf8").splitlines():
                if not line.startswith("python studies/fetch.py "):
                    continue
                count += 1
                args = shlex.split(line)[2:]
                with (
                    self.subTest(path=page.relative_to(ROOT), command=line),
                    patch.object(sys, "argv", [str(script), *args]),
                    patch.dict(run.__globals__, verify=lambda *_: True, download=blocked),
                    contextlib.redirect_stdout(io.StringIO()) as stdout,
                ):
                    run()
                    self.assertIn("sources,", stdout.getvalue())
        self.assertGreaterEqual(count, 10)

    def test_published_grid(self):
        source = ROOT / "studies/filter/snapshot/measurements.csv"
        with source.open("r", newline="", encoding="utf8") as f:
            cells = list(csv.DictReader(f))
        data = read(DOCS / "data.json")
        self.assertEqual({x["id"] for x in data}, {x["material"] for x in cells})
        for row in data:
            for k, m in [("base", "mean"), ("test", "variance")]:
                expected = fmean(float(x[m]) for x in cells if x["material"] == row["id"])
                self.assertAlmostEqual(expected, row[k], places=12)

    def test_published_spheres(self):
        rows = read(DOCS / "probes.json")
        fits = read(ROOT / "studies/reflect/snapshot/offaxis_fits.json")
        summary = read(ROOT / "studies/reflect/snapshot/offaxis_summary.json")["wide_vs_spread0"]
        self.assertEqual(len(rows), 53)
        self.assertEqual(set(fits), {r["id"] for r in rows})
        self.assertEqual(set(fits), {p.stem for p in (DOCS / "media/probes").glob("*.webp")})
        for grid, stat in summary.items():
            self.assertEqual(sum(r[grid][2] < r[grid][1] for r in rows), stat["wins"])
        for row in rows:
            for grid in (*summary, "roughness"):
                for i, key in enumerate(("front", "spread0", "wide")):
                    self.assertEqual(row[grid][i], float(f"{fits[row['id']][key][grid]:.8g}"))
