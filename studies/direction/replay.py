"""Score fixed GGX fits on the 876 held-out directions per material."""

import argparse
import json
import math
from pathlib import Path
from statistics import fmean, median

from paths import ITEMS, HERE, REFERENCE, CACHE, TRAIN, TEST, RADII, PHASES, rows
from lobe import predict, CHOICES

RING_SIZE = len(PHASES)
SPAN = 1 + len(RADII) * RING_SIZE
HARMONIC = tuple((math.cos(math.radians(p * 2)), math.sin(math.radians(p * 2))) for p in PHASES)


def ring_moment(signal):
    if len(signal) != RING_SIZE:
        raise ValueError("Incomplete ring")
    total = sum(signal)
    if total <= 0:
        return (0.0, 0.0)
    return tuple(sum(x * h[k] for x, h in zip(signal, HARMONIC)) / total for k in range(2))


def signatures(colors):
    weights = [
        max(0.0, sum(rgb) / 3.0 / light[2]) for (_, light), rgb in zip(TEST, colors, strict=True)
    ]
    return [
        ring_moment(weights[i : i + RING_SIZE])
        for start in range(0, len(TEST), SPAN)
        for i in range(start + 1, start + SPAN, RING_SIZE)
    ]


def errors(actual, outputs):
    total = absolute = 0.0
    for truth, pred in zip(actual, outputs, strict=True):
        for v, p in zip(truth, pred, strict=True):
            d = abs(v - p)
            absolute += d
            total += (d / (0.1 + abs(v))) ** 2
    n = len(actual) * 3
    return math.sqrt(total / n), absolute / n


def valid(entry, method, rows, count):
    shape = tuple(entry["shape"])
    if shape not in CHOICES[method]:
        raise ValueError("Unknown response shape")
    if not all(
        0 <= d <= 1 and 0 <= f <= 1 and d + f <= 1.00000001
        for d, f in zip(entry["diffuse"], entry["F0"], strict=True)
    ):
        raise ValueError("Color bound violated")
    predictions = [predict(entry, p) for p in TRAIN[:count]]
    train, _ = errors(rows[:count], predictions)
    if not math.isclose(entry["train"], train, rel_tol=1e-7, abs_tol=1.0e-10):
        raise ValueError("Recorded train score differs")


def summarize(scored, candidate, base):
    result = {}
    both = set(scored)
    for key in ("scaled", "shape", "linear"):
        pairs = [(name, row[base][key], row[candidate][key]) for name, row in scored.items()]
        wins = {
            name
            for name, a, b in pairs
            if b < a and not math.isclose(a, b, rel_tol=1.0e-9, abs_tol=1.0e-12)
        }
        ties = sum(math.isclose(a, b, rel_tol=1.0e-9, abs_tol=1.0e-12) for _, a, b in pairs)
        if key != "linear":
            both &= wins
        a = fmean(v for _, v, _ in pairs)
        b = fmean(v for _, _, v in pairs)
        result[key] = dict(
            wins=len(wins),
            ties=ties,
            losses=len(pairs) - ties - len(wins),
            before=round(a, 9),
            after=round(b, 9),
            pooled_pct=round(100 * (b / a - 1), 4) if a else None,
            median_pct=round(median(100 * (u / v - 1) for _, v, u in pairs if v > 0), 4),
        )
    return dict(n=len(scored), both=len(both), **result)


def score(folder, prior):
    inputs = rows(folder / "samples.csv")
    fits = json.loads((folder / "fits.json").read_bytes())
    earlier = json.loads((prior / "offaxis_fits.json").read_bytes())
    if set(fits) != set(ITEMS) or len(TEST) != 876 or len(TRAIN) != 48:
        raise ValueError("Study layout differs")
    measured = {}
    summary = {"materials": len(inputs), "train_sizes": [24, 48], "tests_per_material": len(TEST)}
    for name, raw in inputs.items():
        expected = raw[len(TRAIN) :]
        reference = signatures(expected)
        if len(reference) != 72:
            raise ValueError("Wrong number of test rings")
        measured[name] = {}
        for count in ("24", "48"):
            d = fits[name][count]
            if (
                not d["iso"]["train"] + 1.0e-9
                >= d["aligned"]["train"]
                >= d["free"]["train"] - 1.0e-9
            ):
                raise ValueError("Nested training losses must not increase")
            if count == "24" and d["iso"]["shape"][0] != earlier[name]["wide"]["roughness"]:
                raise ValueError("Unexpected prior baseline roughness for " + name)
            out = measured[name][count] = {}
            for method in ("iso", "aligned", "free", "rotated"):
                trial = "free" if method == "rotated" else method
                if method != "rotated":
                    valid(d[trial], trial, raw, int(count))
                angle = (
                    90
                    if method == "rotated" and d["free"]["shape"][0] != d["free"]["shape"][1]
                    else 0
                )
                values = [predict(d[trial], r, angle) for r in TEST]
                scaled, linear = errors(expected, values)
                shape = fmean(
                    math.dist(x, y) for x, y in zip(signatures(values), reference, strict=True)
                )
                out[method] = dict(
                    scaled=round(scaled, 11), shape=round(shape, 11), linear=round(linear, 11)
                )
    for count in ("24", "48"):
        summary[count] = {}
        for group in ("anisotropic", "others"):
            selected = {
                k: r[count]
                for k, r in measured.items()
                if (group == "anisotropic") == (ITEMS[k]["family"] == "anisotropic")
            }
            isotropic = sum(
                fits[k][count]["free"]["shape"][0] == fits[k][count]["free"]["shape"][1]
                for k in selected
            )
            result = {"collapsed_to_equal_axes": isotropic}
            for method, base in (
                ("free", "iso"),
                ("aligned", "iso"),
                ("free", "aligned"),
                ("rotated", "free"),
            ):
                result[method + "_vs_" + base] = summarize(selected, method, base)
            summary[count][group] = result
    return summary, measured


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--live-cache", action="store_true")
    p.add_argument("--prior", type=Path, default=REFERENCE / "snapshot")
    args = p.parse_args()
    path = CACHE if args.live_cache else HERE / "snapshot"
    result, per_item = score(path, args.prior)
    for key, data in [("summary", result), ("scores", per_item)]:
        file = path / (key + ".json")
        if args.live_cache:
            file.write_text(json.dumps(data, indent=2) + "\n", encoding="utf8")
        elif json.loads(file.read_bytes()) != data:
            raise SystemExit("Score replay differs from " + key)
    for count in ("24", "48"):
        for group, d in result[count].items():
            print(count, group, "equal axes", d["collapsed_to_equal_axes"])
            for pair in ("free_vs_iso", "aligned_vs_iso", "rotated_vs_free"):
                r = d[pair]
                print(
                    pair,
                    "both",
                    r["both"],
                    [(k, r[k]["wins"], r[k]["median_pct"]) for k in ("scaled", "shape", "linear")],
                )
