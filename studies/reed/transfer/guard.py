"""Limit lift between animation keys under the study's linear morph model."""

from argparse import ArgumentParser
from pathlib import Path

import numpy as np

from audit import area, dot, mag
from carry import dump
from coverts import scatter
from fitting import Cache
from read_glb import GLB
from surface_points import direction


class Subdivide(ValueError):
    """Uncertain direction over this interval."""


def bounds(binding, tri, xyz, raw, end_xyz, end_raw, margin=0.24):
    # Anchor positions are linear in local space, before rigid motion.
    # Unit directions live on the minor arc between adjacent endpoints.
    middle = 0.5 * (raw + end_raw)
    n, length = direction(middle)
    n0, _ = direction(raw)
    n1, _ = direction(end_raw)
    if np.min(length) < 1e-7 or dot(n0, n1).min() <= 0:
        raise Subdivide("Subdivide large turns first and check vanishing directions")
    chord = np.maximum(mag(n - n0), mag(n - n1))
    proto = binding.interpolate(n)
    unit, norm = direction(proto)
    radius = binding.interpolate(chord[:, :, None])[:, :, 0]
    if np.any(radius >= norm):
        raise Subdivide("Subdivide uncertain direction intervals")
    # The angular radius of a ball, then convert to Euclidean chord length.
    s = radius / norm
    max_turn = s * np.sqrt(2 / (1 + np.sqrt(np.maximum(0, 1 - s * s))))
    height = binding.height
    lift = unit * height[:, None]
    uncertainty = max_turn * np.abs(height)
    center = binding.interpolate(0.5 * (xyz + end_xyz))
    half = binding.interpolate(0.5 * (end_xyz - xyz))

    def sides(p):
        a, b, c = (p[:, idx] for idx in tri.T)
        return b - a, c - a

    u, v = sides(center)
    du, dv = sides(half)
    a, b = sides(lift)
    a0, a1, a2 = (uncertainty[:, idx] for idx in tri.T)
    ea, eb = a0 + a1, a0 + a2

    # Area vector F at t in [-1,1] is F0 + t*F1 + t*t*F2.
    # Project onto F0 at the midpoint to lower bound its magnitude.
    axis, base = direction(np.cross(u, v))
    drift = np.cross(du, v) + np.cross(u, dv)
    bend = np.cross(du, dv)
    lower = base - np.abs(dot(axis, drift)) + np.minimum(0, dot(axis, bend))
    # Perturbing the two sides by h*a and h*b changes F by h*C+h^2*D.
    # Bound both norms, including direction variation within the interval.
    da, db = mag(du), mag(dv)
    na, nb = mag(a), mag(b)
    linear = (
        mag(np.cross(a, v) + np.cross(u, b))
        + na * db
        + nb * da
        + ea * (mag(v) + db)
        + eb * (mag(u) + da)
    )
    quad = mag(np.cross(a, b)) + na * eb + nb * ea + ea * eb
    room = (1 - margin) * np.maximum(0, lower)
    denom = linear + np.sqrt(linear**2 + 4 * quad * room)
    scale = np.where(denom > 0, 2 * room / np.maximum(1e-30, denom), 1)
    return np.clip(scale, 0, 1), lower


def interval_cap(binding, tri, xyz, raw, end_xyz, end_raw, depth=0):
    # Subdivide only the few intervals where the reference faces may turn
    # away from their own midpoint. Report unresolved ones explicitly.
    try:
        caps, lower = bounds(binding, tri, xyz, raw, end_xyz, end_raw)
        split = (lower <= 0).any(axis=1)
    except Subdivide:
        caps = np.empty((len(xyz), len(tri)))
        split = np.ones(len(xyz), dtype=bool)
    if split.any():
        if depth >= 8:
            raise ValueError("Collapsed or unresolved support")
        a = xyz[split]
        b = end_xyz[split]
        c = raw[split]
        d = end_raw[split]
        m = 0.5 * (a + b)
        n = 0.5 * (c + d)
        first = interval_cap(binding, tri, a, c, m, n, depth + 1)
        second = interval_cap(binding, tri, m, n, b, d, depth + 1)
        caps[split] = np.minimum(first, second)
    return caps


def fit(reader, name, side, folder, validation):
    bind, tri, _, _ = scatter(side)
    geo = reader.geometry(name)
    text = "left" if side == 1 else "right"

    def morph(w, key):
        b = geo[key][:225]
        d = geo["d" + key][:, :225]
        return b + (w @ d.reshape(len(d), -1)).reshape(len(w), -1, 3)

    ticks, scores, _ = reader.tracks[reader.byname[name], "weights"]
    scale = np.ones(len(tri) // 30)
    for k in range(0, len(scores) - 1, 12):
        w = scores[k : k + 13]
        xyz = morph(w, "POSITION") * 1000
        raw = morph(w, "NORMAL")
        limits = interval_cap(bind, tri, xyz[:-1], raw[:-1], xyz[1:], raw[1:])
        small = limits.min(0).reshape(-1, 30).min(1)
        scale = np.minimum(scale, small)
        if k % 600 == 0:
            print(text, k, scale.min(), scale.mean(), flush=True)
    scale = np.where(scale < 1, 0.997 * scale, 1)
    np.save(folder / (text + "-guard.npy"), scale)
    print(
        text, np.round(np.percentile(scale, [0, 5, 25, 50, 75, 95, 100]), 5), flush=True
    )
    result = []
    factor = np.repeat(scale, 24)
    for clock, t in validation.items():
        row = dict(
            wing=name,
            clock=clock,
            intervals=len(ticks) - 1,
            poses=len(t),
            cards=len(scale),
            lowered=int((scale < 1).sum()),
            minScale=scale.min(),
            meanScale=scale.mean(),
            maxLift=float((factor * bind.height).max()),
            flipped=0,
            below=0,
            least=1.0,
        )
        observed = reader.pose(t).weights[name]
        for k in range(0, len(observed), 24):
            w = observed[k : k + 24]
            xyz = morph(w, "POSITION") * 1000
            raw = morph(w, "NORMAL")
            p = bind.interpolate(xyz)
            q = bind.sample(xyz, raw)[0]
            a = area(p, tri)
            b = area(p + factor[:, None] * (q - p), tri)
            ratio = dot(a, b) / dot(a, a)
            row["flipped"] += int((ratio < 0).sum())
            row["below"] += int((ratio < 0.2).sum())
            row["least"] = min(row["least"], ratio.min())
        result.append(row)
        print(row, flush=True)
    return result


if __name__ == "__main__":
    p = ArgumentParser(description=__doc__)
    p.add_argument("folder", type=Path)
    p.add_argument("out", type=Path)
    cli = p.parse_args()
    cli.out.mkdir(exist_ok=True, parents=True)
    reader = GLB(cli.folder / "solo.glb")
    audit = Cache(cli.folder / "audit").times("wings")
    validation = {"audit": audit, "fresh": 7.4 + (np.arange(2067) + 0.719) / 795}
    results = []
    for key, side in [("Left wing", 1), ("Right wing", -1)]:
        results.extend(fit(reader, key, side, cli.folder, validation))
        dump(results, cli.out / "guard.csv")
