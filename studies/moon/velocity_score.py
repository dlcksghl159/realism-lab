"""First escape step and residual velocity at the end of a sweep."""

import gzip
from itertools import product
from pathlib import Path
import json
import sys

HERE = Path(__file__).resolve().parent
base_methods = ["history", "travel", "terminal"]


def score(data, methods=base_methods, start=385):
    sectors = data["sectors"]
    walls = data["walls"]
    rooms = data["rooms"]
    expected = set(product([60, 240], range(5, 90, 5), range(0, 360, 5), methods))
    for r in sectors:
        expected.remove(tuple(r[:4]))
    assert not expected
    expected = set(product([60, 90, 120, 240], [6, 12, 18], [0.1, 0.5, 0.9], methods))
    for r in walls:
        expected.remove(tuple(r[:4]))
    assert not expected
    expected = set(product([60, 120, 240], [1, 1.5], range(start, start + 192), methods))
    for r in rooms:
        expected.remove(tuple(r[k] for k in ("hz", "scale", "seed", "response")))
    assert not expected
    result = []
    for name in methods:
        w = [r for r in walls if r[3] == name]
        a = [r for r in sectors if r[3] == name]
        # Both boundary projections are nonpositive. The nearest allowed displacement is zero.
        stopped = [r for r in a if r[2] == 0 or r[1] + 180 <= r[2] < 360]
        assert all(r[5] < 1e-7 for r in stopped)
        batches = []
        for k in [1, 1.5]:
            g = [r for r in rooms if r["response"] == name and r["scale"] == k]
            batches.append(
                dict(
                    scale=k,
                    runs=len(g),
                    faults=sum(r["fault"] for r in g),
                    retained=sum(r["retained"] for r in g),
                    affected=sum(r["retained"] > 0 for r in g),
                    free=sum(r["free"] for r in g),
                    gap_mm=round(max(r["gap"] for r in g) * 10, 7),
                    peak=max(r["max"] for r in g),
                    speed=max(r["speed"] for r in g),
                )
            )
        result.append(
            dict(
                mode=name,
                wall=len(w),
                late=sum(r[5] <= 1e-8 for r in w),
                short=sum(r[5] + 1e-8 < min(r[1], 270 / r[0]) / r[0] for r in w),
                max_inward=max(r[4] for r in w),
                sector=len(a),
                zero=len(stopped),
                lost=sum(r[-1] < 135 / r[0] ** 2 for r in stopped),
                inward=sum(r[4] > 0.001 for r in a),
                rooms=batches,
            )
        )
    return result


if __name__ == "__main__":
    table = score(json.loads(gzip.decompress((HERE / "velocity-runs.json.gz").read_bytes())))
    raw = (json.dumps(table, indent=2) + "\n").encode()
    out = HERE / "velocity.json"
    if "--write" in sys.argv:
        out.write_bytes(raw)
    assert out.read_bytes() == raw
    for row in table:
        print(row)
