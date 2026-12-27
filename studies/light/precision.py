"""Higher-sample dial check. Only packing needs NumPy and Pillow."""

import argparse
import json
from statistics import mean, median

from gauge import (
    MEDIA,
    VIEWS,
    LIGHTS,
    MODES,
    REGIONS,
    SIZE,
    SNAPSHOT,
    pack,
    regions,
    unpack,
    layout,
)

SEEDS = (411, 718, 1501, 3427, 5199)
METHODS = MODES[2:5]


def evaluate(view, light, build):
    center, rim = regions(view)
    images = {}
    for suffix in ("", "-a", "-b"):
        if build and suffix:
            pack(view, light, suffix)
        raw = unpack(MEDIA / (view + "-" + light + suffix + ".png"))
        for index, (_, name, seed) in enumerate(layout(suffix)):
            images[name, seed or 411] = raw, index * 3 * SIZE
    a, ax = images["refa", 8017]
    b, bx = images["refb", 9539]

    def measure(image):
        rgb, shift = image

        def errors(mask):
            delta = err_a = err_b = 0
            for i in mask:
                val = rgb[i + shift]
                first = a[i + ax]
                second = b[i + bx]
                err_a += abs(val - first)
                err_b += abs(val - second)
                delta += abs(2 * val - first - second)
            return 0.5 * delta, err_a, err_b

        central, p, q = errors(center)
        outer, s, t = errors(rim)
        n = len(center) + len(rim)
        return dict(
            face=(central + outer) / n,
            center=central / len(center),
            rim=outer / len(rim),
            refa=(p + s) / n,
            refb=(q + t) / n,
        )

    trials = {
        str(k): {m: measure(images[m, k]) for m in (MODES[:5] if k == 411 else METHODS)}
        for k in SEEDS
    }
    return dict(noise=measure((a, ax))["refb"], trials=trials)


def compare(cells, first, second):
    """Positive numbers favor the first method."""

    def difference(trials, region, k):
        row = trials[str(k)]
        return row[second][region] - row[first][region]

    seeds = [median(difference(c["trials"], "face", k) for c in cells.values()) for k in SEEDS]

    def per_cell(r):
        return {
            label: mean(difference(c["trials"], r, k) for k in SEEDS) for label, c in cells.items()
        }

    margins = per_cell("face")
    high = median(margins.values())
    refs = [median(per_cell(r).values()) for r in ["refa", "refb"]]
    counts = [sum((sign * m) > 0 for m in margins.values()) for sign in (1, -1)]
    winner = None
    for name, sign, n in zip((first, second), (1, -1), counts):
        if n >= 7 and min(sign * x for x in seeds + refs) > 0:
            winner = name
    return dict(
        first=first,
        second=second,
        positive_for=first,
        first_wins=counts[0],
        second_wins=counts[1],
        consistent=winner,
        substantial=winner if abs(high) >= 1.0 else None,
        face=high,
        center=median(per_cell("center").values()),
        rim=median(per_cell("rim").values()),
        by_cell=margins,
        by_seed=seeds,
        by_reference=refs,
    )


def rounded(d):
    if isinstance(d, dict):
        return {k: rounded(v) for k, v in d.items()}
    if isinstance(d, list):
        return [rounded(v) for v in d]
    return round(d, 8) if isinstance(d, float) else d


def study(build=False):
    cells = {v + "-" + l: evaluate(v, l, build) for v in VIEWS for l in LIGHTS}

    def summary(method, seeds):
        return {
            region: median(
                mean(c["trials"][str(k)][method][region] for k in seeds) for c in cells.values()
            )
            for region in REGIONS
        }

    old = {method: summary(method, SEEDS[:1]) for method in MODES[:5]}
    main = {method: summary(method, SEEDS) for method in METHODS}
    pairs = [compare(cells, "thin", "bypass"), compare(cells, "path", "thin")]
    return rounded(
        dict(
            samples_per_reference=16384,
            seeds=list(SEEDS),
            old=old,
            median=main,
            noise=median(c["noise"] for c in cells.values()),
            paired=pairs,
            cells=cells,
        )
    )


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--pack", action="store_true")
    a = p.parse_args()
    result = study(a.pack)
    dest = SNAPSHOT / "precision.json"
    if a.pack:
        dest.write_bytes((json.dumps(result, indent=2) + "\n").encode())
    assert result == json.loads(dest.read_bytes())
    print("Median reference disagreement", result["noise"])
    print("Three methods over five matched seeds", result["median"])
    for pair in result["paired"]:
        print(pair)
