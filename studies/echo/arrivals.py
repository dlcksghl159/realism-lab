"""Check receivers against the independent aperture model. Run from any directory."""

import argparse
from collections import Counter, defaultdict
from gzip import compress, decompress
from hashlib import sha256
from itertools import product
import json
from math import atan2, ceil, degrees
from pathlib import Path
from statistics import fmean
import subprocess

from apertures import EPS, STOPS, MARGINS, length, reference, sample, valid

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
CAPTURE = HERE / "arrivals.json.gz"
SCORE = HERE / "arrivals.json"


def bearing(path):
    (x, z), (u, v) = path[:2]
    return degrees(atan2(v - z, u - x))


def sign(v):
    return int(v > 0) - int(v < 0)


class Table:
    def __init__(self):
        self.angle = []
        self.extra_length = []
        self.worst = {}
        self.side = 0
        self.events = [[0, 0, 0] for _ in MARGINS]
        self.count = 0

    def add(self, plan, expected, optima, points):
        self.count += 1
        span = length(points) if points else float("inf")
        for i, margin in enumerate(MARGINS):
            limit = len(plan) * 4000 + margin * 1000 + EPS
            want, have = expected <= limit, span <= limit
            self.events[i][0] += int(want)
            self.events[i][1] += int(want and not have)
            self.events[i][2] += int(not want and have)
        if not points:
            return
        a = bearing(points)
        delta, best = min((abs(a - bearing(other)), other) for other in optima)
        self.side += not any(sign(a) == sign(bearing(p)) for p in optima)
        if not self.worst or self.worst["angle"] < delta:
            self.worst = dict(plan=plan, angle=delta, example=points, reference=best)
        self.angle.append(delta)
        self.extra_length.append(abs(span - expected))

    @staticmethod
    def stats(values):
        return [
            round(x, 8)
            for x in (
                fmean(values),
                sorted(values)[ceil(len(values) * 0.95) - 1],
                max(values),
            )
        ]

    def summary(self):
        return dict(
            paths=self.count,
            returned=len(self.angle),
            degrees=self.stats(self.angle),
            mm=self.stats(self.extra_length),
            over_15=sum(x > 15 for x in self.angle),
            wrong_side=self.side,
            events=self.events,
            worst=self.worst,
        )


def score(data):
    tables = defaultdict(lambda: defaultdict(Table))
    counts = Counter()
    by_layout = {}
    example = None
    split = None
    assert [s[0] for s in data] == [
        "".join(v) for n in range(1, 5) for v in product("LRWD", repeat=n)
    ]
    for plan, rows, pairs, doors in data:
        n = len(plan)
        local = Counter()
        for k, num in zip(
            ["close_tests", "stale", "sealed", "reopened"], doors, strict=True
        ):
            local[k] += num
        assert (
            doors[0] == doors[1] == doors[3] == (200 if n == 2 else 0) and not doors[2]
        )
        for (z, t), (forward, reverse, bits) in zip(
            product(STOPS, repeat=2), rows, strict=True
        ):
            a, b = (2000, z), (2000 + n * 4000, t)
            span, best = reference(plan, a, b)
            ray = (a, b)
            clear = valid(plan, ray)
            path = (a, *map(tuple, forward), b)
            returned = (a, *map(tuple, reverse[::-1]), b)
            for p in (path, returned):
                assert valid(plan, p) and abs(length(p) - span) < 0.001, (
                    plan,
                    p,
                    best,
                    length(p),
                    span,
                )
                assert min(abs(bearing(p) - bearing(q)) for q in best) < 0.001, (
                    plan,
                    p,
                    best,
                )
            assert clear == (not forward)
            assert bits == sum(
                1 << j
                for j, m in enumerate(MARGINS)
                if span <= n * 4000 + 1000 * m + EPS
            )
            local["paths"] += 1
            local["clear"] += int(clear)
            local["ties"] += int(len(best) > 1)
            if abs(bearing(path) - bearing(returned)) > 0.001:
                local["reversal"] += 1
                local["reversal_ties"] += int(len(best) > 1)
                if split is None:
                    split = dict(plan=plan, forward=path, reverse=returned)
            methods = {"radius": ray, "ray": ray if clear else None, "corners": path}
            previous = float("inf")
            for k in (1, 3, 5):
                p = sample(plan, a, b, k)
                assert valid(plan, p) and span - EPS <= length(p) <= previous + EPS
                previous = length(p)
                methods[str(k)] = p
            for key, p in methods.items():
                for table in ("all", str(n)):
                    tables[table][key].add(plan, span, best, p)

        for z, m, q in pairs:
            assert m[1] == q[1] and m[0] < q[0] and m[2][0] != q[2][0]
            assert m[2][0] == [2000 + 4000 * n, m[0]] and q[2][0] == [
                2000 + 4000 * n,
                q[0],
            ]
            local["pairs"] += 1
            for i, name in enumerate(("goal", "pan", "caption")):
                local["measured_" + name] += int(m[1][i] != q[1][i])
                local["leaked_" + name] += int(m[2][i] != q[2][i])
            if m[2][2] == q[2][2] and example is None:
                example = dict(plan=plan, z=z, low=m, high=q)
        counts.update(local)
        by_layout.setdefault(str(n), Counter()).update(local)
    assert counts["paths"] == 34000 and counts["pairs"] > 0
    return dict(
        counts=counts,
        by_walls=by_layout,
        example=example,
        split=split,
        methods={
            k: {i: t.summary() for i, t in group.items()} for k, group in tables.items()
        },
    )


def run():
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument(
        "--archive", action="store_true", help="Use recorded JavaScript answers"
    )
    mode.add_argument("--write", action="store_true")
    args = parser.parse_args()
    if not __debug__:
        raise ValueError("Assertions are required")
    if args.archive:
        raw = decompress(CAPTURE.read_bytes())
    else:
        raw = subprocess.check_output(["node", str(HERE / "measure.mjs")], cwd=ROOT)
        if not args.write:
            assert raw == decompress(CAPTURE.read_bytes())
    report = score(json.loads(raw))
    report["observations_sha256"] = sha256(raw).hexdigest()
    final = (
        json.dumps(report, sort_keys=True, indent=2, allow_nan=False) + "\n"
    ).encode()
    if args.write:
        SCORE.write_bytes(final)
        CAPTURE.write_bytes(compress(raw, compresslevel=9, mtime=0))
    assert final == SCORE.read_bytes()
    print(dict(report["counts"]))
    for k, row in report["methods"]["all"].items():
        print(
            k,
            row["returned"],
            row["degrees"],
            row["over_15"],
            row["wrong_side"],
            [sum(x) for x in zip(*row["events"])],
        )


if __name__ == "__main__":
    run()
