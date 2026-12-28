"""Measure the solved boots and knee flexion on one matched gait grid."""

from argparse import ArgumentParser
from collections import defaultdict
from math import acos, ceil, cos, degrees, dist, hypot, isfinite, sin
from statistics import median
from struct import Struct

from capture import CACHE, EXAMPLE, HERE, PATHS, RATES, METHODS, read


FLOAT = Struct("<f")


def real(v):
    return FLOAT.unpack(FLOAT.pack(v))[0]


def expected(path, t):
    return {
        "careful": (0.8, 0),
        "walk": (1.65, 0),
        "run": (3.6, 0),
        "vary": (2.05 + 1.19 * sin(2.07 * t), 0),
        "circle": (1.85, 0.91 * t),
        "weave": (2.4, 1.13 * sin(2.3 * t)),
    }[path]


def verify(hz, path, moving, rows):
    x = z = 0.0
    for i, row in enumerate(rows):
        assert row[0] == i and all(map(isfinite, row))
        t = i / hz
        v, yaw = expected(path, t)
        if i:
            step = real(real(v) / hz)
            x = real(x - real(step * real(sin(real(yaw)))))
            z = real(z - real(step * real(cos(real(yaw)))))
        local = (x, z, v, yaw)
        target = (
            (
                1.9 * sin(1.18 * t),
                1.4 * (cos(1.18 * t) - 1),
                cos(0.91 * t),
                sin(0.91 * t),
            )
            if moving
            else (0, 0, 1, 0)
        )
        assert (
            max(abs(a - b) for a, b in zip(row[1:9], target + local, strict=True))
            < 0.00001
        )
        for j in (10, 11, 25):
            assert len(set(row[j::30])) == 1
        for side in range(2):
            f = ((row[10] + 0.5 * side) % 1) / min(0.61, max(0.322, 0.675 - 0.095 * v))
            if min(abs(f - 0.16), abs(f - 0.68)) > 1e-5:
                assert row[11 + 14 * side] == int(0.16 <= f <= 0.68)


def flex(a, b, c):
    one, two, base = dist(a, b), dist(b, c), dist(a, c)
    assert abs(one - 0.414) < 1.0e-5 and abs(two - 0.420) < 1.0e-5
    return degrees(
        acos(min(1, max(-1, (base * base - one * one - two * two) / (2 * one * two))))
    )


def measure(rows, hz, offset):
    intervals = []
    delta = []
    limits = 0
    limited_flat = 0
    for side in (0, 1):
        k = offset + 14 * side
        prev = None
        active = None
        for r in rows:
            planted, limit = r[k : k + 2]
            assert planted in (0, 1) and limit in (0, 1)
            angle = flex(r[k + 2 : k + 5], r[k + 5 : k + 8], r[k + 8 : k + 11])
            if prev is not None:
                delta.append(abs(angle - prev) * hz)
            prev = angle
            limits += int(limit)
            if not planted:
                active = None
                continue
            limited_flat += int(limit)
            wx, y, wz = r[k + 11 : k + 14]
            ox, oz, c, s = r[1:5]
            q = hypot(c, s)
            x, z = wx - ox, wz - oz
            local = ((c * x - s * z) / q, (s * x + c * z) / q)
            if active is None:
                active = dict(
                    foot=side, first=int(r[0]), samples=0, drift=0.0, height=0.0
                )
                mark = local
                intervals.append(active)
            active["drift"] = max(active["drift"], dist(local, mark) * 1000)
            active["height"] = max(active["height"], abs(y) * 1000)
            active["samples"] += 1
    valid = [w for w in intervals if w["samples"] > 1]
    return dict(
        windows=valid,
        isolated=len(intervals) - len(valid),
        knee=delta,
        limits=limits,
        flat=limited_flat,
    )


def score(folder=HERE, game=EXAMPLE):
    results = []
    for hz, path, moving, rows in read(folder, game):
        verify(hz, path, moving, rows)
        reference = None
        for i, m in enumerate(METHODS):
            report = measure(rows, hz, 11 + 30 * i)
            schedule = [
                (w["foot"], w["first"], w["samples"]) for w in report["windows"]
            ]
            if reference is None:
                reference = schedule
            assert schedule == reference
            results.append(dict(hz=hz, path=path, moving=moving, method=m, **report))
    assert len(results) == len(PATHS) * len(RATES) * len(METHODS) * 2
    return results


def p95(a):
    return sorted(a)[ceil(0.95 * len(a)) - 1]


def summarize(runs, paths=PATHS[3:]):
    data = defaultdict(list)
    for r in runs:
        if r["path"] in paths:
            data[r["method"]].append(r)
    ref = [w["drift"] for j in data["stride"] for w in j["windows"]]
    out = {}
    for m, rows in data.items():
        windows = [w for j in rows for w in j["windows"]]
        drift = [w["drift"] for w in windows]
        height = [w["height"] for w in windows]
        knee = {}
        for hz in RATES:
            subset = [v for r in rows if r["hz"] == hz for v in r["knee"]]
            knee[hz] = [p95(subset), max(subset) / hz]
        out[m] = dict(
            contacts=len(drift),
            isolated=sum(j["isolated"] for j in rows),
            drift=[median(drift), p95(drift), max(drift)],
            height=[median(height), p95(height), max(height)],
            worse=sum(a > b for a, b in zip(drift, ref, strict=True)),
            over_mm=sum(a > b + 1 for a, b in zip(drift, ref, strict=True)),
            knee=knee,
            limits=sum(r["limits"] for r in rows),
            flat=sum(r["flat"] for r in rows),
        )
    return out


def report(rows):
    for subset in (PATHS[3:], PATHS[:3]):
        print(*subset)
        data = summarize(rows, subset)
        for m, r in data.items():
            print(
                m,
                r["contacts"],
                r["isolated"],
                "drift",
                *[round(v, 5) for v in r["drift"]],
                "height",
                round(r["height"][-1], 5),
                "limits",
                r["limits"],
                r["flat"],
                "loss",
                r["worse"],
                r["over_mm"],
            )
        for hz in RATES:
            a, b = (data[m]["knee"][hz] for m in ("stride", "deck"))
            print(
                hz,
                "p95 deg/s and max deg/tick",
                *[round(v, 3) for v in a + b],
                "ratio",
                round(b[0] / a[0], 3),
            )


if __name__ == "__main__":
    p = ArgumentParser(description=__doc__)
    p.add_argument("--local", action="store_true")
    p.add_argument("--version", default="current")
    args = p.parse_args()
    if not args.version.replace("-", "").isalnum():
        p.error("expected simple version name")
    project = EXAMPLE if args.version == "current" else HERE / "snapshot" / args.version
    place = (
        CACHE / args.version
        if args.local
        else HERE
        if args.version == "current"
        else project
    )
    report(score(place, project))
