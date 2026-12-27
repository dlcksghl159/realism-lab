"""Replay rear contact and front clearance on the 30 marks, including the failed first wrap."""

import argparse
import gzip
import json
import math
from statistics import median
import sys

from data import CACHE, SNAPSHOT, ROOT

sys.path.insert(0, str(ROOT / "skills" / "realism-lab" / "scripts"))
from relief import gap_summary

TRIALS = ("before", "rigid", "projected", "seated")
PACK = SNAPSHOT / "mount.json.gz"
RESULT = SNAPSHOT / "mount.json"


def pack():
    base, final = [json.loads((CACHE / "bar" / f"mount-{j}.json").read_bytes()) for j in (0, 1)]
    assert len(base) == len(final) == 30
    raw = []
    for a, b in zip(base, final):
        values = {k: a[k] for k in ("name", "carrier", "label", "family")}
        assert all(b[k] == v for k, v in values.items())
        assert a["raw"]["before"] == b["raw"]["before"]
        for trial in (a, b):
            assert gap_summary(trial["raw"]["after"]) == trial["after"]
            assert min(trial["raw"]["front"]) == trial["front_min_mm"]
        raw.append(
            dict(
                **values,
                before=a["raw"]["before"],
                projected=a["raw"]["after"],
                seated=b["raw"]["after"],
                front=b["raw"]["front"],
            )
        )
    blob = (
        json.dumps(raw, separators=(",", ":"), ensure_ascii=False, allow_nan=False) + "\n"
    ).encode("utf8")
    # Do not depend on the system's gzip filename, OS or modification time.
    import io

    dest = io.BytesIO()
    with gzip.GzipFile(fileobj=dest, mode="wb", mtime=0) as f:
        f.write(blob)
    PACK.write_bytes(dest.getvalue())


def score(item):
    gap = item["before"]
    assert all(math.isfinite(x) for x in item["front"])
    row = {k: item[k] for k in ("name", "carrier", "label", "family")}
    rigid = [x - (median(gap) + 0.015) for x in gap]
    row["front_min_mm"] = min(item["front"])
    row["modes"] = {m: gap_summary(rigid if m == "rigid" else item[m]) for m in TRIALS}
    assert all(d["missed"] == 0 for d in row["modes"].values())
    return row


def results():
    group = json.loads(gzip.decompress(PACK.read_bytes()))
    assert len(group) == len({x["name"] for x in group}) == 30
    rows = [score(item) for item in group]

    def stats(mode):
        d = [r["modes"][mode] for r in rows]
        return dict(
            count=sum(z["samples"] for z in d),
            passes=sum(z["passes"] for z in d),
            min_mm=min(z["min_mm"] for z in d),
            max_mm=max(z["max_mm"] for z in d),
            above=sum(z["above"] for z in d),
            below=sum(z["below"] for z in d),
        )

    totals = {m: stats(m) for m in TRIALS}
    smallest = min(r["front_min_mm"] for r in rows)
    return dict(
        rows=rows,
        totals=totals,
        front_min_mm=smallest,
        meets=smallest > 0 and totals["seated"]["passes"] == len(rows),
    )


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--pack", action="store_true")
    a = p.parse_args()
    if a.pack:
        pack()
    d = results()
    if a.pack:
        RESULT.write_bytes((json.dumps(d, indent=2, allow_nan=False) + "\n").encode())
    assert d == json.loads(RESULT.read_bytes())
    print(d["totals"], d["meets"], d["front_min_mm"])
