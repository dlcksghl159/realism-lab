"""Choose a GLB per level, including failures at interpolated poses."""

from gzip import decompress
from hashlib import sha256
from itertools import product
from math import isfinite
import json
import sys
from self_score import HERE, pairs

ACTIONS = {"Across": 3073, "Walk": 385, "Creep": 385, "Wake": 2881}
LEVELS = {"Field": 33524, "Table": 102516, "Macro": 199752}


def score(raw):
    pairs(raw["pairings"])
    ids = set(product(LEVELS, (True, False)))
    reports = []
    for model in raw["results"]:
        key = model["key"]
        ids.remove((key, model["dense"]))
        assert model["triangles"] == LEVELS[key]
        assert [r["k"] for r in model["table"]] == list(ACTIONS)
        actions = {}
        for r in model["table"]:
            rows = r["samples"]
            n = ACTIONS[r["k"]]
            assert len(rows) == n
            for row in rows:
                assert len(row) == 6 and 0 <= row[0] <= 6
                assert all(isfinite(v) and v >= 0 for v in row)
                assert row[0] or (row[3] == 0 and row[4] == 0)
            peaks = [max(c) for c in zip(*rows)][1:]
            if model["dense"]:
                assert peaks[0] == 0
            for i, p in r["hits"]:
                assert i % 4 == 0 and 0 <= i < n and p and sorted(set(p)) == p
                assert all(0 <= j < len(raw["pairings"]) for j in p)
            passing = (
                not r["hits"]
                and max(peaks[0], peaks[2], peaks[3]) < 0.1
                and max(peaks[1], peaks[4]) < 0.01
            )
            actions[r["k"]] = dict(
                n=n,
                surfaces=1 + (n - 1) // 4,
                plants=sum(x[0] for x in rows),
                mm=peaks,
                hits=len(r["hits"]),
                passed=passing,
            )
            assert actions[r["k"]]["plants"] > 0
        name = key + ("Dense" if model["dense"] else "") + ".glb"
        reports.append(
            dict(
                key=key,
                file=name,
                triangles=model["triangles"],
                bytes=model["bytes"],
                sha256=model["sha256"],
                actions=actions,
                passed=all(x["passed"] for x in actions.values()),
            )
        )
    assert not ids
    picks = {}
    for k in LEVELS:
        candidates = [r for r in reports if r["key"] == k and r["passed"]]
        picks[k] = min(candidates, key=lambda r: r["bytes"])["file"] if candidates else None
    return dict(
        metrics=["change", "joint", "slip", "height", "seam"], selected=picks, models=reports
    )


if __name__ == "__main__":
    report = score(json.loads(decompress((HERE / "delivery-runs.json.gz").read_bytes())))
    path = HERE / "delivery.json"
    raw = (json.dumps(report, indent=2) + "\n").encode()
    if "--write" in sys.argv:
        path.write_bytes(raw)
    assert path.read_bytes() == raw
    print(report["selected"])
    for m in report["models"]:
        if "--models" in sys.argv:
            f = HERE.parents[1] / ".local/moon" / m["file"]
            assert sha256(f.read_bytes()).hexdigest() == m["sha256"]
        print(
            m["file"],
            m["bytes"],
            m["passed"],
            *[max(t) for t in zip(*(x["mm"] for x in m["actions"].values()))],
        )
