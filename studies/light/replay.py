"""Verify selected neighbors, linear weights, oracle and per-view scores without photographs."""

import argparse
import csv
import json
import math
from statistics import fmean, median
import sys

from data import OUT, SNAPSHOT, ROOMS, NAMES, METRICS, KINDS, DIRECTIONS, DIRECT, ROOT, library

sys.path.insert(0, str(ROOT / "skills" / "realism-lab" / "scripts"))
from light_match import choose


def records(path):
    with path.open(encoding="utf8", newline="") as stream:
        yield from csv.DictReader(stream)


def number(v, positive=False):
    x = float(v)
    if not 0.0 <= x < math.inf or (positive and x == 0):
        raise ValueError("Invalid observation")
    return x


def pair_key(view, i, j):
    return (view, max(i, j), min(i, j))


def read(directory):
    totals = {k: 0 for k in KINDS}
    expected = {(s, i) for s in ROOMS for i in DIRECTIONS}
    inventory = set()
    for r in records(directory / "inputs.csv"):
        s, i = r["view"], int(r["light"])
        if (s, i) in inventory or r["room"] != ROOMS[s]:
            raise ValueError("Invalid inventory")
        inventory.add((s, i))
        for k in KINDS:
            count = int(r[k + "_negative"])
            if count < 0 or count > (4500000 if k == "scene" else 196608):
                raise ValueError("Negative count")
            totals[k] += count
    if inventory != expected:
        raise ValueError("Incomplete photos")
    pairs = {}
    for r in records(directory / "probe_pairs.csv"):
        s, i, j = r["view"], int(r["i"]), int(r["j"])
        key = (s, i, j)
        a, b = number(r["gray_sq"]), number(r["chrome_sq"])
        if key in pairs or s not in ROOMS or not 0 <= j < i < 25 or max(a, b) > 2.0000001:
            raise ValueError("Incorrect descriptor ledger")
        pairs[key] = (a, b)
    if len(pairs) != 9000:
        raise ValueError("Missing pair")
    singles = {}
    for r in records(directory / "singles.csv"):
        s, i, j = r["view"], int(r["target"]), int(r["other"])
        if (s, i) not in expected or j not in library(i) or (s, i, j) in singles:
            raise ValueError("Oracle leakage or unmatched target")
        singles[s, i, j] = number(r["log"])
    if len(singles) != 12960:
        raise ValueError("Incomplete library comparison")
    cases = {}
    for r in records(directory / "cases.csv"):
        s, i = r["view"], int(r["target"])
        if (
            (s, i) not in expected
            or (s, i) in cases
            or r["split"] != ("direct" if i in DIRECT else "bounce")
        ):
            raise ValueError("Unexpected fold")
        number(r["mean_train"], True)
        best = min(library(i), key=lambda j: (singles[s, i, j], j))
        if int(r["oracle"]) != best or number(r["oracle_log"]) != singles[s, i, best]:
            raise ValueError("Invalid best single-state score")
        distances = {j: pairs[pair_key(s, i, j)] for j in library(i)}
        nearest = choose(distances, "nearest")[0][0]
        cases[s, i] = dict(
            view=s,
            light=i,
            split=r["split"],
            room=ROOMS[s],
            oracle=best,
            nearest=nearest,
            best=singles[s, i, best],
            probe_distance=math.sqrt(fmean(distances[nearest])),
            oracle_distance=math.sqrt(fmean(distances[best])),
            scores={},
        )
    if set(cases) != expected:
        raise ValueError("Missing folds")
    for r in records(directory / "scores.csv"):
        s, i, method = r["view"], int(r["target"]), r["method"]
        scores = cases[s, i]["scores"]
        if method not in NAMES or method in scores:
            raise ValueError("Bad method")
        picks = list(map(int, r["picks"].split()))
        ws = [number(w, True) for w in r["weights"].split()]
        wanted = choose({j: pairs[pair_key(s, i, j)] for j in library(i)}, method)
        if (
            picks != [k for k, w in wanted]
            or len(ws) != len(picks)
            or abs(math.fsum(ws) - 1) > 1.0e-12
            or any(abs(wa - w) > 1e-13 for wa, (_, w) in zip(ws, wanted))
        ):
            raise ValueError("Selection mismatch")
        scores[method] = {k: number(r[k]) for k in METRICS}
        if method == "nearest" and abs(scores[method]["log"] - singles[s, i, picks[0]]) > 1.0e-12:
            raise ValueError("Inconsistent nearest image")
    if any(set(d["scores"]) != set(NAMES) for d in cases.values()):
        raise ValueError("Missing predictions")
    return totals, [cases[s, i] for s in ROOMS for i in DIRECTIONS]


def drop(a, b):
    if a <= 0:
        raise ValueError("Zero baseline")
    return 100 * (1.0 - b / a)


def per_view(rows):
    table = []
    for s, room in ROOMS.items():
        for split in ("bounce", "direct"):
            group = [r for r in rows if r["view"] == s and r["split"] == split]
            if len(group) != (18 if split == "bounce" else 7):
                raise ValueError("Unexpected number of lights")
            item = dict(view=s, room=room, split=split, targets=len(group))
            for k in METRICS:
                for name in NAMES:
                    item[name + "_" + k] = fmean(r["scores"][name][k] for r in group)
                x = item["nearest_" + k]
                item[k + "_drop"] = drop(x, item["blend_" + k])
            item["oracle_log"] = fmean(r["best"] for r in group)
            table.append(item)
    return table


def effect(views, k="log"):
    v = [item[k + "_drop"] for item in views]
    return dict(
        views=len(v),
        improved=sum(x > 0 for x in v),
        regressed=sum(x < 0 for x in v),
        median_drop_percent=median(v),
        mean_drop_percent=fmean(v),
    )


def case_summary(row):
    nearest = row["scores"]["nearest"]["log"]
    blend = row["scores"]["blend"]["log"]
    return dict(
        view=row["view"],
        light=row["light"],
        nearest=row["nearest"],
        best_single=row["oracle"],
        nearest_distance=row["probe_distance"],
        best_single_distance=row["oracle_distance"],
        nearest_log=nearest,
        blend_log=blend,
        best_single_log=row["best"],
        drop_percent=drop(nearest, blend),
    )


def summarize(table, cases, split):
    views = [x for x in table if x["split"] == split]
    subset = [x for x in cases if x["split"] == split]
    by_room = {
        room: effect([x for x in views if x["room"] == room])
        for room in sorted(set(ROOMS.values()))
    }
    without = {room: effect([x for x in views if x["room"] != room]) for room in by_room}
    methods = {n: {k: fmean(x[n + "_" + k] for x in views) for k in METRICS} for n in NAMES}
    results = {k: effect(views, k) for k in METRICS}
    over = sum(r["scores"]["blend"]["log"] > r["scores"]["nearest"]["log"] for r in subset)
    under = sum(r["scores"]["blend"]["log"] < r["scores"]["nearest"]["log"] for r in subset)
    stats = dict(
        views=30,
        targets=len(subset),
        regressions=over,
        improvements=under,
        methods=methods,
        effects=results,
        by_room=by_room,
        drop_room=without,
        oracle_mean=fmean(row["best"] for row in subset),
        picked_oracle=sum(row["oracle"] == row["nearest"] for row in subset),
        beats_oracle=sum(row["scores"]["blend"]["log"] < row["best"] for row in subset),
        worst_view=min(views, key=lambda x: x["log_drop"])["view"],
        best_view=max(views, key=lambda x: x["log_drop"])["view"],
    )
    examples = [case_summary(r) for r in subset]
    stats.update(
        worst_case=min(examples, key=lambda r: r["drop_percent"]),
        best_case=max(examples, key=lambda r: r["drop_percent"]),
        closest_case=min(examples, key=lambda r: r["nearest_distance"]),
        oracle_gap=max(examples, key=lambda r: r["nearest_log"] - r["best_single_log"]),
    )
    return stats


def rounded(x):
    if isinstance(x, dict):
        return {k: rounded(v) for k, v in x.items()}
    if isinstance(x, float):
        return round(x, 10)
    return x


def analyze(directory):
    totals, cases = read(directory)
    table = per_view(cases)
    reports = {name: summarize(table, cases, name) for name in ("bounce", "direct")}
    effect = reports["bounce"]["effects"]
    primary = effect["log"]["improved"] >= 23 and effect["log"]["median_drop_percent"] >= 10.0
    guard = effect["bright"]["median_drop_percent"] >= -5.0
    summary = dict(
        positive_bounce_result=primary,
        highlight_guard=guard,
        negative_components={
            k: dict(count=totals[k], total=750 * (4500000 if k == "scene" else 196608))
            for k in KINDS
        },
        **reports,
    )
    return rounded(summary), [rounded(x) for x in table]


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--live-cache", action="store_true")
    args = p.parse_args()
    directory = OUT if args.live_cache else SNAPSHOT
    result, table = analyze(directory)
    dest = directory / "summary.json"
    views = directory / "views.csv"
    if args.live_cache:
        dest.write_bytes((json.dumps(result, indent=2) + "\n").encode())
        with views.open("w", encoding="utf8", newline="") as f:
            writer = csv.DictWriter(f, fieldnames=list(table[0]), lineterminator="\n")
            writer.writeheader()
            writer.writerows(table)
    else:
        if json.loads(dest.read_bytes()) != result:
            raise ValueError("Published summary changed")
        actual = list(records(views))
        if actual != [{k: str(v) for k, v in r.items()} for r in table]:
            raise ValueError("View rows changed")
    print("Primary", result["positive_bounce_result"], "highlight guard", result["highlight_guard"])
    for name in ["bounce", "direct"]:
        print(name, result[name]["effects"], result[name]["regressions"], "target regressions")


if __name__ == "__main__":
    main()
