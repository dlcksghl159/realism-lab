"""Exhaust small assignment designs without assuming a sign for a missing result."""

from io import StringIO
from itertools import combinations, product
from pathlib import Path
import sys
import unittest
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[1]
SCRIPTS = ROOT / "skills" / "realism-lab" / "scripts"
sys.path.insert(0, str(SCRIPTS))
import assignments as a


def tsv(rows):
    return "\n".join("\t".join(r) for r in rows) + "\n"


def run_table(plan, outcomes=None, **kwargs):
    if outcomes is None:
        outcomes = "case\tquestion\tresult\n"
    with patch.object(Path, "open", side_effect=[StringIO(plan), StringIO(outcomes)]):
        return a.review("plan", "data", **kwargs)


def intervals(rows, fixed, omit):
    keys = sorted({(r[0], q) for r in rows for q in r[2:]} - fixed.keys())
    groups = set(r[1] for r in rows)
    skips = [set(skip) for k in range(omit + 1) for skip in combinations(groups, k)]
    for fill in product([0, 1], repeat=len(keys)):
        answers = dict(zip(keys, fill)) | fixed
        score = min(
            sum(answers[r[0], r[2]] - answers[r[0], r[j]]
                for r in rows if r[1] not in skip)
            for j in range(3, len(rows[0])) for skip in skips)
        yield answers, score


class OneQuestion(unittest.TestCase):
    def test_packaged_example(self):
        data = a.review(SCRIPTS / "assignments.tsv", budget=50)
        self.assertEqual((data["cases"], data["groups"]), (5, 3))
        self.assertEqual(data["joint"], (-3, 0))
        self.assertEqual(data["budget"]["best"], 0)
        self.assertEqual(data["budget"]["size"], 5)
        self.assertEqual(a.review(SCRIPTS / "assignments.tsv", omit=0)["joint"], (-3, 2))

    def test_repeated_questions_cancel(self):
        plan = "case\tgroup\tchoice\tother\nx\troom\ta\ta\n"
        r = run_table(plan, budget=1)
        self.assertEqual(r["joint"], (0, 0))
        self.assertEqual(r["comparisons"][0]["unresolved"], [])
        self.assertEqual(r["budget"]["examined"], 1)
        self.assertEqual(r["budget"]["first"], ())

    def test_all_completions_and_revelations(self):
        # Compare against actual minimax values. Group every completion by
        # the answers we would learn from the selected cases. Keep the best
        # observed pattern's worst surviving margin over all other reports.
        header = ["case", "group", "choice", "a", "b", "c"]
        rows = [["1", "x", "one", "two", "one", "two"],
                ["2", "x", "two", "one", "three", "two"],
                ["3", "y", "two", "two", "one", "one"],
                ["4", "z", "one", "two", "three", "two"]]
        known = {("1", "one"): 1, ("3", "one"): 1, ("2", "three"): 0, ("4", "two"): 0}
        plan = tsv([header, *rows])
        outcomes = tsv([["case", "question", "result"], ["3", "two", "?"],
                        *[[u, q, str(v)] for (u, q), v in known.items()]])
        for omit in range(4):
            full = list(intervals(rows, known, omit))
            for k in range(5):
                data = run_table(plan, outcomes, omit=omit, budget=k)
                grades = [score for _, score in full]
                self.assertEqual(data["joint"], (min(grades), max(grades)))
                best = {}
                for take in combinations("1234", k):
                    opened = {}
                    for answers, score in full:
                        key = tuple(v for (case, _), v in answers.items() if case in take)
                        opened[key] = min(score, opened.get(key, score))
                    best[take] = max(opened.values())
                top = [key for key, value in best.items() if value == max(best.values())]
                stats = data["budget"]
                self.assertEqual(stats["best"], max(best.values()))
                self.assertEqual(stats["first"], top[0])
                self.assertEqual(stats["ties"], len(top))
                self.assertEqual(stats["can_settle"], sum(v > 0 for v in best.values()))
                self.assertEqual(set(stats["required"]), set.intersection(*map(set, top)))

    def test_incomplete_and_conflicting_input(self):
        header = "case\tgroup\tchoice\tother\n"
        row = "x\troute\ta\tb\n"
        result = "case\tquestion\tresult\n"
        for plan in (header, header + row * 2, header + row + "\n", header + row.replace("a", " a"),
                     header.replace("other", "choice") + row, header + row.rstrip() + "\t\n"):
            with self.assertRaises(ValueError):
                run_table(plan)
        for obs in ("x\ta\t0\nx\ta\t?\n", "x\ta\t2", "z\ta\t1", "x\tz\t1", "x\ta\t"):
            with self.assertRaises(ValueError):
                run_table(header + row, result + obs)
        for bad in (-1, 1.5, True):
            for option in ("budget", "omit"):
                with self.assertRaises(ValueError):
                    run_table(header + row, **{option: bad})
        huge = header + "".join(f"{i}\tt\ta\tb\n" for i in range(30))
        with self.assertRaises(ValueError):
            run_table(huge, budget=15)
