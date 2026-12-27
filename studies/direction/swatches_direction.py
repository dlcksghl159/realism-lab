"""Render measured, isotropic, fitted and intentionally misoriented responses."""

import argparse
import json
import math
from pathlib import Path

import drjit as dr
import mitsuba as mi
import numpy as np

from paths import HERE, ITEMS, TEST
from lobe import predict
from collect import input_file
from swatches import integrate, publish

OUT = HERE.parents[1] / "docs" / "media" / "direction"


def uniform(fit, rotation=0):
    rx, ry, angle = fit["shape"]
    a = math.radians((angle + rotation) % 180)
    params = (
        mi.Color3f(*fit["diffuse"]),
        mi.Color3f(*fit["F0"]),
        mi.Float(rx * rx),
        mi.Float(ry * ry),
        mi.Float(math.cos(a)),
        mi.Float(math.sin(a)),
    )
    dr.make_opaque(*params)
    return params


def shade(wi, wo, params):
    diffuse, f0, ax, ay, c, s = params

    def rotate(w):
        return mi.Vector3f(c * w.x + s * w.y, c * w.y - s * w.x, w.z)

    def length(w):
        return dr.sqrt(dr.square(ax * w.x) + dr.square(ay * w.y) + dr.square(w.z))

    v, l = rotate(wi), rotate(wo)
    h = dr.normalize(v + l)
    nl = dr.maximum(0.0, l.z)
    q = dr.maximum(0.0, 1.0 - dr.dot(h, v)) ** 5
    f = f0 + (1.0 - f0) * q
    den = dr.square(h.x / ax) + dr.square(h.y / ay) + dr.square(h.z)
    d = 1.0 / (math.pi * ax * ay * dr.square(den))
    vis = 0.5 / dr.maximum(1.0e-8, nl * length(v) + v.z * length(l))
    return nl * (diffuse / math.pi + d * vis * f)


def checked_params(fit, rotation=0):
    params = uniform(fit, rotation)
    a, b = zip(*TEST)
    wi = mi.Vector3f(*zip(*a))
    wo = mi.Vector3f(*zip(*b))
    actual = shade(wi, wo, params).numpy().T
    target = np.array([predict(fit, pair, rotation) for pair in TEST])
    np.testing.assert_allclose(actual, target, rtol=8.0e-5, atol=1.0e-6)
    return params


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--variant", choices=("cuda_ad_rgb", "llvm_ad_rgb"), default="cuda_ad_rgb")
    p.add_argument("--spp", type=int, default=8192)
    p.add_argument("--width", type=int, default=240)
    p.add_argument("--only", nargs="+")
    p.add_argument("--out", type=Path, default=OUT)
    args = p.parse_args()
    if args.width <= 0 or args.spp <= 0:
        p.error("Positive width and sample count required")
    mi.set_variant(args.variant)
    args.out.mkdir(exist_ok=True, parents=True)
    fits = json.loads((HERE / "snapshot" / "fits.json").read_bytes())
    for name, item in ITEMS.items():
        if item["family"] != "anisotropic" or (args.only and name not in args.only):
            continue
        src = input_file(name, item, False)
        bsdf = mi.load_dict({"type": "measured", "filename": str(src)})
        for count in ("48", "24"):
            fit = fits[name][count]
            inputs = [
                checked_params(fit["iso"]),
                checked_params(fit["free"]),
                checked_params(fit["free"], 90),
            ]
            raw = integrate(bsdf, inputs, shade, 2 * args.width, args.spp)
            publish(raw, args.out / f"{name}-{count}.webp")
            print(name, count, flush=True)
