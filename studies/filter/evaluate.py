"""Fixed-parameter transfer test. No fitting occurs in this cohort."""

from __future__ import annotations

import argparse
import csv
import json
import math
from pathlib import Path

import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
DATA = ROOT / ".local" / "assets"
OUT = ROOT / ".local" / "filter"
POLICIES = ("mean", "variance", "constant")
# At oblique views use both tangent axes, including exact mirror directions.
# The first three triples match the earlier normal-incidence pilot.
ANGLES = [(0, angle, 0) for angle in (8, 30, 60)] + [
    (view, light, axis) for view in (25, 55) for light in (-55, -25, 8, 30, 60) for axis in (0, 90)
]


def unit(x):
    return x / np.maximum(1e-8, np.linalg.norm(x, axis=-1, keepdims=True))


def direction(deg, axis):
    a, b = np.deg2rad((deg, axis))
    return np.array(
        [math.sin(a) * math.cos(b), math.sin(a) * math.sin(b), math.cos(a)], dtype=np.float32
    )


def spec(n, r, view, light, axis):
    """Isotropic GGX single scattering times cosine. Unit white illumination, linear output."""
    v, l = direction(view, axis), direction(light, axis)
    h = unit(v + l)
    nl = (n @ l).clip(0.0, 1.0)
    nv = (n @ v).clip(0.0, 1.0)
    nh = (n @ h).clip(0.0, 1.0)
    a2 = r**4
    # Stable form of 1 + (a^2-1) (n.h)^2
    d = a2 / (np.pi * ((1 - nh * nh) + a2 * nh * nh) ** 2)
    vis = 0.5 / np.maximum(
        1e-8, nl * np.sqrt((1 - a2) * nv * nv + a2) + nv * np.sqrt((1 - a2) * nl * nl + a2)
    )
    f = 0.04 + 0.96 * (1 - np.clip(v @ h, 0.0, 1.0)) ** 5
    return np.where(nv > 0, d * vis * nl * f, 0.0)


def reduce_box(a, step):
    h, w = a.shape[:2]
    if h % step or w % step:
        raise ValueError("Unexpected size. Need full pixel footprints.")
    return a.reshape(h // step, step, w // step, step, *a.shape[2:]).mean(axis=(1, 3))


def load(name):
    with Image.open(DATA / name / "normal.jpg") as f:
        n = np.asarray(f.convert("RGB"), dtype=np.float32) / 127.5 - 1.0
    with Image.open(DATA / name / "rough.jpg") as f:
        r = np.asarray(f.convert("RGB"), dtype=np.float32)[:, :, 0] / 255.0
    if r.shape != n.shape[:2]:
        raise ValueError(f"Inconsistent map sizes for {name}")
    return unit(n), np.clip(r, 0.12, 1.0)


def policy_maps(n, r, b):
    avg = reduce_box(n, b)
    length = np.linalg.norm(avg, axis=-1).clip(0.0, 1.0)
    base = reduce_box(r, b)
    values = dict(
        mean=base,
        variance=np.minimum(1, base**4 + 2 * (1 - length)) ** 0.25,
        constant=np.minimum(1, base + 0.1),
    )
    return unit(avg), values


def evaluate(name, cat):
    n, r = load(name)
    # Use the largest complete top-left 16-pixel grid for BOTH footprints.
    # A nominal 1k texture can be rectangular and odd-sized.
    original_h, original_w = r.shape
    h, w = original_h // 16 * 16, original_w // 16 * 16
    n, r = n[:h, :w], r[:h, :w]
    surfaces = {s: policy_maps(n, r, s) for s in [4, 16]}
    for view, light, axis in ANGLES:
        ref = spec(n, r, view, light, axis)
        for size, (normal, values) in surfaces.items():
            target = reduce_box(ref, size)
            row = dict(
                material=name,
                category=cat,
                width=original_w,
                height=original_h,
                view=view,
                light=light,
                axis=axis,
                block=size,
                reference=float(target.mean(dtype=np.float64)),
            )
            for method, rough in values.items():
                predicted = spec(normal, rough, view, light, axis)
                row[method] = float(abs(predicted - target).mean(dtype=np.float64))
            if not all(math.isfinite(x) and x >= 0 for x in (row[k] for k in POLICIES)):
                raise ValueError("Invalid radiance")
            yield row


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument(
        "--resume", action="store_true", help="Reuse any intact CSV files in .local/filter/parts"
    )
    p.add_argument("--only", nargs="+", help="Inspect a subset, no combined snapshot")
    args = p.parse_args()
    names = json.loads((HERE / "cohort.json").read_bytes())
    parts = OUT / "parts"
    parts.mkdir(exist_ok=True, parents=True)
    rows = []
    for i, name in enumerate(args.only or names, 1):
        if name not in names:
            p.error(f"Unknown asset {name}")
        path = parts / (name + ".csv")
        if args.resume and path.exists():
            with path.open("r", encoding="utf8", newline="") as f:
                part = list(csv.DictReader(f))
            if len(part) != 2 * len(ANGLES):
                raise ValueError(f"Incomplete cached record: {path}")
        else:
            part = list(evaluate(name, names[name]))
            with path.open("w", encoding="utf8", newline="") as f:
                w = csv.DictWriter(f, list(part[0]), lineterminator="\n")
                w.writeheader()
                w.writerows(part)
        rows.extend(part)
        print(i, name, len(part), flush=True)
    if not args.only:
        with (OUT / "measurements.csv").open("w", encoding="utf8", newline="") as f:
            w = csv.DictWriter(f, list(rows[0]), lineterminator="\n")
            w.writeheader()
            w.writerows(rows)
