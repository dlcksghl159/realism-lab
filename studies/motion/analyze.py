"""Replay the entire measurement ledger with Python 3.10+, without image libraries."""

from collections import defaultdict
import argparse
import csv
import json
import re

from layout import CASES, FRAMES, WARM, REGIONS, H, W, STARTS, RUN, SNAPSHOT, methods, variants
import sys
from layout import ROOT, FOLLOWUP

sys.path.insert(0, str(ROOT / "skills" / "realism-lab" / "scripts"))
from temporal import report


def audit(folder, case):
    count = 1 if case == "still" else FRAMES
    with (folder / case / "checks.csv").open(encoding="utf8", newline="") as f:
        checks = list(csv.DictReader(f))
    if len(checks) != count:
        raise ValueError("Incomplete capture audit")
    for k, row in enumerate(checks):
        if row["case"] != case or int(row["frame"]) != k or int(row["samples"]) != 32:
            raise ValueError("Capture does not match the published run")
        if not all(
            re.fullmatch("[0-9a-f]{64}", row[key]) for key in ("png", "geometry", "decoded")
        ):
            raise ValueError("Invalid source digest")
        for key, limit in [("max_x", 0.01), ("max_y", 0.01), ("max_z", 1.0e-5)]:
            if not 0 <= float(row[key]) <= limit:
                raise ValueError("Unexpected projection residual")
        if not 0 < int(row["guard_hits"]) < H * W * 9 or not 0 < int(row["rotor_hits"]) < H * W * 9:
            raise ValueError("Missing part")
    return checks


def table(folder, case, additional=False):
    entries = {}
    name = "weights.csv" if additional else "errors.csv"
    expected_names = FOLLOWUP if additional else methods(case)
    with (folder / case / name).open(encoding="utf8", newline="") as f:
        reader = csv.DictReader(f)
        for item in reader:
            key = (int(item["frame"]), int(item["phase"]), item["method"], item["region"])
            if key in entries or None in item:
                raise ValueError("Duplicate or malformed measurement")
            n, x, y = int(item["pixels"]), float(item["l1"]), float(item["delta_l1"])
            if not (0 <= n <= H * W and 0 <= x <= 765 * n and 0 <= y <= 1530 * n):
                raise ValueError("Impossible error or mask size")
            entries[key] = (n, x, y)
    expected = (FRAMES - WARM) * len(STARTS) * len(expected_names) * len(REGIONS)
    if len(entries) != expected:
        raise ValueError("Incomplete grid")
    for i in range(WARM, FRAMES):
        for region in REGIONS:
            count = entries[i, 0, expected_names[0], region][0]
            if region == "frame" and count != H * W:
                raise ValueError("Unexpected frame size")
            if region == "guard" and not count:
                raise ValueError("Missing guard")
            if region == "transition" and case == "still" and count:
                raise ValueError("Static geometry moved")
            for start in STARTS:
                for name in expected_names:
                    if entries[i, start, name, region][0] != count:
                        raise ValueError("Coverage changed between methods")
                if additional:
                    continue
                if case in ("still", "pan"):
                    for suff, _, _ in variants(case):
                        if (
                            entries[i, start, "object" + suff, region]
                            != entries[i, start, "camera" + suff, region]
                        ):
                            raise ValueError("Stationary rotor changed earlier projection")
                if (
                    case == "still"
                    and entries[i, start, "fixed", region] != entries[i, start, "camera", region]
                ):
                    raise ValueError("Static reconstruction changed")
    return entries


def summarize(entries):
    groups = defaultdict(list)
    for (f, start, name, region), r in sorted(entries.items()):
        for phase in ("pooled", str(start)):
            groups[region, name, phase].append((f, *r))
    result = {}
    for (region, name, phase), records in groups.items():
        scores = None
        if any(x[1] for x in records):
            block = report(records)
            scores = dict(
                pixels=block["pixels"],
                mae=round(block["mae"], 8),
                change_mae=round(block["change_mae"], 8),
            )
        result.setdefault(region, {}).setdefault(name, {})[phase] = scores
    return result


def compare(stats, before, after):
    if stats[before]["pooled"] is None:
        return None
    out = {}
    for key in ("mae", "change_mae"):

        def rate(phase):
            x = stats[before][phase][key]
            y = stats[after][phase][key]
            return round(100 * (y / x - 1), 4) if x else None

        out[key] = dict(pct=rate("pooled"), starts=[rate(str(n)) for n in STARTS])
    return out


def combined(folder, case):
    base = table(folder, case)
    additional = table(folder, case, True)
    for (i, start, method, region), r in additional.items():
        if base[i, start, "current", region][0] != r[0]:
            raise ValueError("Region changed in follow-up")
        if case == "still" and method.startswith("joint") and base[i, start, "fixed", region] != r:
            raise ValueError("Static policy should equal simple accumulation")
    return {**base, **additional}


def verify_static(folder, scores):
    extra = json.loads((folder / "static_check.json").read_bytes())
    if (
        set(extra) != {"no_guard", "mixed_guard", "only_guard"}
        or sum(r["pixels"] for r in extra.values()) != W * H
    ):
        raise ValueError("Inconsistent coverage partition")
    for r in extra.values():
        if (
            r["fraction"] != round(r["rejected_in_cycle"] / (9 * r["pixels"]), 8)
            or not 0 <= r["fraction"] <= 1
        ):
            raise ValueError("Invalid rejection fraction")
    for method in ("current", "camera", "camera_z", "camera_both"):
        for metric in ("mae", "change_mae"):
            average = sum(r["pixels"] * r[method][metric] for r in extra.values()) / (W * H)
            if abs(average - scores["frame"][method]["pooled"][metric]) > 1.0e-7:
                raise ValueError("Static partition does not recover the original score")


def analyze(folder, cases, primary_only=False):
    scores = {}
    rows = 0
    checks = []
    for case in cases:
        checks.extend(audit(folder, case))
        values = table(folder, case) if primary_only else combined(folder, case)
        rows += len(values)
        scores[case] = summarize(values)
    if "still" in cases and not primary_only:
        verify_static(folder, scores["still"])
    overview = dict(
        captures=len(checks),
        records=rows,
        projections={k: max(float(x[k]) for x in checks) for k in ("max_x", "max_y", "max_z")},
        results=scores,
    )
    return overview


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--live-cache", action="store_true")
    p.add_argument("--primary-only", action="store_true")
    p.add_argument("--cases", choices=CASES, nargs="+", default=CASES)
    args = p.parse_args()
    directory = RUN if args.live_cache else SNAPSHOT
    results = analyze(directory, args.cases, args.primary_only)
    if tuple(args.cases) == CASES and not args.primary_only:
        path = directory / "summary.json"
        if args.live_cache:
            path.write_bytes((json.dumps(results, indent=2) + "\n").encode())
        elif results != json.loads(path.read_bytes()):
            raise ValueError("Published rollup differs")
    print(
        "Source frames",
        results["captures"],
        "rows",
        results["records"],
        "projection audit",
        results["projections"],
    )
    for case, groups in results["results"].items():
        for region, stats in groups.items():
            trial = compare(stats, "camera", "object")
            if trial is not None:
                print(case, region, "camera to object", *(v["pct"] for v in trial.values()))
    if not args.primary_only:
        for case, stats in results["results"].items():
            print(case, "follow-up vs control", compare(stats["frame"], "object_both", "joint"))
    if "both" in results["results"]:
        for before, after in [
            ("camera", "object"),
            ("camera_both", "object_both"),
            ("current", "object_both"),
        ]:
            print(before, after, compare(results["results"]["both"]["transition"], before, after))
