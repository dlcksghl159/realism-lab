"""Run the public marker example and vary its assumptions."""

import csv
import io
from importlib import import_module
import json
from math import inf
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory
import unittest

SKILL = Path(__file__).resolve().parents[1] / "skills/realism-lab"
sys.path.insert(0, str(SKILL / "scripts"))
transfer = import_module("marker_compare")

EXAMPLE = (
    (SKILL / "references/transfer.md")
    .read_text(encoding="utf8")
    .split("```csv\n")[1]
    .split("```")[0]
)


class Samples(unittest.TestCase):
    def setUp(self):
        tmp = TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        self.a = self.root / "before.csv"
        self.b = self.root / "after.csv"
        self.a.write_bytes(EXAMPLE.encode("utf-8-sig"))
        self.b.write_bytes(EXAMPLE.replace("Platform,0.1,", "Platform,0.099,").encode())

    def run_check(self, limit=0.25, pair=("Platform", "Target", "xy")):
        return transfer.compare(transfer.read(self.a), transfer.read(self.b), [pair], limit)

    def test_documented(self):
        out = self.run_check()
        self.assertEqual(out["samples"], 3)
        self.assertEqual(out["repeats"], 1)
        self.assertEqual(out["trial_repeat"]["mm"], 0)
        self.assertAlmostEqual(out["position"]["mm"], 1)
        self.assertEqual(out["position"]["sample"], 1)
        link = out["pairs"][0]
        self.assertEqual(link["reference_gap"]["mm"], 100)
        self.assertEqual(link["trial_gap"]["mm"], 100)
        self.assertAlmostEqual(link["relative_change"]["mm"], 1)
        self.assertFalse(out["within_change_budget"])
        self.assertTrue(self.run_check(2)["within_change_budget"])

    def test_equal_boundary(self):
        self.assertTrue(self.run_check(1)["within_change_budget"])
        self.assertFalse(self.run_check(0.999999999999)["within_change_budget"])

    def test_offset_plane_and_reverse(self):
        after = EXAMPLE.replace("0.1,0,0.004", "0.1,0,-0.004")
        self.b.write_bytes(after.encode())
        self.assertEqual(self.run_check()["pairs"][0]["relative_change"]["mm"], 0)
        result = self.run_check(5, ("Platform", "Target", "xyz"))
        self.assertAlmostEqual(result["pairs"][0]["relative_change"]["mm"], 8)
        self.assertEqual(result["position"]["marker"], "Target")
        self.assertFalse(self.run_check(5)["within_change_budget"])

    def test_opposite_drifts(self):
        self.b.write_bytes(
            EXAMPLE.replace("Platform,0.1,", "Platform,0.099,")
            .replace("Target,0.1,", "Target,0.101,")
            .encode()
        )
        r = self.run_check(1.5)
        self.assertLess(r["position"]["mm"], 1.5)
        self.assertFalse(r["within_change_budget"])

    def test_repeated_seek(self):
        self.b.write_bytes(EXAMPLE.replace("2,0.00,Platform,0,", "2,0,Platform,0.01,").encode())
        self.assertEqual(self.run_check()["trial_repeat"]["mm"], 10)

    def test_time_precision(self):
        self.b.write_bytes(EXAMPLE.replace("0.50", "0.50000000000000000001").encode())
        with self.assertRaises(ValueError):
            self.run_check()

    def test_bad_data(self):
        for bad in [
            "",
            EXAMPLE + EXAMPLE.splitlines()[2],
            EXAMPLE.replace("x_m", "x_t"),
            EXAMPLE.replace("x_m", "y_m"),
            EXAMPLE.replace("0.1,", "NaN,"),
            EXAMPLE.replace("0.50,", "Inf,"),
            EXAMPLE.replace("0.50,Platform", "0.51,Platform"),
            EXAMPLE.replace("Platform", " "),
            EXAMPLE.replace("2,0.00,", "-1,0.00,"),
            EXAMPLE.replace("2,0.00,", "7,0.00,"),
            "\n".join(EXAMPLE.splitlines()[:-1]),
        ]:
            with self.subTest(bad=bad), self.assertRaises(ValueError):
                self.b.write_bytes(bad.encode())
                self.run_check()
        for budget in [-1, inf, float("nan")]:
            with self.assertRaises(ValueError):
                self.run_check(budget)

    def test_pair_and_id(self):
        for label, plane in [("Target", "yx"), ("Unknown", "xyz"), ("Platform", "xyz")]:
            with self.assertRaises(ValueError):
                self.run_check(pair=("Platform", label, plane))
        stream = io.StringIO()
        writer = csv.writer(stream)
        header, *data = csv.reader(io.StringIO(EXAMPLE))
        writer.writerow(header)
        writer.writerows(reversed(data))
        self.b.write_bytes(stream.getvalue().encode())
        self.assertTrue(self.run_check(0)["within_change_budget"])

    def test_cli_codes(self):
        for value, code in [("1.1", 0), ("0.25", 1), ("-1", 2)]:
            result = subprocess.run(
                [
                    sys.executable,
                    "-S",
                    str(SKILL / "scripts/marker_compare.py"),
                    str(self.a),
                    str(self.b),
                    "--pair",
                    "Platform",
                    "Target",
                    "xy",
                    "--max-mm",
                    value,
                ],
                capture_output=True,
            )
            self.assertEqual(result.returncode, code)
            if code != 2:
                self.assertEqual(json.loads(result.stdout)["within_change_budget"], code == 0)


if __name__ == "__main__":
    unittest.main()
