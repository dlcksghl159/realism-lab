"""Did any visible vertex enter an obstacle after projection and actual rig motion?"""

import gzip
from itertools import product
import json
from pathlib import Path
import sys

HERE = Path(__file__).resolve().parent


def score(data):
    groups = []
    remaining = set(
        product([*range(1, 193), *range(769, 961)], (60, 120, 240), (15, 20), (0, 0.14))
    )
    for r in data["rows"]:
        remaining.remove(tuple(r[k] for k in ("seed", "hz", "cadence", "tuck")))
        assert (
            min(
                r[k]
                for k in ("knee", "air", "turn", "shoe", "limb", "limited", "failed", "reach")
            )
            >= 0
        )
    assert not remaining
    for fresh, c, t in product([False, True], (15, 20), (0, 0.14)):
        rows = [
            r
            for r in data["rows"]
            if (r["seed"] > 768) == fresh and r["cadence"] == c and r["tuck"] == t
        ]
        peak = {
            k: max(r[k] for r in rows) for k in ("knee", "air", "turn", "shoe", "limb", "reach")
        }
        counts = {
            k: sum(r[k] > 0 for r in rows)
            for k in ("bad", "failed", "inward", "limited", "outside")
        }
        intrusion = sum(max(r["shoe"], r["limb"]) > 0.1 for r in rows)
        passed = (
            intrusion == 0 and counts["bad"] == counts["failed"] == 0 and peak["reach"] < 0.25
        )
        groups.append(
            dict(
                fresh=fresh,
                cadence=c,
                tuck=t,
                n=len(rows),
                peak=peak,
                paths=counts,
                intrusion=intrusion,
                passed=passed,
            )
        )
    return dict(
        n=len(data["rows"]),
        rigid_clearance_mm=round((3.8 - data["rigidRadius"]) * 10, 6),
        groups=groups,
    )


if __name__ == "__main__":
    info = score(json.loads(gzip.decompress((HERE / "actor-runs.json.gz").read_bytes())))
    data = (json.dumps(info, indent=2) + "\n").encode()
    dest = HERE / "actor.json"
    if "--write" in sys.argv:
        dest.write_bytes(data)
    assert dest.read_bytes() == data
    for g in info["groups"]:
        print(
            g["fresh"],
            g["cadence"],
            g["tuck"],
            *g["peak"].values(),
            *g["paths"].values(),
            g["intrusion"],
            g["passed"],
        )
