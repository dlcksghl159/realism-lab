"""Verify per-direction placement bounds and replay the two decisions. Standard library only."""

from collections import Counter, defaultdict
import argparse
import csv
import json
import math
from statistics import median, quantiles

from grid import CACHE, SNAPSHOT, NAMES, DENSE, SCALE, normals, PLANES
from collect import inputs


def read(path):
    with path.open(encoding="utf8", newline="") as f:
        yield from csv.DictReader(f)


def dist(values):
    values = list(values)
    return dict(
        p50=round(median(values), 7),
        p95=round(quantiles(values, n=100, method="inclusive")[94], 7),
        max=round(max(values), 7),
    )


def bounds_by_asset(rows, ids, name):
    counts = Counter({a: 0 for a in ids})
    for row in rows:
        if row["asset"] in counts:
            counts[row["asset"]] += row[name][2]
    n = len(ids)
    winners = sum(x >= 22 for x in counts.values())
    return dict(
        assets=n,
        accepted=sum(counts.values()),
        total=n * 24,
        covered=winners,
        meets_threshold=winners * 4 >= n * 3,
        per_asset_median=median(counts.values()),
    )


def compare(rows, models, labels, part):
    group = {k for k, model in models.items() if model["status"] == "ok"}
    cats = defaultdict(list)
    for asset in sorted(group):
        cats[models[asset]["category"]].append(asset)
    data = {}
    for name in labels:
        all_assets = bounds_by_asset(rows, group, name)
        ranking = {a: sum(r[name][2] for r in items) for a, items in part.items()}
        data[name] = dict(
            **all_assets,
            worst=sorted(ranking.items(), key=lambda p: (p[1], p[0]))[:5],
            categories={k: bounds_by_asset(rows, v, name) for k, v in sorted(cats.items())},
        )
    if "cap81" in labels:
        before = {a: sum(r["cap25"][2] for r in cells) for a, cells in part.items()}
        after = {a: sum(r["cap81"][2] for r in cells) for a, cells in part.items()}
        unchanged = sorted(a for a in before if after[a] == before[a])
        data["cap81"]["versus_25"] = dict(
            same_number_of_scans=len(unchanged),
            both_perfect=sum(before[a] == 24 for a in unchanged),
            same_but_needed_fallback=[a for a in unchanged if before[a] < 24],
            more_scans=sum(before[a] > after[a] for a in before),
            gained=sum(not r["cap25"][2] and r["cap81"][2] for r in rows),
            lost=sum(r["cap25"][2] and not r["cap81"][2] for r in rows),
        )
    return data


def digest(folder, transfer=False):
    sources = inputs(transfer)
    labels = DENSE if transfer else NAMES
    models = {}
    for r in read(folder / "models.csv"):
        name = r["asset"]
        if name not in sources or name in models or r["category"] != sources[name]["category"]:
            raise ValueError("Unexpected asset or category")
        if r["status"] not in ("ok", "animation", "degenerate", "skin", "morph"):
            raise ValueError("Unexplained exclusion")
        for field in ("points", "unique", "hull"):
            r[field] = int(r[field])
        d = r["diagonal"] = float(r["diagonal"])
        if r["status"] == "ok" and not (
            0 <= r["hull"] <= r["unique"] <= r["points"] and 0 < d < math.inf
        ):
            raise ValueError("Impossible geometry counts")
        models[name] = r
    if models.keys() != sources.keys():
        raise ValueError("Missing cohort members")
    ok = {k: m for k, m in models.items() if m["status"] == "ok"}
    query = list(normals(transfer))
    grouped = defaultdict(list)
    rows = []
    hull_error = []
    for r in read(folder / "queries.csv"):
        name = r["asset"]
        model = ok[name]
        d = model["diagonal"]
        i = len(grouped[name])
        tilt, a, n = query[i]
        if (tilt, a) != (float(r["tilt"]), float(r["azimuth"])):
            raise ValueError("Direction sequence changed")
        h, b = float(r["exact"]), float(r["box"])
        err = (h - b) / d
        if not -1e-8 <= err <= 1 + 1e-8 or (not tilt and abs(err) > 1.0e-8):
            raise ValueError("Box control failed")
        if r["hull"]:
            residual = abs(h - float(r["hull"])) / d
            if not model["hull"] or not residual <= 1e-8:
                raise ValueError("Hull invariant failed")
            hull_error.append(residual)
        elif model["hull"]:
            raise ValueError("Missing projected hull")
        row = dict(
            asset=name,
            tilt=tilt,
            azimuth=a,
            set_name="fresh" if i >= 37 else "original",
            gap=err,
            mm=(h - b) * 1000,
            root=h,
        )
        for label in labels:
            low, high = r[label + "_L"], r[label + "_U"]
            used = int(r[label + "_accepted"])
            outside = tilt == 35 and label.startswith("cap")
            if outside:
                if low or high or used:
                    raise ValueError("Unexpected out-of-range acceptance")
                row[label] = (None, None, 0)
                continue
            L, U = float(low), float(high)
            el, eu = (h - L) / d, (U - h) / d
            if not -1e-8 <= el <= 2 or not -1e-8 <= eu <= 1 + 1e-8 or L - U > d * 1e-8:
                raise ValueError("Interval violation")
            if used != int(U - L <= d / SCALE) or (used and el > 1 / SCALE + 1e-8):
                raise ValueError("Acceptance or fallback violation")
            row[label] = (el, eu, used)
        rows.append(row)
        grouped[name].append(row)
    if set(grouped) != set(ok) or any(len(v) != len(query) for v in grouped.values()):
        raise ValueError("Incomplete queries")
    cross = {}
    for c in read(folder / "cross.csv"):
        name = c["asset"]
        e = float(c["max_relative"])
        if (
            name in cross
            or name not in ok
            or int(c["queries"]) != len(query)
            or c["three_revision"] != "180"
            or not 0 <= e <= 1e-6
            or not math.isclose(
                float(c["max_absolute_m"]), e * ok[name]["diagonal"], abs_tol=1e-11, rel_tol=1e-5
            )
        ):
            raise ValueError("Three.js verification failed")
        cross[name] = e
    if cross.keys() != ok.keys():
        raise ValueError("Incomplete second implementation")
    phases = {}
    for tilt in PLANES:
        block = [r for r in rows if r["tilt"] == tilt and r["set_name"] == "original"]
        phases[str(tilt)] = dict(
            count=len(block),
            box_mm=dist(x["mm"] for x in block),
            box_normalized=dist(x["gap"] * SCALE for x in block),
            box_beyond=sum(x["gap"] > 1 / SCALE for x in block),
            pivot_abs_mm=dist(abs(x["root"]) * 1000 for x in block),
            pivot_beyond=sum(abs(x["root"]) > ok[x["asset"]]["diagonal"] / SCALE for x in block),
            by_grid={g: sum(x[g][2] for x in block) for g in labels},
        )
    decisions = {}
    for group in ("original", "fresh") if transfer else ("original",):
        part = {
            name: [r for r in cells if r["set_name"] == group and 0 < r["tilt"] <= 15]
            for name, cells in grouped.items()
        }
        if any(len(v) != 24 for v in part.values()):
            raise ValueError("Missing primary directions")
        block = [r for v in part.values() for r in v]
        decisions[group] = compare(block, models, labels, part)
        for name in labels:
            accepted = [r[name][0] for r in block if r[name][2]]
            values = decisions[group][name]
            values.update(
                max_accepted_D=round(max(accepted), 11) if accepted else None,
                gap_if_lower_only=dist(r[name][0] * SCALE for r in block),
                depth_if_upper_only=dist(r[name][1] * SCALE for r in block),
            )
    candidate = "cap81" if transfer else "cap25"
    hulls = [m for m in ok.values() if m["hull"]]
    totals = {f: sum(m[f] for m in hulls) for f in ["points", "unique", "hull"]}
    outcome = dict(
        models=len(models),
        eligible=len(ok),
        records=len(rows),
        candidate=candidate,
        meets_threshold=all(x[candidate]["meets_threshold"] for x in decisions.values()),
        excluded={a: m["status"] for a, m in models.items() if a not in ok},
        hulls=len(hulls),
        points_in_hull_cohort=totals,
        hull_fraction=dist(m["hull"] / m["points"] for m in hulls),
        max_hull_difference_D=max(hull_error),
        max_renderer_difference_D=max(cross.values()),
        by_tilt=phases,
        decision=decisions,
    )
    return json.loads(json.dumps(outcome, allow_nan=False))


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--live-cache", action="store_true")
    p.add_argument("--cohort", choices=("first", "transfer", "all"), default="all")
    args = p.parse_args()
    for transfer in (False, True):
        if args.cohort != "all" and (args.cohort == "transfer") != transfer:
            continue
        folder = (CACHE if args.live_cache else SNAPSHOT) / ("transfer" if transfer else "run")
        data = digest(folder, transfer)
        path = folder / "summary.json"
        if args.live_cache:
            path.write_bytes((json.dumps(data, indent=2, ensure_ascii=False) + "\n").encode())
        elif data != json.loads(path.read_bytes()):
            raise ValueError("Published results differ")
        print(folder.name, data["records"], "queries, threshold met", data["meets_threshold"])
        for n, phase in data["decision"].items():
            for label, x in phase.items():
                print(
                    n,
                    label,
                    "covered",
                    x["covered"],
                    "/",
                    x["assets"],
                    "accepted",
                    x["accepted"],
                    "/",
                    x["total"],
                )
