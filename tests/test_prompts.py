"""Portable prompts must expose hidden opportunities, repetition and unknown delay tails."""

from itertools import product
import json
from pathlib import Path
import re
import subprocess
import sys
import tempfile
import unittest

SKILL = Path(__file__).resolve().parents[1] / "skills" / "realism-lab"
sys.path.insert(0, str(SKILL / "scripts"))
import prompts  # noqa: E402


def row(t=0, s=1, f=1, o=1, w=0):
    return [t, s, f, o, w]


def measure(*rows, shift=0):
    return prompts.measure(dict(id="bridge", rows=list(rows)), shift)


class TestPrompts(unittest.TestCase):
    def test_distinguish_command_outcome_and_wait(self):
        rows = [
            row(t, *flags) for t, flags in enumerate(product((0, 1), (0, 1), (0, 1), (0, 1, None)))
        ]
        a = measure(*rows)
        self.assertEqual(a["shown"], 12)
        self.assertEqual(a["worked"], 3)
        self.assertEqual(a["no_command"], 6)
        self.assertEqual(a["successful_hidden"], 3)
        self.assertEqual(a["failed"], 3)
        self.assertEqual(a["helped"], 1)
        self.assertEqual(a["helped_hidden"], 1)
        self.assertEqual(a["both_succeeded"], 2)
        self.assertEqual(a["worse"], 2)
        self.assertEqual(a["paired"], 8)
        self.assertEqual(a["unpaired"], 4)
        self.assertEqual(a["longest_run"], 3)

    def test_delay(self):
        rows = [row(8, 0), row(9), row(10), row(11, 0), row(12, 1, 0, 0), row(13)]
        a = measure(*rows, shift=1)
        self.assertEqual(a["shown"], 4)
        self.assertEqual(a["unobserved"], 1)
        self.assertEqual(a["longest_run"], 2)
        self.assertEqual(a["worked"], 3)
        self.assertEqual(a["no_command"], 0)
        self.assertEqual(a["helped_hidden"], 1)
        self.assertEqual(measure(*rows, shift=8)["unobserved"], 4)
        for d in range(8):
            r = measure(*rows, shift=d)
            self.assertEqual(
                r["shown"], r["worked"] + r["no_command"] + r["failed"] + r["unobserved"]
            )
            self.assertEqual(r["shown"], r["paired"] + r["unpaired"] + r["unobserved"])

    def test_repetition(self):
        r = measure(row(3, 1, 0, 1, 1), row(4), row(5, 1, 1, 0, 1), row(6, 0))
        self.assertEqual(
            [
                r[k]
                for k in (
                    "worked",
                    "no_command",
                    "failed",
                    "both_succeeded",
                    "worse",
                    "helped",
                    "helped_hidden",
                )
            ],
            [1] * 7,
        )

    def test_validation(self):
        for bad in [
            [],
            [row(), row(2)],
            [row(), row()],
            [row(t=True)],
            [[0, 1]],
            [row(o=0.0)],
            [row(s=None)],
            [row(f=-1)],
            [row(w="1")],
        ]:
            with self.assertRaises(ValueError):
                measure(*bad)
        for d in (True, -1, 0.2):
            with self.assertRaises(ValueError):
                measure(row(), shift=d)
        for lines in ([], ["null"], ['{"id": "t", "rows": [[0,1,1,1,null]]}'] * 2):
            with self.assertRaises(ValueError):
                list(prompts.read(lines, 0))

    def test_installed_example(self):
        doc = (SKILL / "references/playtest.md").read_text(encoding="utf8")
        line = re.search(r"```json\n(\{[^\n]+\"rows\"[^\n]+)\n```", doc)[1]
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "probes.jsonl"
            path.write_text(line, encoding="utf-8-sig")

            def run(d):
                return json.loads(
                    subprocess.check_output(
                        [
                            sys.executable,
                            "-IS",
                            SKILL / "scripts/prompts.py",
                            path,
                            "--delay",
                            str(d),
                        ],
                        cwd=tmp,
                    )
                )

            self.assertEqual(run(0), measure_guide(line, 0))
            self.assertEqual(run(1), measure_guide(line, 1))


def measure_guide(line, delay):
    return prompts.measure(json.loads(line), delay)
