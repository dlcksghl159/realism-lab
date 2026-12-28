"""Analytic mutual angle windows and paired 3D contact checks."""

import gzip
import math
from pathlib import Path
from statistics import median
import json

HERE = Path(__file__).parent


def earliest(values):
    ri, r, a, b, phi, z = values
    if abs(z) > r:
        return None
    speed = a - b
    angle = 2 * math.asin(min(1, math.sqrt(r * r - z * z) / (2 * ri)))
    if not speed:
        return 0 if abs(phi) <= angle else None
    hits = []
    for k in range(-2, 3):
        p = k * math.tau - phi
        lo, hi = sorted([(p - angle) / speed, (p + angle) / speed])
        if min(1, hi) >= max(0, lo):
            hits.append(max(0, lo))
    return min(hits, default=None)


def test(key, panel):
    common = key == "common"
    assert len(panel) == 4096
    for i in (1, 2):
        sets = 3 if common else 4
        pos = 0
        wide = unknown = wrong = 0
        dmax = dx = 0.0
        cost = []
        for row in panel:
            known = earliest(row[0]) if common else None
            hit = known is not None if common else row[0][0]
            pos += hit
            separation, *runs = row[i]
            dx = max(dx, separation)
            lo = -1
            hi = 2
            assert len(runs) == sets
            cost.append(runs[0][1])
            for verdict, n, a, b in runs:
                if verdict == -1:
                    unknown += 1
                    continue
                if bool(verdict) != hit:
                    wrong += 1
                if verdict:
                    wide += b - a > 1.0e-6
                    lo = max(a, lo)
                    hi = min(b, hi)
                    if common:
                        assert a - 1.0e-10 <= known <= b + 1.0e-10
                        dmax = max(dmax, abs(b - known))
                    else:
                        assert a <= row[0][1] + 1.0e-10
                else:
                    assert a is None and b is None
            assert lo <= hi + 1.0e-10
        cost.sort()
        print(
            key,
            "fixed" if i == 1 else "both",
            "hit",
            pos,
            "wrong",
            wrong,
            "wide",
            wide,
            "unknown",
            unknown,
            "samples",
            median(cost),
            cost[math.ceil(0.95 * len(cost)) - 1],
            cost[-1],
            max(dx, 0.0),
            dmax,
        )
        assert wrong == 0 and unknown == 0 and wide == 0 and dx < 1.0e-9


if __name__ == "__main__":
    with gzip.open(HERE / "crossing.json.gz", "rt", encoding="utf8") as f:
        data = json.load(f)
    for key in ("common", "independent"):
        test(key, data[key])
