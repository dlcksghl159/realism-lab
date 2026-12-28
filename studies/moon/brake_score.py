"""Validate the landing control and compare the controller to its discrete sums."""

from itertools import product
from math import isclose
import gzip
import json
import sys

from tripod_score import CELLS, FREQUENCIES, HERE, METRICS, summary
from stride_score import load as previous


def validate(c):
    h = c["hz"]
    n = c["ramp"] * h // 30
    m = h // 10
    rise = min(m, n)
    assert c["begin"] == n + 1
    assert c["stopTick"] == max(1, n)
    assert c["full"] == max(1, 2 * n)
    peak = 18 * rise / n if n else 18
    early = peak * (m - max(0, rise - 1) * 0.5) / h * 10
    for k, t in [
        ("coast", 90 * max(0, n - 1) / h),
        ("overrun", 90 * max(0, n - 1) / h),
        ("maximum", peak),
        ("early", early),
        ("end", 10 * peak * m / h),
    ]:
        assert isclose(c[k], t, abs_tol=1e-8), (c, k, t)


def score(raw):
    commands = raw["commands"]
    rows = raw["rows"]

    def path(r):
        return tuple(r[k] for k in ("route", "k", "hz", "offset", "first"))

    control = {path(r): r for r in previous() if r["cadence"] == 15 and r["span"] == 1}
    todo = set(product(range(7), CELLS))
    for r in rows:
        t = path(r)
        todo.remove((r["ramp"], t))
        if not r["ramp"]:
            assert all(
                control[t][key] == r[key] for key in [*METRICS, "outside", "peakTurn", "total"]
            )
    assert not todo
    left = set(product(range(7), FREQUENCIES))
    for c in commands:
        left.remove((c["ramp"], c["hz"]))
        validate(c)
    assert not left
    return compare(rows, commands)


def compare(rows, commands):
    result = []
    for ramp in range(7):
        group = [r for r in rows if r["ramp"] == ramp]
        c = [r for r in commands if r["ramp"] == ramp]
        stats = summary(group)
        stats["outside"] = sum(r["outside"] for r in group)
        stats["turn"] = max(r["peakTurn"] for r in group)
        motion = (
            stats["clean"] == len(group)
            and not stats["outside"]
            and max(stats["knee"][-1], stats["toe"][-1]) < 150
            and stats["turn"] <= 60
        )
        handling = all(r["begin"] * 10 <= r["hz"] and r["coast"] <= 7 + 1e-9 for r in c)
        ext = {}
        for k in ("stopTick", "begin", "full", "coast", "overrun", "maximum", "early", "end"):
            a = [
                round(r[k] * 1000 / r["hz"] if k in ("stopTick", "begin", "full") else r[k], 5)
                for r in c
            ]
            ext[k] = [min(a), max(a)]
        result.append(dict(ramp=ramp, stats=stats, motion=motion, handling=handling, input=ext))
    return result


if __name__ == "__main__":
    data = score(json.loads(gzip.decompress((HERE / "brake-runs.json.gz").read_bytes())))
    expected = (json.dumps(data, indent=2) + "\n").encode()
    target = HERE / "brake.json"
    if "--write" in sys.argv:
        target.write_bytes(expected)
    assert target.read_bytes() == expected
    for r in data:
        s = r["stats"]
        print(
            r["ramp"],
            s["clean"],
            s["clips"],
            s["outside"],
            s["turn"],
            s["knee"][-1],
            s["toe"][-1],
            r["input"]["begin"],
            r["input"]["coast"],
            r["input"]["end"],
            r["motion"],
            r["handling"],
        )
