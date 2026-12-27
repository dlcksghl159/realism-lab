"""Exact integer-time cross-check of every paired group in delivery-plan.md."""

import argparse
from bisect import bisect_left
from collections import Counter, defaultdict
from gzip import decompress
from itertools import product
import json
from math import isclose
from pathlib import Path

HERE = Path(__file__).resolve().parent
LOCAL = HERE.parents[1] / ".local/route"
SECOND = 144000  # divisible by 1000, 120 * 16 and every render rate
MS = SECOND // 1000
STEP = SECOND // 120
METHODS = ("state", "receipt", "timestamp")
FIELDS = (
    "correct",
    "reject",
    "wrong",
    "lost",
    "extra",
    "downLate",
    "upLate",
    "acceptedLate",
    "missedEdge",
)
GRID = {
    "rate": (24, 30, 60, 90, 120, 144),
    "hitch": (False, True),
    "hold": (2, 12, 40, 90, 180),
    "delay": (0, 5, 20, 60),
}


def frames(rate, hitch):
    base = range(0, 2 * SECOND + 1, SECOND // rate)
    if not hitch:
        return base
    a, b = 955 * MS, 1045 * MS
    return sorted([f for f in base if f < a or f > b] + [a, b])


def impulse(ledge, tick):
    if tick is None:
        return None
    if ledge:
        return tick if tick <= 130 else None
    return max(tick, 120) if tick >= 108 else None


def predict(group, examples):
    schedule = frames(group["rate"], group["hitch"])
    method = group["method"]
    delay = group["delay"] * MS
    scores = dict.fromkeys(FIELDS, 0)
    for n, j in product(range(102, 139), range(8)):
        press = n * STEP - (2 * j + 1) * (STEP // 16)
        up = press + group["hold"] * MS
        i = bisect_left(schedule, press + delay)
        frame = schedule[i]
        prior = schedule[i - 1] // STEP
        missed = method == "state" and up + delay <= frame
        down_late = up_late = False
        if method == "timestamp":
            due = max(n, prior)
            down_late = n < prior
            last = schedule[bisect_left(schedule, up + delay) - 1] // STEP
            up_late = (up + STEP - 1) // STEP < last
        else:
            due = None if missed else (frame + STEP - 1) // STEP
        for ledge in (True, False):
            goal, actual = impulse(ledge, n), impulse(ledge, due)
            if actual == goal:
                result = "reject" if goal is None else "correct"
            else:
                result = (
                    "lost" if actual is None else "extra" if goal is None else "wrong"
                )
                key = method + ("-delayed-" if delay else "-immediate-") + result
                ex = dict(
                    group,
                    kind="ledge" if ledge else "landing",
                    n=n,
                    j=j,
                    press=press / MS,
                    goal=goal,
                    actual=actual,
                    frame=None if missed else frame / MS,
                    acceptedAt=None if missed else prior,
                    downLate=int(down_late),
                    upLate=int(up_late),
                )
                del ex["method"]
                # The JS sweep visits all ledge trials before all landing trials.
                order = (not ledge, n, j)
                if key not in examples or (
                    examples[key][0] == group and order < examples[key][1]
                ):
                    examples[key] = group, order, ex
            scores[result] += 1
            scores["missedEdge"] += missed
            scores["downLate"] += down_late
            scores["upLate"] += up_late
            scores["acceptedLate"] += down_late and result == "correct"
    return scores


def verify(path, detail=False):
    data = json.loads(decompress(path.read_bytes()))
    records = iter(data["runs"])
    examples = {}
    totals = defaultdict(Counter)
    regressions = []
    for keys in product(*GRID.values()):
        group = dict(zip(GRID, keys))
        paired = {}
        for method in METHODS:
            point = dict(group, method=method)
            scores = predict(point, examples)
            row = next(records)
            if row != dict(point, **scores):
                raise ValueError((row, point, scores))
            paired[method] = scores
            for key in ("all", *GRID):
                totals[key, group.get(key), method].update(scores)
            if method == "timestamp" and not point["delay"]:
                assert scores["correct"] == 480 and scores["reject"] == 112
        if worse(paired["timestamp"], paired["receipt"]):
            regressions.append(group)
    assert next(records, None) is None
    assert examples.keys() == data["examples"].keys()
    for key, (_, _, ex) in examples.items():
        js = data["examples"][key]
        assert js.keys() == ex.keys()
        for k, v in ex.items():
            if k in {"press", "frame"} and v is not None:
                assert isclose(js[k], v, rel_tol=0, abs_tol=1e-9)
            else:
                assert js[k] == v
    for delay in GRID["delay"]:
        assert not worse(
            totals["delay", delay, "timestamp"], totals["delay", delay, "receipt"]
        )
    print("Verified 720 groups of 592 decisions and", len(examples), "first failures")
    print(
        "Timestamp regressions against receipt in full cells", len(regressions), "/ 240"
    )
    if detail:
        print("group | value | method |", " ".join(FIELDS))
        for (key, v, method), row in totals.items():
            print(key, v, method, *(row[k] for k in FIELDS))
        for group in regressions:
            print("worse", group)


def worse(a, b):
    return (
        a["lost"] + a["extra"] > b["lost"] + b["extra"] or a["correct"] < b["correct"]
    )


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--local", action="store_true", help="Also check a fresh Node run"
    )
    parser.add_argument(
        "--detail", action="store_true", help="Print all one-way breakdowns"
    )
    args = parser.parse_args()
    report = HERE / "delivery.json.gz"
    verify(report, args.detail)
    if args.local:
        fresh = LOCAL / report.name
        verify(fresh)
        assert json.loads(decompress(fresh.read_bytes())) == json.loads(
            decompress(report.read_bytes())
        )
