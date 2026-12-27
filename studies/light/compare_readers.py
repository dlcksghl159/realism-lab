"""Audit both complete ledgers and identify changed selections, residuals and decision signs."""

import argparse
from collections import Counter
import json
import math
from statistics import median, quantiles, fmean

from data import KINDS, NAMES, METRICS, OUT, SNAPSHOT
from replay import records, rounded, analyze


def distribution(values):
    a = list(values)
    return dict(median=median(a), p95=quantiles(a, n=100, method="inclusive")[94], max=max(a))


def differences(root):
    second = root / "exr"
    a, va = analyze(root)
    b, vb = analyze(second)
    assert b == json.loads((second / "summary.json").read_bytes())
    assert list(records(second / "views.csv")) == [{k: str(v) for k, v in r.items()} for r in vb]
    primary = json.loads((root / "independent.json").read_bytes())
    assert primary["counts"] == dict(images=2250, pairs=9000, predictions=4500, single=12960)
    for k, v in primary["max_abs_difference"].items():
        assert 0 <= v <= (1e-11 if k == "pair_sq" else 1e-8)
    errors = list(records(second / "differences.csv"))
    assert len(errors) == 2250
    negative = {}
    for folder in (root, second):
        negative[folder] = {
            (r["view"], r["light"], k): int(r[k + "_negative"])
            for r in records(folder / "inputs.csv")
            for k in KINDS
        }
    keys = set()
    for row in errors:
        key = (row["view"], row["light"], row["kind"])
        assert key not in keys
        keys.add(key)
        assert int(row["total"]) == (4500000 if row["kind"] == "scene" else 196608)
        assert (
            0
            <= abs(negative[root][key] - negative[second][key])
            <= int(row["changed_sign"])
            <= int(row["different"])
            <= int(row["total"])
        )
        assert 0 <= float(row["mean_abs"]) <= float(row["max_abs"]) < math.inf
    assert keys == set(negative[root])
    summaries = {}
    for k in KINDS:
        rows = [r for r in errors if r["kind"] == k]
        summaries[k] = dict(
            different=sum(int(x["different"]) for x in rows),
            total=sum(int(x["total"]) for x in rows),
            different_signs=sum(int(x["changed_sign"]) for x in rows),
            mean_abs=fmean(float(x["mean_abs"]) for x in rows),
            max_abs=max(float(x["max_abs"]) for x in rows),
        )

    def paired(filename):
        return list(zip(records(root / filename), records(second / filename), strict=True))

    all_scores = paired("scores.csv")
    changed = {}
    for method in NAMES:
        comp = [(x, y) for x, y in all_scores if x["method"] == method]
        assert len(comp) == 750
        for x, y in comp:
            assert all(x[k] == y[k] for k in ["view", "target", "method"])
        changed[method] = dict(
            different_order=sum(x["picks"] != y["picks"] for x, y in comp),
            different_set=sum(set(x["picks"].split()) != set(y["picks"].split()) for x, y in comp),
            absolute_score_change={
                k: distribution(abs(float(x[k]) - float(y[k])) for x, y in comp) for k in METRICS
            },
        )
    effects = {}
    for split in ("bounce", "direct"):
        ranks = [(x, y) for x, y in zip(va, vb, strict=True) if x["split"] == split]
        effects[split] = {
            k: dict(
                first=a[split]["effects"][k]["median_drop_percent"],
                second=b[split]["effects"][k]["median_drop_percent"],
                view_winner_changes=sum(
                    (x[k + "_drop"] > 0) != (y[k + "_drop"] > 0) for x, y in ranks
                ),
            )
            for k in METRICS
        }
    exact = paired("cases.csv")
    winners = {}
    for name, path in (("primary", root), ("second", second)):
        vals = {
            (r["view"], r["target"], r["method"]): float(r["log"])
            for r in records(path / "scores.csv")
        }
        winners[name] = {(s, i): vals[s, i, "nearest"] > vals[s, i, "blend"] for s, i, _ in vals}
    return rounded(
        dict(
            codecs=dict(Counter(r["compression"] for r in errors)),
            pixels=summaries,
            primary_decision=[a["positive_bounce_result"], b["positive_bounce_result"]],
            highlight_guard=[a["highlight_guard"], b["highlight_guard"]],
            oracle_changed=sum(x["oracle"] != y["oracle"] for x, y in exact),
            target_winner_changes=sum(
                z != winners["second"][k] for k, z in winners["primary"].items()
            ),
            effects=effects,
            methods=changed,
        )
    )


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--live-cache", action="store_true")
    a = p.parse_args()
    folder = OUT if a.live_cache else SNAPSHOT
    results = differences(folder)
    dest = folder / "readers.json"
    if a.live_cache:
        dest.write_bytes((json.dumps(results, indent=2) + "\n").encode())
    elif results != json.loads(dest.read_bytes()):
        raise ValueError("Different reader effects")
    print(results["effects"])
    print(results["target_winner_changes"], "winner changes")
