"""Count sampled poses with an edge witness on either side. Python standard library."""

from itertools import product
import json
from pathlib import Path
import sys

HERE = Path(__file__).resolve().parent


def score(data):
    rows = {}
    for e in data:
        key = e["level"], e["wide"], e["lift"], e["side"]
        assert key not in rows
        hits = e["hits"]
        assert len(hits) == 61 and all(len(span) == 3 for span in hits)
        assert all(
            len(pair) == 2 and all(type(v) is int and v >= 0 for v in pair)
            for span in hits
            for pair in span
        )
        rows[key] = hits
    stats = []
    for d, wide, lift in product(range(3), (False, True), (0, 0.72, 1.15)):
        left, right = [rows.pop((d, wide, lift, k)) for k in "LR"]
        frames = [[], [], []]
        for j, (a, b) in enumerate(zip(left, right)):
            for k in range(3):
                if any(a[k] + b[k]):
                    frames[k].append(j)
        anyhit = sorted({i for span in frames for i in span})
        stats.append(
            dict(
                level=d,
                wide=wide,
                lift=lift,
                legs=[len(f) for f in frames],
                start=0 in anyhit,
                end=60 in anyhit,
                count=len(anyhit),
                first=anyhit[0] if anyhit else None,
                last=anyhit[-1] if anyhit else None,
            )
        )
    assert not rows
    return stats


if __name__ == "__main__":
    report = score(json.loads((HERE / "hinge-runs.json").read_bytes()))
    target = HERE / "hinge.json"
    blob = (json.dumps(report, indent=2) + "\n").encode()
    if "--write" in sys.argv:
        target.write_bytes(blob)
    assert blob == target.read_bytes()
    for x in report:
        print(x["level"], x["wide"], x["lift"], x["legs"], x["count"], x["first"], x["last"])
