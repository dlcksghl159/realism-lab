"""Contact response compared with an analytic tangent on the first sweep."""

from itertools import product
from math import cos, sin, radians, ceil, dist
from statistics import median
import gzip
import json
import sys

from velocity_score import HERE, score

METHODS = ["history", "terminal", "combined"]


def evaluate(raw):
    rows = score(raw, METHODS, 577)
    todo = set(product(range(15, 76, 5), (10, 25, 40, 55, 70), (-1, 1), (60, 240), METHODS))
    for r in raw["lone"]:
        todo.remove((r["a"], r["beta"], r["sign"], r["hz"], r["method"]))
    assert not todo
    for record in rows:
        name = record["mode"]
        corners = [
            r for r in raw["lone"] if r["method"] == name and r["hits"] > 0 and r["end"] == 0
        ]
        errors = []
        distances = []
        for r in corners:
            s = 12 * cos(radians(r["beta"])) * r["sign"]
            a = radians(r["a"])
            desired = (-s * sin(a), s * cos(a))
            errors.append(dist(desired, r["kept"]))
            distances.append(r["travel"])
            assert abs(r["travel"] - abs(s) / r["hz"]) < 1e-7
        record.update(
            lone=len(corners),
            off=sum(x > 0.001 for x in errors),
            max_error=round(max(errors), 8),
            min_travel=min(distances),
            max_travel=max(distances),
        )
        for group in record["rooms"]:
            k = group["scale"]
            by = [r for r in raw["rooms"] if r["response"] == name and r["scale"] == k]
            g = sorted(r["gap"] * 10 for r in by)
            group.update(
                median_mm=round(median(g), 6),
                p95_mm=round(g[ceil(0.95 * len(g)) - 1], 6),
                above=sum(r["speed"] > 12 * k + 1e-6 for r in by),
            )
    return rows


if __name__ == "__main__":
    summary = evaluate(json.loads(gzip.decompress((HERE / "exit-runs.json.gz").read_bytes())))
    raw = (json.dumps(summary, indent=2) + "\n").encode()
    out = HERE / "exit.json"
    if "--write" in sys.argv:
        out.write_bytes(raw)
    assert raw == out.read_bytes()
    for r in summary:
        print(r)
