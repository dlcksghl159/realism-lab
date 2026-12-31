#!/usr/bin/env python3
"""Offline checks of synthetic cases and published aggregates. No downloads."""

import csv
import hashlib
import io
import itertools
import json
import string
import unittest
from collections import Counter
from decimal import Decimal as D
from unittest.mock import patch

import generate as g
import picture
from sensitivity import bounds


def sample(xs, ys=None, times=None, **changes):
    """Create an invented trace on a canvas five times as wide as tall."""
    if ys is None:
        ys = [0.25] * len(xs)
    if times is None:
        times = range(len(xs))
    obj = {"canvas_width": 1000, "canvas_height": 200, "word": "AbA",
           "data": [{"t": t, "x": x, "y": y}
                    for x, y, t in zip(xs, ys, times, strict=True)]}
    obj.update(changes)
    return g.parse(json.dumps(obj))


def half(obj):
    return list(g.events(g.screen(obj)))[1][1:]


def table(name):
    with (g.HERE / name).open(encoding="utf-8", newline="") as file:
        return list(csv.DictReader(file))


class SyntheticCases(unittest.TestCase):
    def test_categories(self):
        def counts(n):
            return Counter(g.category("".join(keys)) for keys in
                           itertools.product(string.ascii_uppercase, repeat=n))

        self.assertEqual(counts(2), {"adjacent": 46, "farther": 158,
                                    "two_rows": 446, "two_same": 26})
        self.assertEqual(counts(3), {"ABA": 650, "ABC": 15600, "other_three": 1326})
        for word, group in ((None, "missing_word"), ("xYx", "ABA"), ("wQ", "adjacent"),
                            ("Ap", "two_rows"), ("Qp", "farther"), (" qW", "nonletter_or_nonascii"),
                            ("\u212Aw", "nonletter_or_nonascii"), ("a-b", "nonletter_or_nonascii"),
                            ("abca", "other_length"), ("ZZz", "other_three")):
            self.assertEqual(g.category(word), group)

    def test_fields(self):
        obj = sample([0, 0], sentence="ABC", timestamp=100, distance=123)
        self.assertEqual(g.category(obj["word"]), "ABA")
        self.assertEqual(half(obj), (False, False))
        for changes, reason in (({"canvas_width": None}, "missing_canvas"),
                                ({"canvas_height": False}, "invalid_canvas"),
                                ({"canvas_height": 0}, "invalid_canvas"),
                                ({"canvas_width": float("inf")}, "invalid_canvas"),
                                ({"data": None}, "missing_data"), ({"data": {}}, "invalid_data"),
                                ({"data": [{}]}, "short"), ({"data": [1, 2]}, "invalid_txy")):
            self.assertEqual(g.screen(sample([0, 1], **changes)), reason)
        for field in "txy":
            obj = sample([0, 1, 0], timestamp=123)
            del obj["data"][1][field]
            self.assertEqual(g.screen(obj), "missing_txy")
            for value in (D("NaN"), D("-Infinity"), "1", True):
                obj["data"][1][field] = value
                self.assertEqual(g.screen(obj), "invalid_txy")
        self.assertEqual(g.screen(sample([0, 1, 0], times=[1, 3, 2])), "reversed_time")
        with self.assertRaises(g.StudyError):
            g.parse('{"word":null,"word":null}')

    def test_flags_and_duplicates(self):
        seen = set()
        path = g.screen(sample([1.1, 1.1], times=[5, 5]))
        flags = {"stationary", "tied_time", "outside_unit_square"}
        self.assertEqual(set(g.audit(path, seen)), flags)
        self.assertEqual(set(g.audit(path, seen)), flags | {"repeat_geometry"})
        self.assertEqual(set(g.audit(g.screen(sample([1.1, 1.1])), seen)),
                         flags - {"tied_time"})

    def test_canvas_scaling(self):
        # Same normalized vertical change, different canvas aspect ratios.
        for w, h, expected in ((1000, 200, False), (1000, 400, True), (500, 200, True)):
            self.assertEqual(half(sample([0.5, 0.5], [0.4, 0.6],
                                         canvas_width=w, canvas_height=h)), (expected, expected))
        # A scaled 3-4-5 triangle lands exactly on half a pitch.
        self.assertEqual(half(sample([0.2, 0.23], [0.4, 0.6])), (False, False))
        self.assertEqual(half(sample([0.2, 0.231], [0.4, 0.6])), (True, True))
        # Cumulative distance and a bounding box would give different answers.
        self.assertEqual(half(sample([0.5, 0.54, 0.46, 0.5])), (False, False))

    def test_strict_boundaries(self):
        for i, edge in enumerate((0.525, 0.55, 0.6, 0.7)):
            path = g.screen(sample([0.5, edge, 0.5]))
            self.assertEqual(list(g.events(path))[i][1:], (False, False))
            path = g.screen(sample([0.5, 0.8, edge]))
            self.assertEqual(list(g.events(path))[i][1:], (True, False))
        obj = sample([0.5, 0.55, 0.5])
        obj["data"][1]["x"] = D("0.55000000000000000001")
        self.assertEqual(half(obj), (True, False))
        self.assertEqual(bounds(g.screen(sample([0.5, 0.55]))), (False, False, False))
        self.assertEqual(bounds(g.screen(sample([0.5, 0.555, 0.55]))), (False, True, True))
        self.assertEqual(bounds(g.screen(sample([0.5, 0.556, 0.545]))), (True, True, True))

    def test_stream_integrity(self):
        data = b'{"word":null}\n'
        src = {"fixture": ("unused", len(data), hashlib.sha256(data).hexdigest())}
        for payload in (data, data * 2, data[:-1], data.replace(b"word", b"data")):
            stream = io.BytesIO(payload)
            stream.status, stream.url = 200, "https://example.invalid/"
            with patch.object(g, "SOURCES", src), patch.object(g, "urlopen", return_value=stream):
                if payload == data:
                    self.assertEqual(g.scan("fixture", None)[0], {"missing_word": 1})
                else:
                    with self.assertRaises(g.StudyError):
                        g.scan("fixture", None)


class PublishedTables(unittest.TestCase):
    def test_picture(self):
        self.assertEqual((picture.HERE / "home.svg").read_text("utf-8"), picture.svg())

    def test_pinned_aggregates(self):
        sums = {
            "prompts.csv": "c6d8982170bd75e4fb7ed1e4dda41d4d7b5cd0b63784c9c8b31afa1358596df2",
            "paths.csv": "81fe7b13d01cc271d629a2bc7c67860e4f378f062244bf14d0eb5b8664284cd1",
            "counts.csv": "158c36c649c8386a203b7d36d5d3623f6c164f7087513a85145fe4da62b88da2",
            "sensitivity.csv": "af39f983c1fd85a6036131cf228c276d94670c12daf3bf38486ec1692221f7e2",
            "FUTO-LICENSE.txt": "60968505ce2909b45997d104b678eb42474d47174924338cd0fa652abe0fff60",
        }
        for name, expected in sums.items():
            data = (g.HERE / name).read_bytes().replace(b"\r\n", b"\n")
            self.assertEqual(hashlib.sha256(data).hexdigest(), expected, name)

    def test_reconciliation(self):
        prompts = {r["collection"]: r for r in table("prompts.csv")}
        paths = {(r["collection"], r["group"]): r for r in table("paths.csv")}
        stress = {(r["collection"], r["group"]): r for r in table("sensitivity.csv")}
        rows = table("counts.csv")
        self.assertEqual([int(r["records"]) for r in prompts.values()], [49970, 28095])
        self.assertEqual(len(rows), 2 * 4 * 4)
        for source, p in prompts.items():
            self.assertEqual(int(p["records"]), sum(int(p[k]) for k in g.SKIP + g.GROUPS))
            for group in g.GROUPS:
                q, s = paths[source, group], stress[source, group]
                n = int(q["valid"])
                self.assertEqual(p[group], q["candidates"])
                self.assertEqual(n + sum(int(q[k]) for k in g.REJECT), int(q["candidates"]))
                self.assertEqual(int(s["valid"]), n)
                self.assertTrue(all(0 <= int(q[k]) <= n for k in g.FLAGS))
                series = [r for r in rows if r["collection"] == source and r["group"] == group]
                self.assertEqual(tuple(D(r["pitch"]) for r in series), g.PITCHES)
                prev_ever = prev_last = n
                for r in series:
                    ever, last, back = map(int, (r["ever"], r["last"], r["returned"]))
                    self.assertEqual(int(r["valid"]), n)
                    self.assertTrue(0 <= last <= ever <= prev_ever and last <= prev_last)
                    self.assertEqual(ever - last, back)
                    self.assertEqual(r["returned_pct"], f"{100 * D(back) / n:.3f}")
                    prev_ever, prev_last = ever, last
                self.assertEqual(series[1]["returned"], s["returned"])
                self.assertTrue(0 <= int(s["return_low"]) <= int(s["returned"])
                                <= int(s["return_high"]) <= n)


if __name__ == "__main__":
    unittest.main()
