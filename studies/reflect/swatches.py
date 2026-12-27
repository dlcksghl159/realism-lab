"""Render four orthographic spheres under one angular radiance field.

This is a separate visualization, outside the test scores. Use a Dr.Jit GPU
or LLVM backend. The experiment itself needs neither backend.
"""

import argparse
import hashlib
import json
import math
from pathlib import Path
import subprocess

import mitsuba as mi
import drjit as dr
import numpy as np

from collect import HERE, input_file

OUTPUT = HERE.parents[1] / "docs" / "media" / "probes"


def directions(start, pixels, res, spp):
    # One contiguous block of quadrature samples for each spatial sample.
    idx = dr.arange(mi.UInt32, pixels * spp)
    pixel = dr.opaque(mi.UInt32, start) + idx // spp
    i = idx % spp
    x = (mi.Float(pixel % res) + 0.5) * 2 / res - 1
    y = 1 - (mi.Float(pixel // res) + 0.5) * 2 / res
    z2 = 1 - x * x - y * y
    live = z2 > 0
    n = dr.select(live, mi.Vector3f(x, y, dr.sqrt(dr.maximum(z2, 0))), mi.Vector3f(0, 0, 1))
    v = mi.Vector3f(0, 0, 1)
    refl = 2 * n.z * n - v
    # Low-discrepancy solid-angle quadrature, dense around the mirror ray.
    # 1 - cos(theta) = 2 t^4. The radial Jacobian is 8 t^3.
    t = (mi.Float(i) + 0.5) / spp
    u = 2 * dr.square(dr.square(t))
    alpha = mi.Float(i) * (math.pi * (3.0 - math.sqrt(5.0)))
    sin, cos = dr.sincos(alpha)
    radius = dr.sqrt(u * (2 - u))
    # Construct the radial frame independently of the material tangent frame.
    s, b = mi.coordinate_system(refl)
    light = (1 - u) * refl + radius * (cos * s + sin * b)
    tangent = dr.normalize(dr.cross(mi.Vector3f(0, 1, 0), n))
    bitangent = dr.cross(n, tangent)

    def local(w):
        return mi.Vector3f(dr.dot(w, tangent), dr.dot(w, bitangent), dr.dot(w, n))

    wi, wo = local(v), local(light)
    valid = live & (wo.z > 0)
    return wi, wo, light, valid, (16 * math.pi / spp) * t * t * t


def field(w):
    """Positive studio environment shared by all material responses."""

    def source(x, y, z, sharp):
        return dr.exp(sharp * (dr.dot(w, dr.normalize(mi.Vector3f(x, y, z))) - 1))

    def panel(center, up, rx, ry):
        d = dr.normalize(mi.Vector3f(*center))
        u = dr.normalize(dr.cross(mi.Vector3f(*up), d))
        v = dr.cross(d, u)
        div = dr.maximum(dr.dot(w, d), 1e-5)
        f = dr.square(dr.dot(w, u) / (rx * div))
        g = dr.square(dr.dot(w, v) / (ry * div))
        return dr.select(dr.dot(w, d) > 0, dr.exp(-f * f * f - g * g * g), 0.0)

    fill = mi.Color3f(0.033, 0.031, 0.030) + mi.Color3f(0.125, 0.16, 0.235) * dr.maximum(0, w.y)
    main = panel((-0.71, 0.77, 0.58), (0.18, 1, 0), 0.47, 0.31)
    edge = panel((0.8, 0.15, -0.71), (0, 1, 0), 0.133, 0.88)
    bounce = source(-0.8, -0.85, -0.95, 14)
    sky = source(0.05, 1.0, -0.43, 10)
    return (
        fill
        + mi.Color3f(6.5, 5.8, 5.1) * main
        + mi.Color3f(2.65, 3.42, 4.4) * edge
        + mi.Color3f(0.94, 0.53, 0.34) * bounce
        + mi.Color3f(0.72, 0.86, 1.12) * sky
    )


def shading(wi, wo, fit):
    a2 = fit["a2"]
    h = dr.normalize(wi + wo)
    nh = dr.minimum(1.0, dr.maximum(h.z, 0.0))
    nv, nl = wi.z, dr.maximum(0.0, wo.z)
    d = a2 / (math.pi * dr.square((1 - dr.square(nh)) + a2 * dr.square(nh)))
    vis = 0.5 / dr.maximum(
        1.0e-8, nl * dr.sqrt((1 - a2) * nv * nv + a2) + nv * dr.sqrt((1 - a2) * nl * nl + a2)
    )
    F0 = fit["bias"]
    f = F0 + (1 - F0) * (dr.maximum(0.0, 1.0 - dr.dot(wi, h)) ** 5)
    return nl * (fit["tint"] / math.pi + d * vis * f)


def render(bsdf, params, res, spp):

    def uniform(fit):
        rgb = mi.Color3f(*fit["diffuse"])
        bias = mi.Color3f(*fit["F0"])
        a2 = mi.Float(fit["roughness"] ** 4)
        dr.make_opaque(rgb, bias, a2)
        return dict(tint=rgb, bias=bias, a2=a2)

    params = {name: uniform(params[name]) for name in ("front", "spread0", "wide")}
    return integrate(bsdf, tuple(params.values()), shading, res, spp)


def integrate(bsdf, fits, evaluate, res, spp):
    """Three comparison models and a common measured-material reference."""
    if len(fits) != 3:
        raise ValueError("Expected three fitted responses")
    ctx = mi.BSDFContext()
    size = res * res
    out = np.empty((4, size, 3), np.float32)
    step = max(1, (2**20) // spp)
    for start in range(0, size, step):
        count = min(step, size - start)
        wi, wo, light, valid, weight = directions(start, count, res, spp)
        si = mi.SurfaceInteraction3f()
        si.wi = wi
        actual = bsdf.eval(ctx, si, wo, valid)
        values = [actual, *(evaluate(wi, wo, fit) for fit in fits)]
        env = field(light) * weight
        linear = [dr.select(valid, response * env, 0.0) for response in values]
        totals = [dr.block_reduce(dr.ReduceOp.Add, c, spp) for c in linear]
        dr.eval(*totals)
        for i, group in enumerate(totals):
            out[i, start : start + count] = group.numpy().T
    if not np.isfinite(out).all():
        raise ValueError("Nonfinite studio render")
    return out.reshape(4, res, res, 3)


def publish(out, target):
    # A common exposure and a simple channel-wise shoulder before sRGB.
    res = out.shape[1]
    x = np.maximum(out, 0) * 1.55
    x = x / (1 + x)
    rgb = np.where(x < 0.0031308, 12.92 * x, 1.055 * x ** (1 / 2.4) - 0.055)
    row = np.arange(res) - 0.5 * (res - 1)
    dist = np.hypot(row[:, None], row[None, :])
    inside = dist < res / 2
    rgb = np.where(
        inside[None, :, :, None], rgb, np.array([26, 28, 26])[None, None, None, :] / 255.0
    )
    array = np.clip(np.rint(255 * rgb), 0, 255).astype(np.uint8)
    line = np.concatenate(tuple(array), axis=1)
    # Encode a 2x supersampled strip. No per-swatch gain, grade or retouching.
    width = res // 2
    subprocess.run(
        [
            "ffmpeg",
            "-v",
            "error",
            "-f",
            "rawvideo",
            "-pix_fmt",
            "rgb24",
            "-s",
            f"{4 * res}x{res}",
            "-i",
            "pipe:0",
            "-frames:v",
            "1",
            "-vf",
            f"scale={4 * width}:{width}:flags=lanczos",
            "-c:v",
            "libwebp",
            "-quality",
            "94",
            "-y",
            str(target),
        ],
        input=line.tobytes(),
        check=True,
    )


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--variant", choices=("cuda_ad_rgb", "llvm_ad_rgb"), default="cuda_ad_rgb")
    p.add_argument("--spp", type=int, default=4096)
    p.add_argument("--width", type=int, default=240)
    p.add_argument("--only", nargs="+")
    p.add_argument("--out", type=Path, default=OUTPUT)
    p.add_argument("--resume", action="store_true")
    args = p.parse_args()
    if args.width <= 0 or args.spp <= 0:
        p.error("Positive width and sample count required")
    mi.set_variant(args.variant)
    args.out.mkdir(parents=True, exist_ok=True)
    inputs = json.loads((HERE / "inputs.json").read_bytes())
    params = json.loads((HERE / "snapshot" / "offaxis_fits.json").read_bytes())
    for name in args.only or inputs:
        path = args.out / (name + ".webp")
        if args.resume and path.exists():
            continue
        src = input_file(name, inputs[name], False)
        bsdf = mi.load_dict({"type": "measured", "filename": str(src)})
        raw = render(bsdf, params[name], args.width * 2, args.spp)
        publish(raw, path)
        print(
            name,
            path.stat().st_size,
            hashlib.sha256(path.read_bytes()).hexdigest()[:12],
            flush=True,
        )
