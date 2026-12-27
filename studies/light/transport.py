"""Run the cell-centered motion test or replay its checkpoint ledger with the standard library."""

import argparse
import csv
import io
import itertools
import json
import math
from statistics import mean, median

from data import SNAPSHOT

GRIDS = (64, 128, 256)
STEPS = (12, 48, 144)
PATTERNS = ("soft", "edge", "stripe", "beads")
MOTIONS = ("shift", "twist")
METHODS = ("bilinear", "limited", "raw")
FIELDS = (
    "grid",
    "steps",
    "motion",
    "source",
    "method",
    "quarter",
    "mae",
    "rmse",
    "drift",
    "outside",
    "peak",
)
LEDGER = SNAPSHOT / "transport.csv"
SUMMARY = SNAPSHOT / "transport.json"


def paint(x, y):
    import numpy as np

    def disk(cx, cy):
        return (x - cx) ** 2 + (y - cy) ** 2

    smooth = 0.7 * np.exp(-disk(0.32, -0.23) / 0.048) + 0.29 * np.exp(-disk(-0.35, 0.25) / 0.085)
    slot = (disk(-0.12, 0.36) < 0.316**2) & ((np.abs(x + 0.119) > 0.057) | (y > 0.452))
    stripe = (0.5 + 0.5 * np.sin(86 * x - 39 * y)) * np.exp(-disk(0.358, 0.163) / 0.076)
    drops = [
        np.exp(-disk(0.58 * math.cos(a), 0.58 * math.sin(a)) / r**2)
        for a, r in (
            (0.13, 0.017),
            (1.28, 0.026),
            (2.5, 0.041),
            (3.75, 0.023),
            (4.92, 0.012),
            (5.79, 0.026),
        )
    ]
    return np.stack((smooth, slot, stripe, np.maximum.reduce(drops)))


def departure(x, y, motion, start, end):
    """Coordinates at start for samples located at x,y at end."""
    import numpy as np

    if motion == "shift":
        u, v = x - 0.574 * (end - start), y - 0.306 * (end - start)
        return (u + 1) % 2 - 1, (v + 1) % 2 - 1
    assert motion == "twist"

    def turn(t):
        return 0.0 if t in (0.0, 1.0) else 9.4 * math.sin(math.pi * t)

    angle = (turn(start) - turn(end)) * np.maximum(0.0, 1.0 - x * x - y * y) ** 2
    c, s = np.cos(angle), np.sin(angle)
    return x * c - y * s, x * s + y * c


def case(
    n, count, motion, observe=None, extra=False, patterns=PATTERNS, signal=paint, mapping=departure
):
    import numpy as np
    from bar.advect import Donors, grid, paths, bfecc

    x, y = grid(n)
    ref = signal(x, y)
    plain = limited = raw = ref
    peaks = np.zeros((3, len(patterns)))
    methods = (*METHODS[:2], "bfecc") if extra else METHODS
    for i in range(1, count + 1):
        t0, t1 = (i - 1) / count, i / count
        if motion != "shift" or i == 1:
            back = Donors(*mapping(x, y, motion, t0, t1))
            forward = Donors(*mapping(x, y, motion, t1, t0))
        plain = back.fetch(plain)
        limited = paths(limited, back, forward)[0]
        if extra:
            raw = bfecc(raw, back, forward)
        else:
            estimate = back.fetch(raw)
            raw = estimate + 0.5 * (raw - forward.fetch(estimate))
        for j, arr in enumerate((plain, limited, raw)):
            peaks[j] = np.maximum(
                peaks[j], np.maximum(-arr.min(axis=(1, 2)), arr.max(axis=(1, 2)) - 1.0)
            )
        if (4 * i) % count:
            continue
        q = (4 * i) // count
        truth = signal(*mapping(x, y, motion, 0.0, t1))
        if observe is not None:
            observe(q, truth, plain, limited, raw)
        for j, (method, data) in enumerate(zip(methods, (plain, limited, raw))):
            for k, name in enumerate(patterns):
                diff = data[k] - truth[k]
                excursion = (data[k] < 0) | (data[k] > 1)
                row = (
                    n,
                    count,
                    motion,
                    name,
                    method,
                    q,
                    np.mean(np.abs(diff)),
                    np.sqrt(np.mean(diff**2)),
                    np.abs(np.mean(diff)),
                    np.mean(excursion),
                    peaks[j, k],
                )
                yield dict(zip(FIELDS, row))


def run():
    rows = []
    for n, count, motion in itertools.product(GRIDS, STEPS, MOTIONS):
        rows.extend(case(n, count, motion))
        print("Transport", n, count, motion, flush=True)
    content = io.StringIO()
    w = csv.DictWriter(content, FIELDS, lineterminator="\n")
    w.writeheader()
    w.writerows(rows)
    LEDGER.write_bytes(content.getvalue().encode("ascii"))


def rounded(x):
    if isinstance(x, dict):
        return {k: rounded(v) for k, v in x.items()}
    if isinstance(x, float):
        return round(x, 12)
    return x


def report(
    ledger=LEDGER,
    levels=(GRIDS, STEPS, MOTIONS, PATTERNS),
    methods=METHODS,
    target="limited",
    baseline="bilinear",
):
    with ledger.open(encoding="ascii", newline="") as f:
        rows = list(csv.DictReader(f))
    assert len(rows) == 72 * 3 * 4 and list(rows[0]) == list(FIELDS)
    cells = {}
    for r in rows:
        n, num, w, s, k, q = (
            int(r["grid"]),
            int(r["steps"]),
            r["motion"],
            r["source"],
            r["method"],
            int(r["quarter"]),
        )
        key = n, num, w, s, k, q
        assert key not in cells
        data = {j: float(r[j]) for j in FIELDS[6:]}
        assert all(v >= 0 and math.isfinite(v) for v in data.values())
        assert data["mae"] <= data["rmse"] + 1.0e-14 and data["drift"] <= data["mae"] + 1.0e-14
        assert data["outside"] <= 1 and data["mae"] <= 1 + data["peak"]
        cells[key] = data
    keys = list(itertools.product(*levels))

    def state(key, k):
        steps = [cells[key + (k, q)] for q in range(1, 5)]
        assert [v["peak"] for v in steps] == sorted(v["peak"] for v in steps)
        return {
            **{m: mean(v[m] for v in steps) for m in ("mae", "rmse", "drift", "outside")},
            "peak": steps[-1]["peak"],
            "end": steps[-1]["mae"],
        }

    summary = {key: {k: state(key, k) for k in methods} for key in keys}

    def score(keys, k):
        delta = {v: 1 - summary[v][k]["mae"] / summary[v][baseline]["mae"] for v in keys}
        lowest = min(keys, key=lambda v: delta[v])
        return dict(
            cases=len(keys),
            wins=sum(x > 0 for x in delta.values()),
            wins_end=sum(summary[v][k]["end"] < summary[v][baseline]["end"] for v in keys),
            median_gain=median(delta.values()),
            worst="/".join(map(str, lowest)),
            min_gain=delta[lowest],
            worst_pair={m: summary[lowest][m]["mae"] for m in (baseline, k)},
            mean_outside=mean(summary[v][k]["outside"] for v in keys),
            peak=max(summary[v][k]["peak"] for v in keys),
            medians={
                m: median(summary[v][k][m] for v in keys) for m in ("mae", "rmse", "drift", "end")
            },
        )

    total = {k: score(keys, k) for k in methods}
    d = total[target]
    met = d["wins"] >= 48 and d["median_gain"] >= 0.15 and d["peak"] <= 1.0e-12
    groups = {
        f"{name}/{item}": score([v for v in keys if v[j] == item], target)
        for j, (name, items) in enumerate(zip(FIELDS, levels))
        for item in items
    }
    return rounded(dict(passed=met, main=total, groups=groups))


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--run", action="store_true")
    a = p.parse_args()
    if a.run:
        run()
    outcome = report()
    if a.run:
        SUMMARY.write_bytes((json.dumps(outcome, indent=2) + "\n").encode())
    assert outcome == json.loads(SUMMARY.read_bytes())
    print("Meets declared rule:", outcome["passed"])
    print(outcome["main"])
