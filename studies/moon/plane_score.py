"""Compare against the analytic tangent sector and count replay outcomes independently."""

from itertools import product
import gzip
import json
from math import cos, sin, radians, hypot, dist
from pathlib import Path
from statistics import median
import sys

HERE = Path(__file__).resolve().parent


def boundary(a, n, r):
    if 90 <= n <= 90 + a:
        length = r
        t = radians(n)
    else:
        theta = min((90, 90 + a), key=lambda b: min(abs(n - b), 360 - abs(n - b)))
        length = r * max(0, cos(radians(n - theta)))
        t = radians(theta)
    return (cos(t) * length, sin(t) * length)


def sector(data):
    todo = set(
        product(range(5, 90, 5), range(0, 360, 5), (0.001, 0.02, 0.06, 0.12), (0, 1), range(3))
    )
    groups = [{} for _ in range(3)]
    for row in data:
        a, n, r, order, solver, x, z, inside, hits, bad = row
        todo.remove(tuple(row[:5]))
        target = boundary(a, n, r)
        error = dist(target, (x, z))
        missed = hypot(*target) > 1e-7 and hypot(x, z) < 1e-9
        groups[solver][a, n, r, order] = {
            "err": error,
            "missed": missed,
            "p": (x, z),
            "inside": inside,
            "hits": hits,
            "bad": bad,
        }
    assert not todo
    out = []
    for solver, bank in enumerate(groups):
        rows = list(bank.values())
        diff = [
            dist(v["p"], bank[a, n, r, 1]["p"])
            for (a, n, r, order), v in bank.items()
            if not order
        ]
        worst = max(bank, key=lambda k: bank[k]["err"])
        out.append(
            dict(
                solver=solver,
                n=len(rows),
                bad=sum(r["bad"] for r in rows),
                off=sum(r["err"] > 0.0001 for r in rows),
                error=round(bank[worst]["err"], 10),
                at=worst,
                penetration=sum(r["inside"] > 1e-6 for r in rows),
                missed=sum(r["missed"] for r in rows),
                contacts=sum(r["hits"] for r in rows),
                order_changes=sum(d > 1e-7 for d in diff),
                order_max=round(max(diff), 10),
            )
        )
    return out


def replay(runs):
    ids = set(product(range(193, 385), (60, 120, 240), (1, 1.5), range(3)))
    reference = {(r["seed"], r["hz"], r["scale"]): r["length"] for r in runs if not r["solver"]}
    for row in runs:
        key = tuple(row[k] for k in ("seed", "hz", "scale", "solver"))
        ids.remove(key)
        assert (row["first"] is None) == (row["bad"] == 0)
        assert 0 <= row["bad"] <= row["hz"] * 5.5
    assert not ids
    result = []
    for scale, k in product((1, 1.5), range(3)):
        rows = [r for r in runs if r["solver"] == k and r["scale"] == scale]
        worst = max(rows, key=lambda r: r["gap"])
        delta = [r["length"] - reference[r["seed"], r["hz"], r["scale"]] for r in rows]
        result.append(
            dict(
                scale=scale,
                solver=k,
                n=len(rows),
                affected=sum(r["bad"] > 0 for r in rows),
                bad=sum(r["bad"] for r in rows),
                contacts=sum(r["contacts"] for r in rows),
                max_inside_mm=round(10 * max(r["inside"] for r in rows), 8),
                max_gap_mm=round(worst["gap"] * 10, 6),
                at=[worst["seed"], worst["hz"]],
                travel_delta_mm=[
                    round(x * 10, 6) for x in (min(delta), median(delta), max(delta))
                ],
            )
        )
    return result


if __name__ == "__main__":
    data = json.loads(gzip.decompress((HERE / "planes-runs.json.gz").read_bytes()))
    report = dict(sectors=sector(data["sectors"]), schedules=replay(data["runs"]))
    raw = (json.dumps(report, indent=2) + "\n").encode()
    target = HERE / "planes.json"
    if "--write" in sys.argv:
        target.write_bytes(raw)
    assert raw == target.read_bytes()
    for group in report.values():
        for row in group:
            print(*row.values())
