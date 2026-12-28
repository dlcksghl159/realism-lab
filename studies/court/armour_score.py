"""Audit the same-target comparisons without loading the renderer or animation code."""

import csv
from collections import defaultdict
from math import ceil
from pathlib import Path
from statistics import median
import sys

HERE = Path(__file__).resolve().parent


def parse(r):
    texts = ("policy", "move", "stance", "part")
    dimensions = ("begin", "fine", "tick", "gap", "marker", "blade")
    return {k: v if k in texts else float(v) if k in dimensions else int(v) for k, v in r.items()}


def tables(key):
    groups = defaultdict(list)
    motion = key == "moving"
    n = 768 if motion else 360
    with (HERE / ("armour-" + key + ".csv")).open(encoding="utf-8", newline="") as stream:
        for row in map(parse, csv.DictReader(stream)):
            assert (row["begin"] < 0) == (row["hits"] == 0)
            assert row["samples"] >= row["used"] >= 0 and row["unsure"] >= 0
            assert row["hits"] >= row["span"] >= int(row["hits"] > 0)
            hit = row["tick"] >= 0
            for field in ["zone", "gap", "marker", "blade"]:
                assert (row[field] >= 0) == hit
            if hit:
                # If both distances are measured from the same point, their sum
                # cannot be shorter than the distance between the two meshes.
                assert row["gap"] <= row["marker"] + row["blade"] + 0.004
            if motion and row["id"] % 16 == 0:
                assert row["more"] >= row["hits"]
                if row["hits"]:
                    assert 0 <= row["fine"] <= row["begin"]
                assert (row["fine"] < 0) == (row["more"] == 0)
            else:
                assert row["fine"] == row["more"] == -1
            groups[row["policy"]].append(row)
    shared = None
    for items in groups.values():
        assert [r["id"] for r in items] == list(range(n))
        sample = [
            [r[k] for k in ("move", "stance", "begin", "hits", "span", "fine", "more")]
            for r in items
        ]
        if shared is not None:
            assert shared == sample
        shared = sample
    assert shared is not None
    return groups


def p95(values):
    return sorted(values)[ceil(0.95 * len(values)) - 1] if values else None


def report(rows):
    yes = [r for r in rows if r["tick"] >= 0]
    visual = [r for r in rows if r["hits"] > 0]
    long = [r for r in visual if r["hits"] >= 4]
    both = [r for r in yes if r["hits"] > 0]
    error = [r["tick"] - r["begin"] for r in both]
    return dict(
        n=len(rows),
        yes=len(yes),
        long=len(long),
        miss=sum(r["tick"] < 0 for r in long),
        short=len(visual) - len(long),
        graze=sum(r["hits"] < 4 and r["tick"] < 0 for r in visual),
        extra=len(yes) - len(both),
        far=sum(r["gap"] > 30 for r in yes),
        gap=p95([r["gap"] for r in yes]),
        marker=p95([r["marker"] for r in yes]),
        blade=p95([r["blade"] for r in yes]),
        late=sum(d > 2 for d in error),
        dt=round(median(error), 3) if error else None,
        p95=round(p95([abs(e) for e in error]), 3) if error else None,
        samples=p95([r["samples"] for r in rows]),
        used=p95([r["used"] for r in rows]),
        unsure=sum(r["unsure"] for r in rows),
    )


if __name__ == "__main__":
    for key in sys.argv[1:] or ["grid", "moving"]:
        rules = tables(key)
        print(key, *report(next(iter(rules.values()))))
        for policy, rows in rules.items():
            print(policy, *report(rows).values())
