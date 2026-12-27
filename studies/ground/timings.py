"""Reject incomplete or unmatched CPU batches and summarize medians by process."""

import argparse
import csv
import json
import math
from collections import defaultdict
from statistics import median, quantiles

from grid import CACHE, SNAPSHOT, normals

METHODS = ("points", "unique", "hull")
ORDERS = ("012", "021", "102", "120", "201", "210")
DIRECTIONS = [(t, a) for t, a, _ in normals() if t in (5, 15)]


def checksums(geometry):
    ref = defaultdict(list)
    for group in ("run", "transfer"):
        with (geometry / group / "queries.csv").open(encoding="utf8") as stream:
            for r in csv.DictReader(stream):
                if r["tilt"] in ("5", "15"):
                    ref[int(r["tilt"]), int(r["azimuth"])].append(float(r["exact"]))
    if set(ref) != set(DIRECTIONS) or any(len(vals) != 378 for vals in ref.values()):
        raise ValueError("Missing reference query")
    return [math.fsum(ref[x]) for x in DIRECTIONS]


def read(directory, s, reference):
    path = directory / f"session{s}.csv"
    with path.open(encoding="utf8", newline="") as f:
        rows = list(csv.DictReader(f))
    if len(rows) != 24 * 6 * 3:
        raise ValueError("Incomplete timing session")
    blocks = {}
    for i in range(0, len(rows), 3):
        block = rows[i : i + 3]
        a = block[0]
        d, order = int(a["direction"]), a["order"]
        key = d, order
        if not 0 <= d < 24 or order not in ORDERS or key in blocks:
            raise ValueError("Duplicate or invalid timing block")
        values = {}
        for position, row in enumerate(block):
            method = METHODS[int(order[position])]
            ns = int(row["ns"])
            if (
                row["method"] != method
                or int(row["session"]) != s
                or int(row["position"]) != position
                or int(row["block"]) != i // 3
                or (int(row["direction"]), row["order"]) != key
                or ns <= 0
                or not abs(float(row["checksum"]) - reference[d]) <= 1.0e-5
            ):
                raise ValueError("Mismatched comparison, duration or checksum")
            values[method] = ns
        blocks[key] = values
    versions = {r["node"] for r in rows}
    if len(versions) != 1:
        raise ValueError("Runtime version changed during timing")
    return list(blocks.values()), versions.pop()


def summarize(blocks):
    def stats(values):
        a = list(values)
        return dict(
            median=round(median(a), 9), p95=round(quantiles(a, n=100, method="inclusive")[94], 9)
        )

    return dict(
        batches=len(blocks) * 3,
        milliseconds={m: stats(row[m] / 1e6 for row in blocks) for m in METHODS},
        paired={
            x + "_over_" + y: stats(row[x] / row[y] for row in blocks)
            for x, y in [("hull", "unique"), ("unique", "points"), ("hull", "points")]
        },
    )


def analyze(directory, geometry):
    expected = checksums(geometry)
    sessions = []
    combined = []
    for i in range(3):
        values, node = read(directory, i, expected)
        sessions.append(dict(node=node, **summarize(values)))
        combined.extend(values)
    return dict(
        models=378,
        sessions=sessions,
        overall=summarize(combined),
        meets_threshold=all(s["paired"]["hull_over_unique"]["median"] < 1 for s in sessions),
    )


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--live-cache", action="store_true")
    a = p.parse_args()
    directory = (CACHE if a.live_cache else SNAPSHOT) / "cpu"
    result = analyze(directory, SNAPSHOT)
    dest = directory / "summary.json"
    if a.live_cache:
        dest.write_bytes((json.dumps(result, indent=2) + "\n").encode())
    elif json.loads(dest.read_bytes()) != result:
        raise ValueError("CPU rollup changed")
    print(result["overall"])
    print(
        "Median ratios",
        [session["paired"]["hull_over_unique"]["median"] for session in result["sessions"]],
    )
