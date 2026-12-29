"""Read back a balanced capture log. No third-party packages."""

from argparse import ArgumentParser
from collections import Counter, defaultdict
import csv
from itertools import pairwise
from pathlib import Path
import math

HERE = Path(__file__).resolve().parent
METRICS = ("color", "id", "read", "sync", "png", "observed", "later", "fetch")
ARMS = [(k, d) for k in ("canvas", "direct", "bitmap", "pack") for d in (0, 1)]


def quantile(xs, q):
    return sorted(xs)[math.ceil(q * len(xs)) - 1]


def timings(path, show=False):
    rows = defaultdict(dict)
    with path.open(encoding="utf8") as f:
        for r in csv.DictReader(f):
            arm = (r["arm"], int(r["deferred"]))
            width, height, block, slot = map(
                int, (r["width"], r["height"], r["block"], r["slot"])
            )
            bucket = rows[(width, height, block)]
            assert arm not in bucket and slot in range(8)
            assert int(r["clock_ms"]) == 168 + 267 * max(0, block)
            assert int(r["different"]) == 0
            ms = {k: float(r[k + "_ms"]) for k in METRICS}
            assert all(0 <= v < 9000 for v in ms.values())
            assert ms["color"] + ms["id"] + ms["read"] <= ms["sync"] + 0.031
            assert ms["sync"] <= ms["png"] <= ms["observed"]
            if not arm[1]:
                assert ms["fetch"] == 0
            bucket[arm] = dict(slot=slot, headline=r["headline"], **ms)
    assert len(rows) == 3 * 48
    for (width, height, block), values in rows.items():
        assert len({r["headline"] for r in values.values()}) == 1
        assert sorted(r["slot"] for r in values.values()) == list(range(8))
        assert set(values) == set(ARMS)
    result = {}
    for w, h in ((640, 360), (1440, 900), (1920, 1080)):
        warm = [rows[w, h, i] for i in range(-8, 0)]
        blocks = [rows[w, h, i] for i in range(40)]
        for sequence in (warm, blocks):
            for arm in ARMS:
                assert set(
                    Counter(block[arm]["slot"] for block in sequence).values()
                ) == {len(sequence) // 8}
            transitions = Counter(
                pair
                for block in sequence
                for pair in pairwise(sorted(block, key=lambda a: block[a]["slot"]))
            )
            assert len(transitions) == 56 and set(transitions.values()) == {
                len(sequence) // 8
            }
        if show:
            print(w, h, "first", min(warm[0].values(), key=lambda d: d["slot"])["sync"])
        for arm in ARMS:
            values = {m: [block[arm][m] for block in blocks] for m in METRICS}
            result[w, arm] = {
                m: [quantile(v, q) for q in (0.5, 0.95)] for m, v in values.items()
            }
            if show:
                print(
                    *arm,
                    " ".join(
                        f"{m} {xs[0]}/{xs[1]}"
                        for m, xs in result[w, arm].items()
                        if m in ("sync", "png", "observed", "fetch")
                    ),
                )
        for metric in ("sync", "observed", "png"):
            saves = [d["bitmap", 0][metric] - d["bitmap", 1][metric] for d in blocks]
            if show:
                print(
                    metric,
                    "pairs lower after defer",
                    sum(x > 0 for x in saves),
                    "median saving",
                    round(quantile(saves, 0.5), 2),
                )
    return result


def photos(path, show=False):
    with path.open(encoding="utf8") as f:
        data = list(csv.DictReader(f))
    assert len(data) == 54
    assert {r["case"] for r in data} == {
        "profile",
        "blink",
        "open",
        "underwater",
        "clear",
        "landing",
        "crop",
        "turn",
        "rotate",
    }
    assert len({(r["case"], r["width"], r["order"]) for r in data}) == 54
    for r in data:
        w, h = int(r["width"]), int(r["height"])
        assert (w, h) in [(640, 360), (1440, 900), (390, 844)]
        assert r["order"] in ("input first", "shutter first")
        assert int(r["a_error"]) == int(r["b_error"]) == 0
        change = int(r["different_pixels"])
        if r["case"] == "rotate":
            assert change == -1
        else:
            assert 0 < change <= w * h
        assert r["eye_in"] == "1" and 0 <= float(r["x"]) < w and 0 <= float(r["y"]) < h
        if r["case"] in ("underwater", "blink"):
            assert int(r["eye_pixels"]) == 0
        else:
            assert int(r["eye_pixels"]) > 0
        if r["case"] == "open":
            assert int(r["tip_l"]) > 0 or int(r["tip_r"]) > 0
    label = sum(r["a"] != r["b"] for r in data)
    if show:
        print("different decisions", label, "of", len(data))
    return label


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--timings", type=Path, default=HERE / "paired.csv")
    parser.add_argument("--photos", type=Path, default=HERE / "shutter.csv")
    args = parser.parse_args()
    timings(args.timings, True)
    photos(args.photos, True)
