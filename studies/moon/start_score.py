"""Check cold process starts, beat gaps and early or late progress."""

from gzip import decompress
from itertools import pairwise, product
import json
from pathlib import Path
import re
from statistics import median
import sys

HERE = Path(__file__).resolve().parent
ORDERS = ["ABDC", "BCAD", "CDBA", "DACB"]
MODES = ("west", "title")


def verify_pause(data):
    assert [(r["lag"], r["fixed"]) for r in data] == list(product([0, 10, 100, 4000], [False, True]))
    for r in data:
        count = 0
        t = 0 if r["fixed"] else -r["lag"]
        expected = [0]
        for stamp in [17, 33, 50, 67, 83, 100]:
            count += min(100, stamp - t)
            expected.append(count * 120 // 1000)
            t = stamp
        assert expected == r["deltas"]


def observation(row):
    assert row["parallel"] and row["done"] and not row.get("error") and not row.get("hidden")
    beats = row["heart"]
    trace = row["log"]
    k = row["key"]
    west = row["mode"] == "west"
    assert len(beats) > 1 and min(beats) > 0
    assert all(a < b for a, b in pairwise(beats))
    assert len(trace) >= 2 and trace[0][3] == 0
    origin = trace[0][1]
    assert beats[0] <= row["ready"] <= origin and beats[-1] >= row["ready"]
    assert all(0 < t and start <= end and tick >= 0 for t, start, end, tick in trace)
    assert all(a[2] <= b[1] and a[0] < b[0] and a[3] <= b[3] for a, b in pairwise(trace))
    result = dict(
        key=k,
        block=row["block"],
        mode=row["mode"],
        ready_ms=row["ready"] / 1000,
        heartbeat_gap_ms=max(b - a for a, b in pairwise(beats)) / 1000,
        callbacks=len(trace),
        first_age_ms=(origin - trace[0][0]) / 1000,
        second_step=trace[1][3],
        first_two_entries_ms=(trace[1][1] - origin) / 1000,
        longest_callback_ms=max(end - start for _, start, end, _ in trace) / 1000,
    )
    if not west:
        assert trace[-1][1] - row["ready"] >= 1000000 and trace[-1][3] == 0
        return result
    # The callback queued by the winning iteration may already have run when polled.
    assert len(trace) >= 3 and trace[-3][3] < 120 <= trace[-1][3]
    differences = [tick - (start - origin) * 120 // 1000000 for _, start, _, tick in trace]
    # Replay using the uncorrected frame stamps, or the lower bound at callback
    # entry. The in-game read is inside the callback and may cross a tick.
    simulated = 0
    prior = max(trace[0][0], origin) if k in "BD" else trace[0][0]
    for t, start, end, tick in trace[1:]:
        current = max(t, prior) if k in "BD" else t
        simulated += min(100000, current - prior)
        prior = current
        assert abs(simulated * 120 // 1000000 - tick) <= 1
    result.update(
        second_error=differences[1],
        max_early=max(differences),
        max_late=-min(differences),
        end_error=differences[-1],
    )
    return result


def score(doc):
    assert doc["viewport"] == {"width": 1920, "height": 1080}
    verify_pause(doc["stamps"])
    checks = doc["checks"]
    assert [(s["mode"], s["key"]) for s in checks] == list(product(MODES, "ABCD"))
    assert all(re.fullmatch("[a-f0-9]{64}", s["sha256"]) for s in checks)
    distinct = {m: len({s["sha256"] for s in checks if s["mode"] == m}) for m in MODES}
    rows = doc["rows"]
    assert len({(r["device"], r["version"]) for r in rows}) == 1
    keys = [(m, i, k) for m in MODES for i, b in enumerate(ORDERS, 1) for k in b]
    assert [(r["mode"], r["block"], r["key"]) for r in rows] == keys
    stats = [observation(r) for r in rows]
    idx = dict(zip(keys, stats))
    summary = {}
    changes = {}
    for m in MODES:
        groups = {k: [r for r in stats if r["mode"] == m and r["key"] == k] for k in "ABCD"}
        summary[m] = {}
        fields = [
            "ready_ms",
            "heartbeat_gap_ms",
            "first_age_ms",
            "second_step",
            "first_two_entries_ms",
            "longest_callback_ms",
        ]
        if m == "west":
            fields += ["second_error", "max_early", "max_late", "end_error"]
        for k, g in groups.items():
            summary[m][k] = {f: round(median(r[f] for r in g), 4) for f in fields}
        changes[m] = {}
        for ab in ("AB", "CD", "AC", "BD", "AD"):
            a, b = ab
            deltas = {}
            for f in fields:
                values = [idx[m, i, b][f] - idx[m, i, a][f] for i in range(1, 5)]
                deltas[f] = {
                    "median": round(median(values), 4),
                    "largest": round(max(values), 4),
                    "first": round(values[0], 4),
                }
            changes[m][ab] = deltas
    return dict(
        processes=len(rows), distinct=distinct, medians=summary, paired=changes, observations=stats
    )


if __name__ == "__main__":
    data = score(json.loads(decompress((HERE / "start-runs.json.gz").read_bytes())))
    path = HERE / "start.json"
    raw = (json.dumps(data, indent=2) + "\n").encode()
    if "--write" in sys.argv:
        path.write_bytes(raw)
    assert path.read_bytes() == raw
    print(data["processes"], "fresh processes", data["distinct"], data["medians"])
