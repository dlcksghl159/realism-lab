"""Replay the search and the two-window experiment offline. Writes nothing."""

from fractions import Fraction as F
from hashlib import sha256
from itertools import chain, combinations, combinations_with_replacement, pairwise, product
from math import ceil, floor
import sys
from xml.etree import ElementTree

if __name__ == "__main__":
    # Set this before local imports to keep the command read-only.
    sys.dont_write_bytecode = True

import depth
import ranking
import view
from extract import HERE
from figure import diagram
from runs import compare, require


def saved(name):
    return (HERE / name).read_text("utf8")


def verify_reading():
    # Check the design and the supplied measurements, with line endings normalized.
    digests = {
        "plan.md": "252fd1792042c943379d7e187d3c3fd4b9adecc9c2babe03ff6cac3d2bf51bbd",
        "frame.tsv": "4b49b4a46c7b92414b5019042ad273db1de658d93c8406bdc5c6c54d2a4e9bd4",
        "features.tsv": "f8f1e085d07146c47b3cf90415b498b1207dfecbd2b57fa4769f0a3ae39ddbe6",
        "pairs.tsv": "c8b878cf3ccb61158b654e9e04f066b6d8caf476fc983f957d94f9f1584ee8be",
    }
    for name, expected in digests.items():
        require(sha256(saved(name).encode()).hexdigest() == expected, f"Changed input {name}")
    table = ranking.read()
    require(len(table) == 13 and len(saved("frame.tsv").splitlines()) == 24, "Reading frame")
    require(ranking.ledger(table) == saved("ledger.md"), "Changed retrieval ledger")
    require(not any(r["full"] for rs in table.values() for r in rs.values()), "Full cycle match")
    require(sum(r["at1200"] > 0 for rs in table.values() for r in rs.values()) == 30, "Pair count")
    means = []
    for route in ranking.ROUTES:
        means.append(ranking.totals(table, route, 1200, 1)[0])
        for rs in table.values():
            for k in (1, 2):
                # Explicitly list every possible top-k set to check the tie formula.
                fixed, tied, n = ranking.picks(rs, route, k)
                outcomes = [
                    any(rs[j]["at1200"] for j in fixed + extra) for extra in combinations(tied, n)
                ]
                require(
                    ranking.credit(rs, route, 1200, k) == F(sum(outcomes), len(outcomes)),
                    "Tie accounting",
                )
    require(means == [F(11, 2), F(5, 2), 3, 2, F(5, 2)], "First-choice averages")
    return means


def verify_runs():
    # A matching run of one unit needs room for two internal changes.
    require(compare((1, 2), (1, 3), (1, 2, 4, 5)) == (0, 0, 1, 1, 0), "Strict boundary cases")
    require(compare((1, 2, 2, 1), (2, 1, 1, 2), (3,)) == (1, 0), "Same up to rotation")
    require(compare((1, 2), (1, 2, 1, 2), (3,)) == (1, 0), "Same up to repetition")
    require(compare((1, 2), (2, 1), (3,)) == (0, 0), "Opposite state")
    signals = [p for n in (2, 4) for p in product((1, 2, 3), repeat=n)]
    count = 0
    for a, b in combinations_with_replacement(signals, 2):
        compare(a, b, tuple(range(1, 11)))
        count += 1
    return count


def masks(w, s, end):
    return (1 << w) - 1 | ((1 << (end - s)) - 1) << s


def pictures(stream):
    # 432 frames cover even the last aperture at the slowest tested projection.
    return [
        sum(int(stream[(i + t) % len(stream)]) << t for t in range(432)) for i in range(len(stream))
    ]


def verify_display(left, right):
    require(saved("frames.tsv") == view.tsv(), "Changed phase counts")
    require(saved("windows.svg") == diagram(), "Changed diagram")
    ElementTree.fromstring(saved("windows.svg"))
    for depth_m, pixels in product((None, 4, 8, 16), view.VIEWS.values()):
        intervals = view.expose(pixels, depth_m)
        visible = [t for start, end in intervals for t in range(start, end)]
        u = F(100, 60) if depth_m is None else F(800, depth_m * 60)
        require(
            visible == [t for t in range(432) if any(lo <= u * t < hi for lo, hi in pixels)],
            "Frame boundary",
        )
        mask = sum(1 << t for t in visible)
        same = {
            (i, j) for i, a in enumerate(left) for j, b in enumerate(right) if not (a ^ b) & mask
        }
        active = {
            (i, j)
            for i, j in same
            if any(
                sum((left[i] >> t ^ left[i] >> (t + 1)) & 1 for t in range(lo, hi - 1)) >= 2
                for lo, hi in intervals
            )
        }
        result = view.measure(depth.X, depth.Y, intervals)
        for pairs, count_a, count_b in (
            (same, result.left, result.right),
            (active, result.busy_left, result.busy_right),
        ):
            require(
                (count_a, count_b) == (len({i for i, _ in pairs}), len({j for _, j in pairs})),
                "Independent phase counts",
            )
        require(result.locked == sum(i == j for i, j in same), "Common clock")
        require((result.witness in (active or same)) if same else result.witness is None, "Witness")
        if depth_m == 8:
            require(intervals == view.expose(pixels, None), "Matched projections")
    require(
        view.measure("0", "00", ((0, 3),)) == view.Matches(1, 2, 0, 0, 2, (0, 0)),
        "Held-state control",
    )
    require(view.measure("01", "10", ((0, 1), (2, 3))).busy_left == 0, "Changes across gap")
    require(
        view.whole_match("01", "1010") and not view.whole_match(depth.X, depth.Y), "Full loop check"
    )
    windows = ((0, 72), (96, 168))
    pair = view.measure(depth.X, depth.Y, windows).witness
    require(pair == (54, 54), "Illustrated starts")
    require(
        view.hidden_difference(depth.X, depth.Y, windows, pair) == (78, 84),
        "First covered difference",
    )
    revised = view.measure(depth.X, depth.Y, ((0, 72), (78, 84), (96, 168)))
    require(
        (revised.left, revised.right, revised.locked) == (2, 2, 1),
        "One repaired pair still leaves other matches",
    )


def cuts(pitch):
    """Second proof for the surviving spacings at 2 m/s.

    The order of fractional edge locations can change only at a crossing.
    Check each crossing and each intervening open interval. At fixed slope
    the frame cuts change at fractional edge locations, including equality.
    """
    edges = (0, 120, pitch, pitch + 120)
    low, high = F(3, 10), F(6, 5)
    events = {low, high}
    for x, y in combinations(edges, 2):
        d = y - x
        events.update(F(i, d) for i in range(ceil(d * low), floor(d * high) + 1))
    for slope in chain(events, ((a + b) / 2 for a, b in pairwise(sorted(events)))):
        at = [slope * edge for edge in edges]
        for phase in {u % 1 for u in at}:
            yield tuple(ceil(t - phase) for t in at[1:])


def verify_sweep(left, right):
    survived = []
    rejected = 0
    for speed, pitch, result in depth.sweep():
        if result is None:
            survived.append((speed, pitch))
            continue
        # A common starting phase suffices for every rejection, even though
        # the search allows separate phases. Recheck the two witness families.
        z = F(4) if pitch < 146 else F(400 * 96, 60 * pitch) * speed
        phase = F(19, 20)
        q = 60 * z / (400 * speed)
        frame_cuts = [ceil(x * q - phase) for x in (120, pitch, pitch + 120)]
        depth.verify(pitch, speed, (z, phase, 54, 54, *frame_cuts))
        rejected += 1
    require(survived == [(2, 144), (2, 145)] and rejected == 240, "Depth or speed sweep")
    cells = []
    for _, pitch in survived:
        cases = set(cuts(pitch))
        for w, s, end in cases:
            mask = masks(w, s, end)
            require(
                {u & mask for u in left}.isdisjoint(v & mask for v in right),
                "Unexpected collision in independent camera partition",
            )
        cells.append(len(cases))
        # Follow-up after the sweep. In one realisable view the last admitted
        # frame carries the complete difference for this particular pair.
        endpoints = tuple(ceil(F(3, 10) * x - F(19, 20)) for x in (120, pitch, pitch + 120))
        require(endpoints == (36, 43, 79) and endpoints in cases, "One-frame setup")
        require(((left[54] ^ right[54]) & masks(*endpoints)) == 1 << 78, "One-frame margin")
        less = view.measure(depth.X, depth.Y, ((0, 36), (43, 78)))
        require((less.left, less.right, less.locked) == (2, 2, 1), "Missing last sample")
    return cells


def main():
    means = verify_reading()
    tests = verify_runs()
    a, b = pictures(depth.X), pictures(depth.Y)
    verify_display(a, b)
    cases = verify_sweep(a, b)
    print("13 examples, 78 saved pair measurements, average hits", *means)
    print(tests, "original cycle pairs at ten durations, both methods agree")
    print("16 camera cases and diagram match. Independent cut counts for 144 and 145 px", *cases)


if __name__ == "__main__":
    main()
