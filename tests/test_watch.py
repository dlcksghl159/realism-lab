"""Probe the published trace format, validation controls and retained guard summaries."""

import copy
import gzip
import hashlib
import json
from pathlib import Path
import re
import subprocess
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
WATCH = ROOT / "studies/watch"
LIB = ROOT / "skills/realism-lab"
sys.path.insert(0, str(LIB / "scripts"))
import witness


def example():
    text = (LIB / "references/actors.md").read_text(encoding="utf8")
    sample = re.search(r"```jsonl\n(.*?)```", text, re.S).group(1)
    left = list(witness.stream(sample.splitlines()))
    right = list(witness.stream(sample.replace(":-", ":").splitlines()))
    return left, right


class Fork(unittest.TestCase):
    def test_guide_in_both_directions(self):
        left, right = example()
        for a, b in ((left, right), (right, left)):
            out = witness.compare(a, b)
            self.assertEqual(out["result"], "matched")
            self.assertEqual(out["different_truth_ticks"], 1)
            self.assertEqual(out["tested_after_fork"], 1)
            self.assertEqual(out["first_different_cue"], 2)
        right[2]["out"]["goal"] = 1
        out = witness.compare(left, right)
        self.assertEqual(out["first_difference"], dict(tick=1, field=["goal"]))

    def test_do_not_forget_past_evidence_or_rejoin(self):
        left, right = example()
        for t in (left, right):
            t[0]["last"] = 3
            t.append(
                dict(tick=3, truth={"x": 0}, cues={}, out={"goal": 0, "mode": "search"})
            )
        right[-1]["out"]["goal"] = 3
        self.assertEqual(witness.compare(left, right)["result"], "matched")
        right[-2] = copy.deepcopy(left[-2])
        out = witness.compare(left, right)
        self.assertEqual(out["first_difference"]["tick"], 3)
        self.assertEqual(out["tested_after_fork"], 3)
        self.assertEqual(out["different_truth_ticks"], 1)

    def test_invalid_replays(self):
        original, peer = example()
        for mutate in [
            lambda r: r[0].update(first=1),
            lambda r: r[0].update(hz=True),
            lambda r: r[0].update(seed=43),
            lambda r: r[0].update(setup={"scene": "wrong"}),
            lambda r: r[1].update(truth={"x": 99}),
            lambda r: r[1]["out"].update(goal=-1),
            lambda r: r[2]["out"].pop("mode"),
            lambda r: r[2].update(tick=2),
            lambda r: r[2].update(cues={"heard": 1}),
            lambda r: r[2].update(truth={"x": -1}),
            lambda r: r[2].update(output={"other": 7}),
            lambda r: r[3].update(out={}),
            lambda r: r[3].update(truth={"x": float("inf")}),
            lambda r: r[3].update(tick=3),
            lambda r: r.pop(),
            lambda r: r.append(r[-1]),
        ]:
            with self.subTest(operation=mutate):
                right = copy.deepcopy(peer)
                mutate(right)
                with self.assertRaises(ValueError):
                    witness.compare(original, right)
        with self.assertRaises(ValueError):
            witness.compare(original[:-1], peer[:-1])
        with self.assertRaises(ValueError):
            witness.compare(original, original)

    def test_input_precision_and_types(self):
        def parse(text):
            return next(witness.stream([text]))

        for bad in [
            "[NaN]",
            '{"a":1,"a":1}',
            '{"q":{"d":1,"d":2}}',
            "[Infinity]",
            "[true,]",
        ]:
            with self.assertRaises(ValueError):
                parse(bad)
        self.assertIsNone(
            witness.difference(parse('{"a": 1.0,"b":0}'), parse('{"b":0,"a":1}'))
        )
        self.assertEqual(witness.difference(parse("[1.00000000000000001]"), [1]), (0,))
        self.assertEqual(witness.difference([1], [True]), (0,))
        self.assertEqual(witness.difference({"a": [1]}, {"a": [1, 2]}), ("a", 1))
        self.assertEqual(witness.difference({"b": 3}, {"a": 4}), ("a",))

    def test_standalone_status(self):
        a, b = example()
        with tempfile.TemporaryDirectory() as tmp:
            paths = [Path(tmp) / f"{i}.jsonl" for i in (0, 1)]
            for code in range(3):
                if code == 1:
                    b[2]["out"]["goal"] = 1
                if code == 2:
                    b.pop()
                for path, rows in zip(paths, (a, b)):
                    path.write_text(
                        "\n".join(map(json.dumps, rows)) + "\n", encoding="utf-8-sig"
                    )
                reply = subprocess.run(
                    [sys.executable, "-S", LIB / "scripts/witness.py", *paths],
                    capture_output=True,
                )
                self.assertEqual(reply.returncode, code)
                if code < 2:
                    self.assertEqual(
                        json.loads(reply.stdout)["unequal_output_ticks"], code
                    )
                else:
                    self.assertTrue(reply.stderr)


class Watch(unittest.TestCase):
    def test_predeclared_faults(self):
        results = json.loads((WATCH / "memory.json").read_bytes())
        scores = results["scores"]
        self.assertEqual(scores["track"]["violations"], 0)
        self.assertEqual(scores["track"]["wrong_ticks"], 0)
        for kind in ("aim", "marker", "request", "live"):
            self.assertEqual(results["first_tick"][kind], {"25": 48})
        self.assertEqual(results["first_tick"]["delayed"], {"150": 24})
        for kind in ("silent", "forever"):
            self.assertGreater(scores[kind]["wrong_ticks"], 0)
            self.assertEqual(scores[kind]["violations"], 0)

    def test_moving(self):
        groups = json.loads((WATCH / "moving.json").read_bytes())["groups"]
        self.assertEqual(groups["ticket"]["differences"], 0)
        self.assertEqual(groups["live"]["differences"], 384)
        self.assertEqual(groups["ticket"]["resets_moving"], 0)
        self.assertEqual(groups["unguarded"]["resets_moving"], 96)
        self.assertEqual(groups["ticket"]["within_350"], 576)
        for kind in ("ticket", "live", "unguarded"):
            self.assertEqual(groups[kind]["invalid_paths"], 0)
        for hz in (24, 30, 60, 90, 120, 144):
            traces = [
                gzip.decompress((WATCH / f"moving/{b}-{hz}.jsonl.gz").read_bytes())
                for b in ("godot", "jolt")
            ]
            self.assertEqual(
                traces[0].rsplit(b"\n", 2)[0], traces[1].rsplit(b"\n", 2)[0]
            )

    def test_follow(self):
        data = json.loads(gzip.decompress((WATCH / "follow.json.gz").read_bytes()))
        self.assertEqual(len(data["rows"]), 2304)
        for f, digest in data["manifest"]["inputs"].items():
            self.assertEqual(
                hashlib.sha256(
                    (ROOT / f).read_bytes().replace(b"\r\n", b"\n")
                ).hexdigest(),
                digest,
            )
        groups = json.loads((WATCH / "follow.json").read_bytes())["all"]
        self.assertEqual(
            [groups[m]["arrived"] for m in ["strict", "threshold", "queue", "join"]],
            [0, 288, 152, 576],
        )
        for group in groups.values():
            for k in ["bad", "blocked", "collisions", "idle_motion", "stale"]:
                self.assertEqual(group["totals"][k], 0)
        self.assertGreater(groups["threshold"]["join_worse"], 0)
