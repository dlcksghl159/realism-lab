"""Checks for the skill's local play observation reader."""

import csv
from fractions import Fraction
from itertools import product
import json
from pathlib import Path
import runpy
import subprocess
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
SCRIPT = ROOT / "skills" / "realism-lab" / "scripts" / "visits.py"
rank = runpy.run_path(str(SCRIPT))["rank_visits"]


def row(unit="a", case="1", group="A", error="1"):
    return dict(unit=unit, case=case, group=group, error=error)


def cli(file, *flags):
    return subprocess.run([sys.executable, "-I", "-B", "-S", str(SCRIPT), str(file), *flags],
                          capture_output=True, encoding="utf-8")


class Visits(unittest.TestCase):
    def test_no_units_or_unknowns(self):
        with self.assertRaises(ValueError):
            rank([])
        candidate = [row(error="?")]
        empty = rank(candidate, bounds=True)
        self.assertEqual(empty["leaders"]["rate"], [])
        self.assertIsNone(empty["groups"][0]["rate"])
        self.assertEqual(empty["if_all_cells_possible"]["rate"]["guaranteed"], ["A"])
        with self.assertRaises(ValueError):
            rank(candidate, matched=True)
        case = [row(), row("b", "2", "B", "0")]
        with self.assertRaises(ValueError):
            rank(case, matched=True)
        self.assertEqual(rank(case)["groups"][1]["rate"], "0")

    def test_input_mistakes(self):
        for rows in [[row(), row()], [row(), row("b", group="else")], [row(error=1)],
                     [row() | {"other": 1}], [row(case="")], [row(unit="a/b")],
                     [row(error="")], [row(group="+total")], [{}], [row(error="-1")]]:
            with self.subTest(rows=rows), self.assertRaises(ValueError):
                rank(rows)

    def test_exhaustive_missing(self):
        # For 729 partial tables verify against all completions, including
        # tied leaders, duplicate hits in a group and groups with no results.
        layout = [(u, k, g) for u in ("a", "b") for k, g in zip("123", "AAB")]
        complete = {}
        for bits in product("01", repeat=len(layout)):
            complete[bits] = rank(row(*key, bit) for key, bit in zip(layout, bits))
        for pattern in product("?01", repeat=len(layout)):
            items = [row(*key, bit) for key, bit in zip(layout, pattern)]
            result = rank(reversed(items), bounds=True)
            fills = [complete[bits] for bits in product(*["01" if s == "?" else s for s in pattern])]
            for key, extremes in result["if_all_cells_possible"].items():
                sets = [set(f["leaders"][key]) for f in fills]
                self.assertEqual(sorted(set.union(*sets)), extremes["possible"])
                self.assertEqual(sorted(set.intersection(*sets)), extremes["guaranteed"])
                for i, g in enumerate(result["groups"]):
                    values = [Fraction(f["groups"][i][key]) for f in fills]
                    actual = list(map(Fraction, g["if_all_cells_possible"][key]))
                    self.assertEqual([min(values), max(values)], actual)

    def test_cli(self):
        path = SCRIPT.with_suffix(".tsv")
        with path.open(encoding="utf8", newline="") as f:
            rows = list(csv.DictReader(f, delimiter="\t"))
        for options in ((), ("--split", "--bounds", "--matched")):
            r = cli(path, *options)
            self.assertEqual(r.returncode, 0, r.stderr)
            self.assertEqual(json.loads(r.stdout), rank(rows, **{opt[2:]: True for opt in options}))
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "sample.tsv"
            path.write_bytes("unit\tcase\tgroup\terror\nAnon7\tone\tx\t0\nAnon3\ttwo\ty\t1\n".encode("utf-8-sig"))
            r = cli(path)
            self.assertEqual(r.returncode, 0, r.stderr)
            self.assertNotIn("Anon", r.stdout)
            self.assertEqual(json.loads(r.stdout)["leaders"]["affected"], ["y"])
            for bad in ["unit\tcase\tgroup\twrong\n", "unit\tcase\tgroup\terror\nAnon7\t1\tx\t2\n"]:
                path.write_bytes(bad.encode())
                r = cli(path)
                self.assertNotEqual(r.returncode, 0)
                self.assertNotIn("Anon7", r.stderr)
                self.assertNotIn("Traceback", r.stderr)


if __name__ == "__main__":
    unittest.main()
