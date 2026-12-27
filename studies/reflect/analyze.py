"""Re-fit all released RGB samples. No simulation libraries or network needed."""

import argparse
import csv
import json
import math
from pathlib import Path
from statistics import fmean, median

from model import FRONT, HOLD, SPREAD, ALL, evaluate, fit

HERE = Path(__file__).resolve().parent
CACHE = HERE.parents[1] / ".local" / "reflect"
SLICES = {
    "test": HOLD,
    "grazing": tuple(k for k in HOLD if k[0] == 70),
    "off_mirror": tuple(k for k in HOLD if k[2] != 0),
}
NAMES = ("front",) + tuple(f"spread{i}" for i in range(6)) + ("diffuse",)


def read(folder):
    inputs = json.loads((HERE / "inputs.json").read_bytes())
    values = {name: {} for name in inputs}
    with (folder / "samples.csv").open("r", newline="", encoding="utf8") as f:
        for row in csv.DictReader(f):
            item = values[row["material"]]
            angle = tuple(float(row[k]) for k in ("view", "axis", "offset"))
            rgb = tuple(float(row[k]) for k in ("red", "green", "blue"))
            if angle in item or not all(map(math.isfinite, rgb)):
                raise ValueError("Duplicate or invalid reference")
            item[angle] = rgb
    if any(set(d) != set(ALL) for d in values.values()):
        raise ValueError("Incomplete reference data")
    return inputs, values


def fit_material(data):
    result = {}
    for method, angles in zip(NAMES, (FRONT, *SPREAD, FRONT)):
        params = fit(data, angles, diffuse_only=method == "diffuse")
        fields = {
            "train": params[0],
            "roughness": params[1],
            "diffuse": list(params[2]),
            "F0": list(params[3]),
        }
        for key, points in SLICES.items():
            scaled, linear = evaluate(data, points, params)
            fields[key] = scaled
            fields[key + "_mae"] = linear
        result[method] = fields
    return result


def scores(results, key, trial="spread", control="front"):
    def score(r, method):
        if method == "spread":
            return fmean(r["spread" + str(i)][key] for i in range(6))
        return r[method][key]

    cells = [(name, score(r, control), score(r, trial)) for name, r in results.items()]
    base = fmean(a for _, a, _ in cells)
    candidate = fmean(b for _, _, b in cells)
    rel = sorted((100 * (b / a - 1.0), id) for id, a, b in cells if a > 0)
    return dict(
        n=len(cells),
        wins=sum(b < a for _, a, b in cells),
        ties=sum(a == b for _, a, b in cells),
        losses=sum(b > a for _, a, b in cells),
        before=round(base, 8),
        after=round(candidate, 8),
        change_pct=round((candidate / base - 1) * 100, 3) if base else None,
        median_pct=round(median(v for v, _ in rel), 3) if rel else None,
        smallest=rel[0][1] if rel else None,
        largest=rel[-1][1] if rel else None,
    )


def analyze(folder):
    inputs, values = read(folder)
    results = {i: fit_material(d) for i, d in values.items()}
    groups = sorted({r["family"] for r in inputs.values()})
    phase_wins = [
        sum(r["spread" + str(i)]["test"] < r["front"]["test"] for i in range(6))
        for r in results.values()
    ]
    stats = dict(
        materials=len(results),
        samples=len(results) * len(ALL),
        held_out_per_item=len(HOLD),
        negative_channels=sum(v < 0 for d in values.values() for rgb in d.values() for v in rgb),
        outcomes={k: scores(results, k) for k in ["test", "test_mae", "grazing", "off_mirror"]},
        front_vs_diffuse=scores(results, "test", "front", "diffuse"),
        groups={
            group: scores(
                {id: r for id, r in results.items() if inputs[id]["family"] == group}, "test"
            )
            for group in groups
        },
        phases=[scores(results, "test", "spread" + str(i)) for i in range(6)],
        improved_phases={str(i): phase_wins.count(i) for i in range(7)},
    )
    return stats, results


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--live-cache", action="store_true")
    opts = parser.parse_args()
    folder = CACHE if opts.live_cache else HERE / "snapshot"
    summary, models = analyze(folder)
    if opts.live_cache:
        (folder / "fits.json").write_text(json.dumps(models, indent=2) + "\n", encoding="utf8")
        (folder / "summary.json").write_text(json.dumps(summary, indent=2) + "\n", encoding="utf8")
    else:
        if summary != json.loads((folder / "summary.json").read_bytes()):
            raise SystemExit("Re-fit differs from the snapshot")
        prior = json.loads((folder / "fits.json").read_bytes())
        for name, variants in models.items():
            for method, fields in variants.items():
                for field, val in fields.items():
                    other = prior[name][method][field]
                    if val == other:
                        continue
                    pairs = zip(val, other, strict=True) if type(val) == list else [(val, other)]
                    if not all(math.isclose(x, y, rel_tol=1e-7, abs_tol=1e-9) for x, y in pairs):
                        raise SystemExit(f"{name}/{method}/{field} changed")
    print(summary["samples"], "evaluations,", summary["negative_channels"], "negative components")
    for k, d in summary["outcomes"].items():
        print(k, d)
    for k, d in summary["groups"].items():
        print(k, d["wins"], d["losses"], d["median_pct"])
    print(summary["improved_phases"])
