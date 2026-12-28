"""Measure the unseen command schedules and pairwise changes in wall clearance."""

import gzip
from itertools import product
import json
from pathlib import Path
import sys
from statistics import median

HERE = Path(__file__).resolve().parent


def results(rows):
    peak = max(rows, key=lambda r: r["depth"])
    return dict(
        n=len(rows),
        hit=sum(r["wall"] > 0 for r in rows),
        stuck=sum(r["bad"] > 0 or r["failed"] > 0 for r in rows),
        outside=sum(r["outer"] > 0 for r in rows),
        adjusted=sum(r["adjusted"] > 0 for r in rows),
        proximity=sum(r["near"] > 0 for r in rows),
        intrusion=sum(r["inside"] > 0 for r in rows),
        limited=sum(r["clipped"] > 0 for r in rows),
        max_knee=max(r["knee"] for r in rows),
        max_air=max(r["swing"] for r in rows),
        peak=peak["depth"],
        frame=[peak[k] for k in ("hz", "seed", "which")] if peak["depth"] > 0 else None,
    )


def score(data):
    schedule = {}
    for r in data["rows"]:
        ref = (r["scale"], r["hz"], r["seed"])
        g = schedule.setdefault(ref, {})
        assert r["rule"] not in g
        g[r["rule"]] = r
        assert r["inside"] <= r["near"]
        assert 0 <= r["wall"] <= r["hz"] * 5.5
        assert min(r[k] for k in ["depth", "clipped", "adjusted", "knee", "swing"]) >= 0
    assert set(schedule) == set(product([1, 1.5], [60, 120, 240], range(1, 193)))
    for tr in schedule.values():
        assert set(tr) == {0, 1, 2} and len({r["wall"] for r in tr.values()}) == 1
    report = []
    for factor in [1, 1.5]:
        pack = [x for k, x in schedule.items() if k[0] == factor]
        for rule in range(3):
            rows = [g[rule] for g in pack]
            pairs = {}
            for key in ["clipped", "inside", "knee", "swing", "depth"]:
                diff = [g[rule][key] - g[0][key] for g in pack]
                pairs[key] = [
                    sum(x < 0 for x in diff),
                    sum(x > 0 for x in diff),
                    round(median(diff), 6),
                    round(max(diff), 6),
                ]
            report.append(
                dict(
                    scale=factor,
                    rule=rule,
                    all=results(rows),
                    pairs=pairs,
                    rates={
                        str(h): results([r for r in rows if r["hz"] == h])
                        for h in [60, 120, 240]
                    },
                )
            )
    return dict(
        runs=len(data["rows"]),
        rigid_mm=round(data["rigidRadius"] * 10, 6),
        ankle_mm=round(data["toe"] * 10, 6),
        measures=report,
    )


if __name__ == "__main__":
    data = score(json.loads(gzip.decompress((HERE / "corner-runs.json.gz").read_bytes())))
    target = HERE / "corner.json"
    blob = (json.dumps(data, indent=2) + "\n").encode()
    if "--write" in sys.argv:
        target.write_bytes(blob)
    assert target.read_bytes() == blob
    print(data["runs"], data["rigid_mm"], data["ankle_mm"])
    for r in data["measures"]:
        print(r["scale"], r["rule"], r["all"])
