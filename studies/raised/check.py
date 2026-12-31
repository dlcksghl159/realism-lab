#!/usr/bin/env python3
# SPDX-License-Identifier: MIT
"""Offline checks on invented votes and the six aggregate tables."""

import csv
import hashlib
import io
import unittest
from fractions import Fraction as F
from unittest.mock import patch

import generate as g
import picture
import twice


def fixture(rows):
    """Synthetic rows only. The arbitrary date column must have no effect."""
    buf = io.StringIO()
    writer = csv.writer(buf)
    writer.writerow(["angle", "response", "RT", "date", "participant"])
    writer.writerows(rows)
    return buf.getvalue().encode()


class SyntheticTests(unittest.TestCase):
    def test_validation_and_privacy(self):
        rows = [
            ("0.0", "down", ".5", "unused", "sample-A"),
            (0, "up", "0.49999999999999999999", "unused", "sample-A"),
            (15, "up", "1", "ignored", "sample-A"),
            (345, "up", ".5", "unused", "sample-B"),
            (0, "up", "NaN", "x", "sample-A"),
            (0, "up", "inf", "x", "sample-A"),
            (0, "up", ".5", "x", " "),
            (-15, "up", ".5", "x", "sample-A"),
            (360, "up", ".5", "x", "sample-A"),
            (15.1, "up", ".5", "x", "sample-A"),
            (0, "unknown", ".3", "x", "sample-A"),
            (0, "up"),
        ]
        tables = g.analyze("mock", fixture(rows))
        stats = tables["trials"][0]
        self.assertEqual([stats[k] for k in ("rows", "invalid", "early", "invalid_and_early",
                                             "eligible", "people", "missing", "under_ten")],
                         [12, 8, 2, 1, 3, 2, 45, 3])
        self.assertEqual(tables["headings"][0]["majority_convex"], 1)
        self.assertEqual(tables["headings"][1]["majority_concave"], 1)
        self.assertEqual(tables["headings"][-1]["majority_concave"], 1)
        self.assertNotIn("sample-", str(tables))
        self.assertNotIn("unused", str(tables))
        with self.assertRaises(g.StudyError):
            g.read_trials(b"angle,response,RT,date,date\n")
        with self.assertRaises(g.StudyError):
            g.read_trials(fixture([]))

    def test_boundaries(self):
        for yes, no, majority, strong in (
            (0, 0, "unresolved", "unresolved"), (5, 5, "unresolved", "unresolved"),
            (0, 9, "concave", "unresolved"), (9, 3, "convex", "convex"),
            (7, 3, "convex", "unresolved"), (2, 8, "concave", "concave"),
        ):
            self.assertEqual(g.verdict(yes, no, "majority"), majority)
            self.assertEqual(g.verdict(yes, no, "three_quarters"), strong)

    def test_missing_ties_and_denominators(self):
        first = [(a, "up", 1, "", "first") for a in g.ANGLES]
        second = [(0, "up", 1, "", "second"), (60, "down", 1, "", "second")]
        third = [(0, response, 1, "", "third") for response in ("down", "up")]
        tables = g.analyze("mock", fixture(first + second + third))
        stats = tables["trials"][0]
        self.assertEqual((stats["missing"], stats["tied"], stats["under_ten"]), (45, 1, 27))
        s = tables["turns"][0]
        self.assertEqual((s["opposite"], s["same"], s["unresolved"]), (1, 24, 47))
        self.assertEqual((s["all_share"], s["resolved_share"], s["mean_resolved_share"]),
                         (F(1, 72), F(1, 25), F(1, 2)))
        self.assertEqual(s["people_resolved"], 2)
        self.assertEqual((s["low_share"], s["high_share"]), (F(1, 72), F(2, 3)))
        for s in tables["turns"]:
            if s["rule"] == "three_quarters":
                self.assertIsNone(s["resolved_share"])
                self.assertIsNone(s["mean_resolved_share"])
                self.assertEqual(s["unresolved"], s["pairs"])
        strong = tables["differences"][1]
        self.assertEqual((strong["difference_pp"], strong["low_pp"], strong["high_pp"]),
                         (0, -100, 100))

    def test_pairing_and_omission(self):
        self.assertIn((45, 345), g.pairs(60))
        self.assertIn((105, 345), g.pairs(120))
        self.assertIn((165, 345), g.pairs(180))
        self.assertEqual([len(g.pairs(s)) for s in (60, 120, 180)], [24, 24, 12])
        # The first two patterns yield opposite differences. The third is constant.
        rows = []
        for i, angle in enumerate(g.ANGLES):
            for person, raised in enumerate((i < 12, i % 6 < 3, False)):
                rows.extend([(angle, "down" if raised else "up", 1, "", person)] * 10)
        result = g.analyze("mock", fixture(rows))
        for s in result["differences"]:
            self.assertEqual((s["positive"], s["zero"], s["negative"]), (1, 1, 1))
            self.assertEqual(s["difference_pp"], 0)
            self.assertEqual((s["omit_one_min_pp"], s["omit_one_max_pp"]),
                             (F(-100, 3), F(100, 3)))

    def test_file_integrity(self):
        data = b"example"
        meta = ("unused", len(data), hashlib.sha256(data).hexdigest())
        for body in (data, data + data, data[:-1], data.upper()):
            stream = io.BytesIO(body)
            stream.status, stream.url = 200, "https://example.invalid/"
            with patch.object(g, "urlopen", return_value=stream):
                if body == data:
                    self.assertEqual(g.download(meta), data)
                else:
                    with self.assertRaises(g.StudyError):
                        g.download(meta)


class SavedTables(unittest.TestCase):
    def test_aggregate_checksums(self):
        digests = {
            "disagreement": "cf532da4b2b0e88ede6546ddaa10f4e1505d24d12891ed2300a2990584b239c9",
            "origins": "cc8e3e8b352eb956c47e9a8f5142a539871ebfe11fb5bac21dbc49e8817d907a",
            "trials": "8562be667c77b66341bc5f58d5e42bb3f0d5f69c5da9f06f1475b250b59f4780",
            "headings": "d18baf2182b965d3d5f48319bddc15cf9b79f07e7e1a3ecb0a1e32543443e7d3",
            "turns": "25dd15c209932b3dd7b53a5a9644fcebc1331ad63caf62c85cadcf949d1bbb96",
            "differences": "4160df1556b9995b8943e53fe1711fdfccdfaed1637dbd9d4817c04d7e6dd4f7",
        }
        for name, digest in digests.items():
            data = (g.HERE / f"{name}.tsv").read_bytes().replace(b"\r\n", b"\n")
            self.assertEqual(hashlib.sha256(data).hexdigest(), digest, name)

    def test_reconcile(self):
        tables = {}
        for name, fields in g.FIELDS.items():
            with (g.HERE / f"{name}.tsv").open(encoding="utf-8", newline="") as stream:
                reader = csv.DictReader(stream, delimiter="\t")
                self.assertEqual(reader.fieldnames, fields.split())
                tables[name] = [
                    {k: v if k in ("experiment", "rule") else F(v) for k, v in row.items()}
                    for row in reader
                ]
        self.assertEqual([len(tables[n]) for n in g.FIELDS], [2, 48, 10, 4])
        for stats in tables["trials"]:
            exp, n = stats["experiment"], stats["people"]
            self.assertEqual(stats["eligible"], stats["rows"] - stats["invalid"]
                             - stats["early"] + stats["invalid_and_early"])
            headings = [h for h in tables["headings"] if h["experiment"] == exp]
            self.assertEqual([h["angle"] for h in headings], list(g.ANGLES))
            self.assertEqual(sum(h["trials"] for h in headings), stats["eligible"])
            for flag in ("missing", "tied", "under_ten", "majority_unresolved",
                         "three_quarters_unresolved"):
                self.assertEqual(sum(h[flag] for h in headings), stats[flag])
            for h in headings:
                self.assertEqual(h["trials"], h["convex"] + h["concave"])
                self.assertEqual(h["majority_unresolved"], h["missing"] + h["tied"])
                self.assertEqual(h["people"], n)
                for rule in g.RULES:
                    self.assertEqual(sum(h[f"{rule}_{k}"] for k in
                                         ("convex", "concave", "unresolved")), n)
            for d in tables["differences"]:
                if d["experiment"] != exp:
                    continue
                rule = d["rule"]
                rows = {s["degrees"]: s for s in tables["turns"]
                        if s["experiment"] == exp and s["rule"] == rule}
                self.assertEqual(set(rows), set(g.RULES[rule]))
                for step, s in rows.items():
                    self.assertEqual(s["people"], n)
                    self.assertEqual(s["pairs"], n * (12 if step == 180 else 24))
                    resolved = s["opposite"] + s["same"]
                    self.assertEqual(resolved + s["unresolved"], s["pairs"])
                    self.assertEqual(s["all_share"], s["opposite"] / s["pairs"])
                    self.assertEqual(s["resolved_share"], s["opposite"] / resolved)
                    self.assertEqual(s["low_share"], s["all_share"])
                    self.assertEqual(s["high_share"], 1 - s["same"] / s["pairs"])
                    edges = stats[f"{rule}_unresolved"] * (1 if step == 180 else 2)
                    self.assertTrue(s["unresolved"] <= edges <= 2 * s["unresolved"])
                self.assertEqual(d["positive"] + d["zero"] + d["negative"], n)
                self.assertEqual(d["people"], n)
                for result, a, b in (("difference_pp", "all_share", "all_share"),
                                     ("low_pp", "low_share", "high_share"),
                                     ("high_pp", "high_share", "low_share")):
                    self.assertEqual(d[result], 100 * (rows[180][a] - rows[60][b]))
                self.assertTrue(d["omit_one_min_pp"] <= d["difference_pp"] <= d["omit_one_max_pp"])


class SecondLook(unittest.TestCase):
    def test_two_distinct_draws(self):
        for n in range(2, 9):
            for down in range(n + 1):
                a = [i < down for i in range(n)]
                b = [True, False, True]
                response = {0: (sum(a), n), 60: (sum(b), len(b))}
                within = [x != y for i, x in enumerate(a) for j, y in enumerate(a) if i != j]
                between = [x != y for x in a for y in b]
                self.assertEqual(twice.pair(response, 0, 0), F(sum(within), len(within)))
                self.assertEqual(twice.pair(response, 0, 60), F(sum(between), len(between)))
        with self.assertRaises(g.StudyError):
            twice.rows(fixture([("0", "down", ".5", "", "one")]))

    def test_starts(self):
        origins = picture.read("origins.tsv")
        spacing = picture.read("disagreement.tsv")
        for exp in g.SOURCES:
            d = {int(row["angle"]): row for row in origins if row["experiment"] == exp}
            by_step = {int(r["step"]): r for r in spacing if r["experiment"] == exp}
            self.assertEqual(list(d), list(g.ANGLES))
            self.assertEqual(list(by_step), list(range(0, 181, 15)))
            for step, record in by_step.items():
                base, value, excess = map(F, [record[k] for k in ("repeat", "different", "excess")])
                self.assertEqual(base, F(by_step[0]["different"]))
                self.assertEqual(value - base, excess)
                self.assertTrue(0 <= F(record["minimum_start"]) <= value
                                <= F(record["maximum_start"]) <= 1)
            for step, source, reverse in [
                (0, "repeat", "repeat"), (60, "cw60", "ccw60"), (180, "half", "half")
            ]:
                samples = []
                for a, row in d.items():
                    for field in ("_different", "_opposite", "_unresolved"):
                        self.assertEqual(row[source + field], d[(a + step) % 360][reverse + field])
                    samples.append(F(row[source + "_different"]))
                v = by_step[step]
                self.assertEqual(sum(samples) / len(samples), F(v["different"]))
                self.assertEqual(min(samples), F(v["minimum_start"]))
                self.assertEqual(max(samples), F(v["maximum_start"]))
                if step == 0:
                    continue
                planned = next(r for r in picture.read("turns.tsv") if r["experiment"] == exp
                               and r["rule"] == "majority" and r["degrees"] == str(step))
                for field in ("opposite", "unresolved"):
                    observed = sum(int(r[source + "_" + field]) for r in d.values())
                    self.assertEqual(observed, int(planned[field]) * (2 if step == 180 else 1))

    def test_plot(self):
        self.assertEqual(picture.figure(), (g.HERE / "origins.svg").read_text(encoding="utf8"))


if __name__ == "__main__":
    unittest.main()
