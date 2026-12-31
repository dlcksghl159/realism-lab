"""Check the skill's trace review on small examples with known gaps and ties."""
import io
from collections import Counter
from itertools import combinations
from pathlib import Path
import subprocess
import sys
import unittest

S = Path(__file__).resolve().parents[1] / "skills/realism-lab/scripts"
sys.path.insert(0, str(S))
try:
    import slices
finally:
    sys.path.pop(0)

H = "case\tstep\tdraw\tpick\tbat\tball\n"
SAMPLE = H + """a	3	1	1	1	-
b	2	1	0	1	0
a	1	0	1	1	-
b	3	1	1	0	1
a	2	1	0	1	?
b	1	1	0	0	-
"""


class SlicesTest(unittest.TestCase):
    def test_repeat_cost_unknown_and_inapplicable(self):
        table = slices.load(io.StringIO(SAMPLE))
        report = {k: slices.score(table, p) for k, p in slices.schedules(table[1])}
        all_rows = report["all"]
        self.assertEqual(all_rows["case_issue_pairs"], 3)
        self.assertEqual(all_rows["leaders"], ["bat"])
        self.assertEqual(all_rows["unresolved_cases"], {"bat": 0, "ball": 1})
        self.assertEqual(all_rows["failing_rows"], {"bat": 4, "ball": 1})
        self.assertEqual(all_rows["eligible_opportunities"]["ball"], 3)
        self.assertEqual(all_rows["reviewed_opportunities"]["ball"], 2)
        self.assertEqual(report["script"]["leaders"], ["ball", "bat"])
        self.assertEqual(report["script"]["per_case"], [1, 2])
        self.assertEqual(report["script"]["draws"]["held"], 1)
        self.assertEqual(report["first"]["reviewed_opportunities"]["ball"], 0)
        self.assertEqual(report["first"]["unresolved_cases"]["ball"], 2)
        self.assertEqual(report["script"]["unresolved_cases"]["bat"], 1)

    def test_same_opportunities_only(self):
        table = slices.load(io.StringIO(SAMPLE))
        comparison = slices.contrast(table, lambda r: True, ["ball", "bat"])
        self.assertEqual(comparison["only_first_fails"], 1)
        self.assertEqual(comparison["only_second_fails"], 1)
        self.assertEqual(comparison["steps_showing_a_difference"], [2, 3])
        self.assertEqual(comparison["unreviewed_or_unknown"], 1)
        self.assertEqual(comparison["inapplicable"], 3)
        for names in (["bat", "bat"], ["bat", "bogus"], ["one"]):
            with self.assertRaises(ValueError):
                slices.contrast(table, lambda r: False, names)

    def test_even_and_uneven_steps(self):
        table = slices.load(io.StringIO(SAMPLE + "a\t10\t-\t0\t-\t0\nb\t10\t-\t0\t-\t0\n"))
        plans = dict(slices.schedules(table[1]))
        self.assertNotIn("middle", plans)
        self.assertEqual(slices.score(table, plans["lower"])["leaders"], ["bat"])
        self.assertEqual(slices.score(table, plans["upper"])["leaders"], ["ball", "bat"])
        self.assertEqual(slices.score(table, plans["last"])["leaders"], [])
        for size in (1, 3):
            observed = slices.common(table, size)
            expected = Counter()
            for steps in combinations(table[1], size):
                check = slices.score(table, lambda row: row.step in steps)
                expected[check["case_issue_pairs"]] += 1
            self.assertEqual(observed["reviewed_pairs_histogram"], dict(expected))

    def test_duplicate_codes_gaps_and_invalid_rows(self):
        for invalid in ("", H, H.replace("ball", "bat") + "a\t0\t0\t1\t1\t1",
                        SAMPLE + "b\t04\t1\t0\t?\t-",
                        SAMPLE + "a\t01\t1\t1\t-\t1",
                        H + "x\t0\t?\t1\t-\t0", H + "x\t0\t1\t1\t-\t7",
                        H + "x\tbad\t1\t1\t-\t1", H + "x\t2\t1\t1\t-\t",
                        H + "=id\t1\t1\t1\t-\t1"):
            with self.assertRaises(ValueError):
                slices.load(io.StringIO(invalid))

    def test_skill_example_and_cli(self):
        import json
        cmd = [sys.executable, "-B", "-S", str(S / "slices.py"), str(S / "slices.tsv")]
        out = subprocess.run(cmd + ["--at", "10,25,40", "--enumerate"], check=True, capture_output=True)
        report = json.loads(out.stdout)
        self.assertEqual(report["reviews"]["custom"]["case_issue_pairs"], 1)
        self.assertEqual(report["triples"]["sets"], 4495)
        self.assertEqual(report["triples"]["reviewed_pairs_histogram"]["6"], 4)
        for arg in ("0", "10,010", "?,14"):
            self.assertNotEqual(subprocess.run(cmd + ["--at", arg], capture_output=True).returncode, 0)


if __name__ == "__main__":
    unittest.main()
