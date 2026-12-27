"""Equal-budget off-plane follow-up. Run from the repository root."""

import argparse
import csv
from functools import lru_cache
import json
import math

from analyze import scores, read, CACHE, HERE
from model import SPREAD, HOLD, basis, evaluate, fit

KEPT = tuple(
    k
    for a in (0, 90)
    for v in (10, 35, 60)
    for k in sorted((q for q in SPREAD[0] if q[:2] == (v, a)), key=lambda x: (abs(x[2]), x[2]))[:2]
)
SIDE = tuple(
    (v, a, theta, phi)
    for v in (10, 35, 60)
    for a in (0, 90)
    for theta, phi in ((25, 90), (65, -90))
)
WIDE = KEPT + SIDE
PROBE = tuple(
    (v, a, theta, i * 45 + 22.5)
    for v in (25, 45, 70)
    for a in (0, 45, 90, 135)
    for theta in (15, 30, 45, 65)
    for i in range(8)
)
EXTRA = SIDE + PROBE


@lru_cache(maxsize=3000)
def other_basis(v, theta, phi, r):
    # Both vectors point outwards. v and theta are unsigned polar angles here.
    view, light, angle = map(math.radians, (v, theta, phi))
    nv, nl = math.cos(view), math.cos(light)
    vl = nv * nl + math.sin(view) * math.sin(light) * math.cos(angle)
    vh = math.sqrt(0.5 * (1.0 + vl))
    nh = min(1.0, (nv + nl) / (2 * vh))
    if r is None:
        return nl / math.pi, 0.0, 0.0
    a2 = r**4
    d = a2 / (math.pi * ((1 - nh * nh) + a2 * nh * nh) ** 2)
    vis = 0.5 / (nl * math.sqrt((1 - a2) * nv * nv + a2) + nv * math.sqrt((1 - a2) * nl * nl + a2))
    q = (1.0 - vh) ** 5
    return nl / math.pi, d * vis * nl * (1 - q), d * vis * nl * q


def dispatch(k, r):
    if len(k) == 3:
        return basis(k[0], k[2], r)
    return other_basis(k[0], k[2], k[3], r)


def sample(inputs):
    import mitsuba as mi
    from collect import input_file

    mi.set_variant("scalar_rgb")

    def vec(angle, axis):
        t, p = map(math.radians, (angle, axis))
        return mi.Vector3f(math.sin(t) * math.cos(p), math.sin(t) * math.sin(p), math.cos(t))

    ctx = mi.BSDFContext()
    si = mi.SurfaceInteraction3f()
    with (CACHE / "offaxis.csv").open("w", newline="", encoding="utf8") as f:
        out = csv.writer(f, lineterminator="\n")
        out.writerow(["material", "view", "axis", "polar", "relative", "red", "green", "blue"])
        for name, row in inputs.items():
            b = mi.load_dict({"type": "measured", "filename": str(input_file(name, row, False))})
            for v, a, t, p in EXTRA:
                si.wi = vec(v, a)
                rgb = tuple(float(x) for x in b.eval(ctx, si, vec(t, p + a)))
                out.writerow([name, v, a, t, p, *rgb])
    print(len(EXTRA) * len(inputs), "extra evaluations")


def replay(folder):
    inputs, values = read(folder)
    initial = json.loads((folder / "fits.json").read_bytes())
    with (folder / "offaxis.csv").open("r", newline="", encoding="utf8") as f:
        for row in csv.DictReader(f):
            item = values[row["material"]]
            angle = tuple(float(row[k]) for k in ("view", "axis", "polar", "relative"))
            rgb = tuple(float(row[k]) for k in ("red", "green", "blue"))
            if angle in item or not all(map(math.isfinite, rgb)):
                raise ValueError("Bad off-plane record")
            item[angle] = rgb
    results = {}
    for item, d in values.items():
        if {k for k in d if len(k) == 4} != set(EXTRA):
            raise ValueError("Incomplete grid")
        models = {}
        for method in ("front", "spread0", "wide"):
            if method == "wide":
                params = fit(d, WIDE, coefficients=dispatch)
            else:
                record = initial[item][method]
                params = tuple(record[k] for k in ("train", "roughness", "diffuse", "F0"))
            record = dict(
                train=params[0], roughness=params[1], diffuse=list(params[2]), F0=list(params[3])
            )
            for name, points in (("plane", HOLD), ("side", PROBE)):
                record[name], record[name + "_mae"] = evaluate(
                    d, points, params, coefficients=dispatch
                )
            models[method] = record
        results[item] = models
    comparisons = {}
    for trial, control in (("wide", "spread0"), ("wide", "front"), ("spread0", "front")):
        comparisons[trial + "_vs_" + control] = {
            key: scores(results, key, trial, control)
            for key in ("plane", "plane_mae", "side", "side_mae")
        }
    return comparisons, results


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--sample", action="store_true")
    parser.add_argument("--live-cache", action="store_true")
    opts = parser.parse_args()
    if opts.sample:
        if not opts.live_cache:
            parser.error("Use --live-cache with --sample")
        sample(json.loads((HERE / "inputs.json").read_bytes()))
    folder = CACHE if opts.live_cache else HERE / "snapshot"
    summary, models = replay(folder)
    if opts.live_cache:
        (folder / "offaxis_fits.json").write_text(
            json.dumps(models, indent=2) + "\n", encoding="utf8"
        )
        (folder / "offaxis_summary.json").write_text(
            json.dumps(summary, indent=2) + "\n", encoding="utf8"
        )
    else:
        if summary != json.loads((folder / "offaxis_summary.json").read_bytes()):
            raise SystemExit("Off-plane summary differs")
        prior = json.loads((folder / "offaxis_fits.json").read_bytes())
        if set(prior) != set(models):
            raise ValueError("Incomplete fitted material set")
        for key, records in models.items():
            for name, record in records.items():
                for field, value in record.items():
                    target = prior[key][name][field]
                    pairs = (
                        zip(value, target, strict=True)
                        if isinstance(value, list)
                        else [(value, target)]
                    )
                    if not all(math.isclose(x, y, rel_tol=1e-7, abs_tol=1e-9) for x, y in pairs):
                        raise ValueError(f"Mismatched fit {key}/{name}/{field}")
    for key, summary_rows in summary.items():
        print(
            key, [(k, v["wins"], v["median_pct"], v["change_pct"]) for k, v in summary_rows.items()]
        )
