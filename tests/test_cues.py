"""Warning opportunities from a picture log. No rendering or external packages."""

import json
from pathlib import Path
import re
import subprocess
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
SKILL = ROOT / "skills" / "realism-lab"
sys.path.insert(0, str(SKILL / "scripts"))
import cues  # noqa: E402


def trial(**overrides):
    example = dict(
        id="a",
        basis="model",
        start_us=0,
        close_us=100,
        pictures=[[-5, False], [20, True], [25, False], [90, True], [110, False]],
        sound_us=15,
        press_us=99,
        handled_us=100,
    )
    return {**example, **overrides}


class Cue(unittest.TestCase):
    def test_coverage_is_not_lead(self):
        self.assertEqual(
            cues.measure(trial()),
            dict(
                id="a",
                basis="model",
                first_visual_us=20,
                pictures=2,
                visible_us=15,
                visual_lead_us=80,
                sound_lead_us=85,
                either_lead_us=85,
                press="inside",
                handled="late",
                delivery_us=1,
            ),
        )

    def test_missing_and_unavailable(self):
        row = cues.measure(
            trial(pictures=[[0, False], [100, True]], sound_us=100, press_us=None, handled_us=None)
        )
        self.assertEqual((row["pictures"], row["visible_us"], row["either_lead_us"]), (0, 0, 0))
        for field in ("press", "handled", "delivery_us", "first_visual_us"):
            self.assertIsNone(row[field])
        row = cues.measure(
            dict(
                id="s",
                basis="submitted",
                start_us=0,
                close_us=10,
                pictures=[[0, False], [10, False]],
                sound_us=1,
            )
        )
        self.assertEqual(row["either_lead_us"], 9)
        self.assertEqual(row["visual_lead_us"], 0)

    def test_exact_boundary_and_prebuffer(self):
        row = cues.measure(
            trial(pictures=[[0, True], [100, False]], sound_us=None, press_us=-1, handled_us=0)
        )
        self.assertEqual(row["visible_us"], 100)
        self.assertEqual(row["first_visual_us"], 0)
        self.assertEqual((row["press"], row["handled"]), ("early", "inside"))
        self.assertEqual(cues.measure(trial(press_us=100))["press"], "late")

    def test_malformed(self):
        for changes in (
            dict(id="  "),
            dict(basis="fps"),
            dict(note=3),
            dict(start_us=True),
            dict(close_us=0),
            dict(sound_us=-1),
            dict(handled_us=98),
            dict(press_us=None),
            dict(pictures=[[0, True], [99, False]]),
            dict(pictures=[[1, True], [100, True]]),
            dict(pictures=[[0, 1], [100, False]]),
            dict(pictures=[[-1, True], [100, False]]),
            dict(pictures=[[0, True], [0, False], [100, False]]),
            dict(pictures=[[0, True], [30, False], [20, True], [100, False]]),
            dict(pictures=[[0.0, True], [100, False]]),
        ):
            with self.subTest(changes=changes), self.assertRaises(ValueError):
                cues.measure(trial(**changes))
        for lines in ([], [json.dumps(trial())] * 2, ["null"], ["bad"]):
            with self.assertRaises(ValueError):
                list(cues.read(lines))

    def test_guide_command(self):
        article = (SKILL / "references/playtest.md").read_text(encoding="utf8")
        source = re.search(r"```json\n(.*?)\n```", article, re.S)[1]
        with tempfile.TemporaryDirectory() as d:
            file = Path(d) / "warnings.jsonl"
            file.write_bytes(source.encode("utf8"))
            out = subprocess.check_output(
                [sys.executable, "-IS", SKILL / "scripts/cues.py", file], cwd=d
            )
            row = json.loads(out)
            self.assertEqual(row["visible_us"], 31_000)
            self.assertEqual(row["visual_lead_us"], 132_000)
            self.assertEqual(row["delivery_us"], 31_000)
            self.assertEqual(row["handled"], "late")
