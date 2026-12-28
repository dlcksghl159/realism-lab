"""Check step, contact, extension and clearance outcomes without a 3D reader."""

import json
import sys
from itertools import product
from gzip import decompress
from self_score import HERE, pairs

SHIFTS = [0, 0.2, 0.4]
CADENCES = [20, 24, 30]
ARMS = list(product(CADENCES, SHIFTS))


def validate(hits, n, pairings):
    labels = {}
    last = -1
    for i, bad in hits:
        assert last < i < n and bad and sorted(set(bad)) == bad
        last = i
        for k in bad:
            assert 0 <= k < len(pairings)
            labels[pairings[k]["family"]] = labels.get(pairings[k]["family"], 0) + 1
    return labels


def batch(rows, index):
    n = len(rows)
    labels = {}
    for r in rows:
        count = validate(r["hits"], r["poses"], index)
        for k, v in count.items():
            labels[k] = labels.get(k, 0) + v
        assert (r["shoe"] > 0.1) == bool(r["inside"])
        assert (r["reach"] > 0) == bool(r["clamps"])
        assert min(r[k] for k in ["swing", "knee", "bad", "failed", "reach", "shoe"]) >= 0
        assert all(0 <= i < r["poses"] for i in [*r["inside"], *r["clamps"]])
    peaks = {k: max(r[k] for r in rows) for k in ["knee", "swing", "reach", "shoe"]}
    counts = {k: sum(len(r[k]) for r in rows) for k in ["clamps", "hits", "inside"]}
    errors = sum(r["bad"] + r["failed"] for r in rows)
    missed = [
        r["seed"]
        for r in rows
        if any(r[k] for k in ("clamps", "hits", "inside", "bad", "failed"))
    ]
    return dict(
        n=n,
        poses=sum(r["poses"] for r in rows),
        affected=missed,
        counts=counts,
        errors=errors,
        peak=peaks,
        pairs=dict(sorted(labels.items())),
        warning=max(peaks["swing"], peaks["knee"]) >= 150,
    )


def score(data, prev):
    index = data["pairings"]
    pairs(index)
    assert prev["pairings"] == index
    want = {
        r["seed"]: [[i, row] for i, row in enumerate(r["hits"]) if row]
        for r in prev["runs"]
        if r["seed"] and r["style"] == "bind"
    }
    seeds = [0, *range(985, 1021)]
    expected = set(product(seeds, ARMS))
    orders = {}
    grouped = {k: [] for k in ARMS}
    for r in data["runs"]:
        s = r["seed"]
        key = r["cadence"], r["shift"]
        assert r["poses"] == (1321 if s else 769)
        assert len(r["trace"]) == 64 and orders.setdefault(s, r["trace"]) == r["trace"]
        expected.remove((s, key))
        if s in want and key == (20, 0):
            assert r["hits"] == want.pop(s)
        grouped[key].append(r)
    assert not expected and not want
    assert [k["shift"] for k in data["opening"]] == SHIFTS
    opened = {k["shift"]: len(k["hits"]) for k in data["opening"]}
    for k in data["opening"]:
        validate(k["hits"], 241, index)
    groups = []
    choice = None
    for (cad, shift), rows in grouped.items():
        before = batch([r for r in rows if r["seed"] <= 996], index)
        after = batch([r for r in rows if r["seed"] > 996], index)
        ok = not (before["affected"] or after["affected"] or opened[shift])
        if ok and choice is None:
            choice = [cad, shift]
        groups.append(
            dict(
                cadence=cad,
                shift=shift,
                opening=opened[shift],
                previous=before,
                new=after,
                passed=ok,
            )
        )
    return dict(choice=choice, groups=groups)


if __name__ == "__main__":
    files = [
        json.loads(decompress((HERE / f"{k}-runs.json.gz").read_bytes()))
        for k in ("fore", "self")
    ]
    out = score(*files)
    raw = (json.dumps(out, indent=2) + "\n").encode()
    path = HERE / "fore.json"
    if "--write" in sys.argv:
        path.write_bytes(raw)
    assert path.read_bytes() == raw
    for g in out["groups"]:
        for group in ["previous", "new"]:
            r = g[group]
            print(
                g["cadence"],
                g["shift"],
                g["opening"],
                group,
                len(r["affected"]),
                *r["counts"].values(),
                *r["peak"].values(),
                r["pairs"],
            )
    print(out["choice"])
