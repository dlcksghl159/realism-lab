"""Test four samples against a one-sample material and its variance heuristic."""

import argparse
import csv
import io
import json
import sys

from fetch import HERE, CACHE, read

sys.path.insert(0, str(HERE.parent / "filter"))
from evaluate import Image, np, spec, policy_maps, reduce_box, unit

LEVELS = (4, 16)
ARCS = (0, 90)
LIGHT = np.linspace(-65.0, -25.0, 49)
VIEW = 45
STEPS = ("mean", "variance", "four")


def maps(item, entry):
    decoded = read(item, entry)
    with Image.open(io.BytesIO(decoded["NormalGL"])) as f:
        normals = np.asarray(f.convert("RGB"), dtype=np.float32) / 127.5 - 1.0
    with Image.open(io.BytesIO(decoded["Roughness"])) as f:
        roughness = np.asarray(f.convert("RGB"), dtype=np.float32)[:, :, 0] / 255.0
    h, w = roughness.shape
    if normals.shape[:2] != (h, w):
        raise ValueError("Map dimensions differ")
    h, w = h // 16 * 16, w // 16 * 16
    return unit(normals[:h, :w]), roughness[:h, :w].clip(0.12, 1.0)


def run(item, category, entry):
    n, r = maps(item, entry)
    data = {k: policy_maps(n, r, k) for k in [2, 4, 8, 16]}
    for axis in ARCS:
        results = {(s, method): [[], []] for s in LEVELS for method in STEPS}
        last = {}
        for angle in LIGHT:

            def shade(vec, rough):
                return spec(vec, rough, VIEW, float(angle), axis)

            ref = shade(n, r)
            for s in LEVELS:
                gt = reduce_box(ref, s)
                normal, rough = data[s]
                small, subrough = data[s // 2]
                pred = {
                    "mean": shade(normal, rough["mean"]),
                    "variance": shade(normal, rough["variance"]),
                    "four": reduce_box(shade(small, subrough["mean"]), 2),
                }
                for method, out in pred.items():
                    err = out - gt
                    errors = results[s, method]
                    errors[0].append(float(np.abs(err).mean(dtype=np.float64)))
                    if (s, method) in last:
                        errors[1].append(
                            float(np.abs(err - last[s, method]).mean(dtype=np.float64))
                        )
                    last[s, method] = err
        for (s, method), (radiance, temporal) in results.items():
            assert (len(radiance), len(temporal)) == (49, 48)
            yield dict(
                asset=item,
                category=category,
                block=s,
                axis=axis,
                method=method,
                value=float(np.mean(radiance)),
                difference=float(np.mean(temporal)),
                max_frame=float(np.max(radiance)),
                max_step=float(np.max(temporal)),
            )


def write(path, rows):
    with path.open("w", encoding="utf8", newline="") as f:
        writer = csv.DictWriter(f, list(rows[0]), lineterminator="\n")
        writer.writeheader()
        writer.writerows(rows)


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--resume", action="store_true")
    opts = p.parse_args()
    ids = json.loads((HERE / "cohort.json").read_bytes())
    inputs = json.loads((HERE / "inputs.json").read_bytes())
    parts = CACHE / "parts"
    parts.mkdir(parents=True, exist_ok=True)
    complete = []
    for i, (item, entry) in enumerate(inputs.items()):
        print(i + 1, item, flush=True)
        path = parts / (item + ".csv")
        if opts.resume and path.exists():
            with path.open("r", encoding="utf8", newline="") as f:
                rows = list(csv.DictReader(f))
            if len(rows) != 12:
                raise ValueError(f"Incomplete cache {item}")
        else:
            rows = list(run(item, ids[item], entry))
            write(path, rows)
        complete.extend(rows)
    write(CACHE / "measurements.csv", complete)
