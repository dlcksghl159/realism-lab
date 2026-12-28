"""Evaluate the stopping criteria on earlier and additional clips."""

from gzip import decompress
from hashlib import sha256
from itertools import product
import json
from statistics import median
from keys_score import HERE, SEEDS, clip
import sys

MORE = list(range(973, 985))
ARMS = [("Full", 100), ("Angle", 80), *[("Limit", k) for k in (30, 50, 75, 100)]]


def score(raw):
    expected = set(product([*SEEDS, *MORE], ARMS))
    trials = {}
    for r in raw["results"]:
        s, method = r["seed"], (r["rule"], r["amount"])
        expected.remove((s, method))
        outcome = clip(r)
        kept = r["budget"] if r["rule"] == "Limit" else [r["budget"]] * 6
        outcome["kept"] = kept
        trials[s, method] = outcome
    assert not expected
    for seed in [*SEEDS, *MORE]:
        assert len({trials[seed, m]["plants"] for m in ARMS}) == 1
        for j in range(6):
            count = [trials[seed, m]["kept"][j] for m in ARMS[2:]]
            assert count == sorted(count, reverse=True)
    batches = []

    for ids in (SEEDS, MORE, [*SEEDS, *MORE]):
        groups = []
        for method in ARMS:
            rows = [trials[s, method] for s in ids]
            counts = [
                k / (385 if s == 0 else 661) for s, r in zip(ids, rows) for k in r["kept"]
            ]
            added = sum(r["bytes"] - raw["zero"] for r in rows)
            saved = [
                sum(trials[s, m]["bytes"] - raw["zero"] for s in ids) - added for m in ARMS[:2]
            ]
            peaks = [max(r["peak"][i] for r in rows) for i in range(5)]
            k = max(range(len(ids)), key=lambda idx: rows[idx]["peak"][0])
            extra = (
                None
                if method[0] != "Limit"
                else [sum(r["peak"][i] * 1000 > method[1] for r in rows) for i in [0, 1]]
            )
            groups.append(
                dict(
                    method=list(method),
                    failures=[s for s, r in zip(ids, rows) if not r["ok"]],
                    peak=peaks,
                    above=sum(r["above"] for r in rows),
                    over_limit=extra,
                    worst=[ids[k], rows[k]["where"][0]],
                    added=added,
                    saving=saved,
                    percent=round(100 * saved[0] / (added + saved[0]), 6),
                    fraction=[round(f(counts), 6) for f in (min, median, max)],
                )
            )
        batches.append(dict(ids=ids, groups=groups))
    choices = [r for r in groups if not r["failures"]]
    pick = min(choices, key=lambda k: k["added"])["method"] if choices else None
    return dict(batches=batches, choice=pick)


if __name__ == "__main__":
    data = json.loads(decompress((HERE / "limit-runs.json.gz").read_bytes()))
    summary = score(data)
    path = HERE / "limit.json"
    raw = (json.dumps(summary, indent=2) + "\n").encode()
    if "--write" in sys.argv:
        path.write_bytes(raw)
    assert path.read_bytes() == raw
    for batch in summary["batches"]:
        for g in batch["groups"]:
            print(g["method"], len(g["failures"]), g["peak"], g["over_limit"], g["percent"])
    print(summary["choice"])
    if "--models" in sys.argv:
        dest = HERE.parents[1] / ".local/moon/limit"
        for r in data["results"]:
            k = "Full" if r["rule"] == "Full" else r["rule"] + str(r["amount"])
            path = dest / f"{k}-{r['seed']}.glb"
            assert sha256(path.read_bytes()).hexdigest() == r["sha256"]
