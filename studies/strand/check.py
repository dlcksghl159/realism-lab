"""Recheck the paired rows, an independent numeric trajectory and local cost summaries."""

import itertools
import json
from math import cos, dist, exp, isclose, pi, sin, sqrt
from pathlib import Path
from statistics import mean, median

HERE = Path(__file__).resolve().parent


def replay(steps, passes, mode="curve"):
    # Independent scalar-vector implementation of the 12-link 3D test.
    # Compare only display samples. The fine reference has the same 60 Hz observations.
    masses = [0] + [0.01] * 11 + [0.035]
    weights = [0] + [1 / x for x in masses[1:]]
    pos = [[0, -0.06 * i, 0] for i in range(13)]
    vel = [[0] * 3 for _ in pos]
    h = 1 / (60 * steps)
    alpha = 0.004 / (h * h)
    damping = exp(-1.7 * h)

    def anchor(t):
        a = 2 * pi * min(1, t / 1.2)
        return [
            0.22 * (1 - cos(a)),
            0.028 * (1 - cos(2 * a)),
            0.105 * sin(a) * (1 - cos(a)),
        ]

    out = []
    for k in range(120):
        start, end = anchor(k / 60), anchor((k + 1) / 60)
        for inner in range(1, steps + 1):
            f = inner / steps
            if mode == "held":
                root = end
            elif mode == "linear":
                root = [a + f * (b - a) for a, b in zip(start, end)]
            else:
                root = anchor((k + f) / 60)
            old = pos
            pos = [root.copy()] + [
                [
                    x + h * damping * v + h * h * g
                    for x, v, g in zip(p, u, (0, -9.81, 0))
                ]
                for p, u in zip(pos[1:], vel[1:])
            ]
            total = [0.0] * 12
            for _ in range(passes):
                for j in range(12):
                    a = pos[j]
                    b = pos[j + 1]
                    r = dist(a, b)
                    dl = (0.06 - r - alpha * total[j]) / (
                        weights[j] + weights[j + 1] + alpha
                    )
                    for m in range(3):
                        shift = (b[m] - a[m]) * dl / r
                        a[m] -= weights[j] * shift
                        b[m] += weights[j + 1] * shift
                    total[j] += dl
            vel = [[(x - y) / h for x, y in zip(p, q)] for p, q in zip(pos, old)]
        strain = max(abs(dist(a, b) / 0.06 - 1) for a, b in zip(pos, pos[1:]))
        out.append((pos[-1], strain))
    return out


def independent(row):
    ref = replay(32, 12)
    for key, s, p in [
        ("s1", 1, 6),
        ("s2", 2, 3),
        ("s3", 3, 2),
        ("s6", 6, 1),
        ("p12", 1, 12),
        ("held", 6, 1),
        ("linear", 6, 1),
    ]:
        samples = replay(s, p, key)
        offsets = [1000 * dist(v[0], r[0]) for v, r in zip(samples, ref)]
        a = row[key]
        peak = 100 * max(s[1] for s in samples)
        for k, actual in [
            ("peakStrainPercent", peak),
            ("peakTipMm", max(offsets)),
            ("rmsTipMm", sqrt(mean(v * v for v in offsets))),
        ]:
            assert isclose(a[k], actual, abs_tol=1e-5), (key, k, a[k], actual)


def verify_cost():
    data = json.loads((HERE / "cost.json").read_bytes())
    config = data["config"]
    assert (config["trials"], config["slots"], config["frames"]) == (32, 16, 120)
    rows, stats = data["rows"], data["stats"]
    assert len(rows) == 32 and len(stats) == 8
    for r in rows:
        assert sorted(r["order"]) == sorted(stats)
    for k in stats:
        assert all(sum(r["order"][i] == k for r in rows) == 4 for i in range(8))
        us = sorted(r[k] * 1000 / (16 * 120) for r in rows)
        assert us[0] > 0
        for x, y in zip(stats[k], [us[3], median(us), us[28]], strict=True):
            assert abs(x - y) <= 5.01e-5
    assert (
        stats["s1p6"][1] == 2.3416
        and stats["s1p12"][1] == 4.4879
        and stats["s6p1"][1] == 4.5378
    )
    assert round(median(r["s6p1"] / r["s1p6"] for r in rows), 3) == 1.958


def main():
    data = json.loads((HERE / "results.json").read_bytes())
    rows = data["cases"]
    assert len(rows) == 24
    assert [(r["d"], r["n"], r["compliance"], r["hz"]) for r in rows] == list(
        itertools.product([2, 3], [6, 12], [0, 0.004], [30, 60, 120])
    )
    for key, v in dict(
        s1=90.060,
        s2=52.203,
        s3=37.049,
        s6=21.521,
        p12=65.928,
        held=27.566,
        linear=21.727,
    ).items():
        assert round(mean(r[key]["rmsTipMm"] for r in rows), 3) == v
    for k in ("s1", "p12"):
        assert all(r["s6"]["rmsTipMm"] < r[k]["rmsTipMm"] for r in rows)
    assert all(r["rmsFiner6"] < r["rmsFiner1"] for r in rows)
    assert (
        sum(r["s6"]["peakStrainPercent"] > r["s1"]["peakStrainPercent"] for r in rows)
        == 6
    )
    assert sum(r["linear"]["rmsTipMm"] < r["held"]["rmsTipMm"] for r in rows) == 22
    assert max(r["checkFiner"]["rmsTipMm"] for r in rows) < 1.724
    assert data["jump"]["unhandled"] == dict(
        tipDisplacementM=1.780386, peakTipMps=44.232705
    )
    assert data["jump"]["translated"] == dict(tipDisplacementM=0, peakTipMps=2.03081)
    independent(rows[22])
    verify_cost()
    print("24 paths, independent 3D replay at 60 Hz, 32 timing blocks checked.")


if __name__ == "__main__":
    main()
