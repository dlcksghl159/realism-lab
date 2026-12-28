"""Read actual plane extrema. Offsets apply only to the translated flat wall trial."""

from collections import Counter
import gzip
from itertools import product
import json
from pathlib import Path
from statistics import median
import sys

HERE = Path(__file__).resolve().parent
RATES = [60, 90, 120, 240]
SPEEDS = [6, 12, 18]
BRAKES = [270, 540, 0]
RADII = [28, 32, 35, 38, 41, 44, 47]
DEPTHS = [1, 2, 3, 4, 5, 6, 8, 10]


def line(rows):
    todo = set(product(RATES, SPEEDS, BRAKES, (0, 0.25, 0.5, 0.75)))
    for r in rows:
        h, v, b, age = (r[k] for k in ["hz", "speed", "brake", "age"])
        todo.remove((h, v, b, age))
        advance = age * v / h
        if b:
            advance += sum(max(0, v - i * b / h) / h for i in range(1, h + 1))
        assert abs(r["mm"] - advance * 10) < 1e-6
    assert not todo
    out = []
    for speed, b in product(SPEEDS, BRAKES):
        distances = [r["mm"] for r in rows if r["speed"] == speed and r["brake"] == b]
        flags = [sum(d > limit for d in distances) for limit in DEPTHS]
        out.append(
            dict(
                speed=speed,
                brake=b,
                attempts=len(distances) * len(DEPTHS),
                by_line=flags,
                crossed=sum(flags),
                worst=max(distances),
            )
        )
    return out


def outcomes(rows):
    return dict(
        n=len(rows),
        clipped=sum(r["limited"] > 0 for r in rows),
        outside=sum(r["outside"] > 0 for r in rows),
        blocked=sum(r["stuck"] > 0 for r in rows),
        knee=max(r["knee"] for r in rows),
        toe=max(r["toe"] for r in rows),
        depth=max(r["top"] for r in rows),
    )


def score(data):
    wall = data["wall"]
    kinds = ["square", "slide", "zigzag"]
    todo = set(product(kinds, RATES, SPEEDS, BRAKES, (0, 1, 2), (5, 8), (0, 1)))
    for r in wall:
        todo.remove(
            tuple(r[k] for k in ("kind", "hz", "speed", "brake", "facing", "turn", "first"))
        )
        assert 1 <= r["ti"] <= r["hz"] * 4 and len(r["firstHit"]) == len(RADII)
        assert (r["settled"] is None) == (r["kind"] != "square")
        for radius, hit in zip(RADII, r["firstHit"]):
            if abs(r["top"] + 38 - radius - 0.1) > 1e-6:
                assert bool(hit) == (r["top"] + 38 - radius > 0.1)
            if hit:
                assert 1 <= hit[0] <= r["ti"] and hit[1]
    assert not todo
    offsets = []
    for i, radius in enumerate(RADII):
        worst = max(r["top"] for r in wall)
        gap = [round(r["settled"] + radius - 38, 6) for r in wall if r["settled"] is not None]
        parts = Counter(r["firstHit"][i][1] for r in wall if r["firstHit"][i])
        offsets.append(
            dict(
                radius=radius,
                peak_mm=round(worst + 38 - radius, 6),
                parts=dict(sorted(parts.items())),
                crossings=sum(parts.values()),
                min_gap=min(gap),
                median_gap=median(gap),
                max_gap=max(gap),
                wide=sum(x > 10 for x in gap),
            )
        )
    splits = {}
    for k, vals in [
        ("turn", [5, 8]),
        ("kind", kinds),
        ("speed", SPEEDS),
        ("brake", BRAKES),
        ("hz", RATES),
    ]:
        splits[k] = {str(v): outcomes([r for r in wall if r[k] == v]) for v in vals}
    return dict(
        lines=line(data["lines"]),
        summary=outcomes(wall),
        radii=offsets,
        splits=splits,
        unsettled=sum(not r["still"] for r in wall if r["kind"] == "square"),
        worst={k: max(wall, key=lambda r: r[k]) for k in ["top", "toe", "knee", "limited"]},
    )


if __name__ == "__main__":
    result = score(json.loads(gzip.decompress((HERE / "wall-runs.json.gz").read_bytes())))
    dest = HERE / "wall.json"
    blob = (json.dumps(result, indent=2) + "\n").encode()
    if "--write" in sys.argv:
        dest.write_bytes(blob)
    assert blob == dest.read_bytes()
    print(result["summary"], "unsettled", result["unsettled"])
    for s in result["radii"]:
        print(s)
    print(result["splits"]["turn"])
