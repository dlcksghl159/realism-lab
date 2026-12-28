"""Select only among durations meeting the predeclared motion checks."""

from itertools import product
import gzip
import json
import sys
from tripod_score import CELLS, FREQUENCIES, HERE, METRICS, ROUTES, summary

TREATMENTS = list(product((10, 15), range(4)))


def load():
    return json.loads(gzip.decompress((HERE / "stride-runs.json.gz").read_bytes()))


def score(rows):
    groups = {k: {} for k in CELLS}
    for row in rows:
        g = groups[tuple(row[k] for k in ["route", "k", "hz", "offset", "first"])]
        c, w, h = row["cadence"], row["span"], row["hz"]
        assert (c, w) not in g and row["window"] == max(1, w * h // 30)
        assert 0 <= row["clipped"] <= row["total"] == round(c * 5.4) * 3 * (h // c + 1)
        assert 0 <= row["outside"] <= round(5.4 * h)
        assert 0 <= row["peakTurn"] <= 180
        g[c, w] = row
    assert all(set(g) == set(TREATMENTS) for g in groups.values())
    by = []
    first = {}
    for c, w in TREATMENTS:
        pack = [g[c, w] for g in groups.values()]
        fields = summary(pack)
        fields["turn"] = max(r["peakTurn"] for r in pack)
        fields["outside"] = sum(r["outside"] for r in pack)
        ok = max(fields["knee"][-1], fields["toe"][-1]) < 150 and fields["turn"] <= 60
        if ok and c not in first:
            first[c] = (fields["clean"], w)

        def ext(sub):
            return [sum(r["clipped"] == 0 for r in sub)] + [
                max(r[m] for r in sub) for m in ["mmMax", "knee", "toe", "peakTurn"]
            ]

        by.append(
            dict(
                cadence=c,
                span=w,
                passed=ok,
                summary=fields,
                route={k: ext([r for r in pack if r["route"] == k]) for k in ROUTES},
                hz={str(h): ext([r for r in pack if r["hz"] == h]) for h in FREQUENCIES},
            )
        )
    choice = None
    if first:
        c = max(first, key=lambda k: first[k][0])
        choice = [c, first[c][1]]
    return dict(rows=len(rows), alternatives=by, choice=choice)


if __name__ == "__main__":
    result = score(load())
    blob = (json.dumps(result, indent=2) + "\n").encode()
    dest = HERE / "stride.json"
    if "--write" in sys.argv:
        dest.write_bytes(blob)
    assert blob == dest.read_bytes()
    for variant in result["alternatives"]:
        r = variant["summary"]
        print(
            variant["cadence"],
            variant["span"],
            r["clean"],
            r["clips"],
            *[r[k][-1] for k in METRICS[2:]],
            r["turn"],
            r["outside"],
            variant["passed"],
        )
    print("Choice", result["choice"])
