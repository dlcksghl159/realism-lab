"""Vertical clearance on the counter. Keep edge crossings that vertex sampling misses."""

import json, math
import numpy as np
from geometry import streams, CACHE, Mesh

PAIRS = {
    "pastry": (("croissant",), ("Side plate",)),
    "plate": (("Side plate",), ("Kitchen linen.001",)),
    "saucer": (("Saucer",), ("Counter",)),
    "latte": (("Cup.004", "Foot ring.004"), ("Saucer",)),
    "shot": (
        ("Cup.003", "Foot ring.003"),
        tuple(["Tray rod"] + [f"Tray rod.{n:03d}" for n in range(1, 24)]),
    ),
}


def cross(a, b):
    return a[..., 0] * b[..., 1] - a[..., 1] * b[..., 0]


def grids(points, step):
    parts = {}
    lo = np.floor(np.min(points[:, :, :2], 1) / step).astype(int)
    hi = np.floor(np.max(points[:, :, :2], 1) / step).astype(int)
    for k, ((a, b), (c, d)) in enumerate(zip(lo, hi)):
        for x in range(a, c + 1):
            for y in range(b, d + 1):
                parts.setdefault((x, y), []).append(k)
    return parts


def overlaps(upper, lower, step):
    a = grids(upper, step)
    b = grids(lower, step)
    seen = set()
    for key in a.keys() & b.keys():
        for i in a[key]:
            for j in b[key]:
                seen.add((i, j))
        if len(seen) > 160000:
            ij = np.array(sorted(seen))
            seen.clear()
            yield upper[ij[:, 0]], lower[ij[:, 1]]
    if seen:
        ij = np.array(sorted(seen))
        yield upper[ij[:, 0]], lower[ij[:, 1]]


def sample(u, v, w):
    # Both height functions are affine on a nonvertical pair. At the projected
    # intersection's corners, a vertex lies inside or two open edges cross.
    for f, t, sign in ((u, v, 1), (v, u, -1)):
        base = t[:, 0]
        e = t[:, 1] - base
        h = t[:, 2] - base
        d = cross(e, h)
        denom = np.where(abs(d) > 1.0e-12, d, 1.0)
        for j in range(3):
            a = f[:, j] - base
            b = cross(a, h) / denom
            c = cross(e, a) / denom
            mask = (
                (b >= -1.0e-10)
                & (c >= -1.0e-10)
                & (b + c <= 1.0 + 1.0e-10)
                & (abs(d) > 1.0e-12)
            )
            gap = sign * (a[:, 2] - b * e[:, 2] - c * h[:, 2])
            if np.any(mask):
                k = np.argmin(np.where(mask, gap, math.inf))
                w[0] = min(w[0], (float(gap[k]), *map(float, f[k, j, :2])))
    for j in range(3):
        first = u[:, j]
        da = u[:, (j + 1) % 3] - first
        for k in range(3):
            second = v[:, k]
            db = v[:, (k + 1) % 3] - second
            span = second - first
            d = cross(da, db)
            det = np.where(abs(d) > 1.0e-12, d, 1.0)
            a, b = cross(span, db) / det, cross(span, da) / det
            valid = (a >= 0) & (a <= 1) & (b >= 0) & (b <= 1) & (abs(d) > 1.0e-12)
            gap = a * da[:, 2] - span[:, 2] - b * db[:, 2]
            if np.any(valid):
                x = np.argmin(np.where(valid, gap, math.inf))
                w[1] = min(
                    w[1], (float(gap[x]), *map(float, first[x, :2] + a[x] * da[x, :2]))
                )


def distance(u, v, step=5):
    # Use mm. The vertical coordinate is last in this routine.
    u = u[:, :, [0, 2, 1]].astype(float) * 1000
    v = v[:, :, [0, 2, 1]].astype(float) * 1000
    w = [(math.inf, 0.0, 0.0), (math.inf, 0.0, 0.0)]
    ceiling = np.max(v[:, :, 2]) + 1.0
    floor = np.min(u[:, :, 2]) - 1.0
    if floor > ceiling:
        raise ValueError("expected a near contact")
    v = v[np.max(v[:, :, 2], 1) >= floor]
    u = u[np.min(u[:, :, 2], 1) <= ceiling]
    for a, b in overlaps(u, v, step):
        sample(a, b, w)
    best = min(w)
    if not math.isfinite(best[0]) or best[0] > 1.0:
        raise ValueError("no near overlap")
    return dict(
        gap=best[0],
        position_xz=best[1:],
        vertices=w[0][0],
        feature="vertex" if best == w[0] else "edge",
    )


def verify_contact(upper, lower, point):
    # Independent ray queries from opposite sides, sampled near the predicted
    # extremum. A local witness can confirm a contact but cannot prove globality.
    a = np.linspace(-0.005, 0.005, 11)
    x, z = np.meshgrid(a, a)
    lines = (
        np.column_stack((point[0] + x.ravel(), np.zeros(x.size), point[1] + z.ravel()))
        * 0.001
    )
    heights = []
    for direction, t in ((1.0, upper), (-1.0, lower)):
        vertices = t.reshape(-1, 3)
        faces = np.arange(len(vertices), dtype="i").reshape(-1, 3)
        shape = Mesh(vertices, faces, np.zeros(len(faces), dtype="i"), [])
        origin = lines.copy()
        origin[:, 1] = (
            vertices[:, 1].min() - 0.002
            if direction > 0
            else vertices[:, 1].max() + 0.002
        )
        hits = shape.collider().cast(
            origin, np.broadcast_to((0.0, direction, 0.0), origin.shape)
        )
        heights.append(
            origin[:, 1]
            + np.where(hits["primID"] < 0, np.nan, hits["tfar"] * direction)
        )
    return float(np.nanmin(heights[0] - heights[1]) * 1000.0)


def study(policy):
    needed = {k for pair in PAIRS.values() for keys in pair for k in keys}
    pieces = {k: [] for k in needed}
    for r, v, t in streams(policy):
        if r["object"] in pieces:
            pieces[r["object"]].append(v[t, :3])

    def get(keys):
        return np.vstack([np.vstack(pieces[k]) for k in keys])

    result = {}
    for name, (a, b) in PAIRS.items():
        upper, lower = get(a), get(b)
        row = distance(upper, lower)
        row["witness"] = verify_contact(upper, lower, row["position_xz"])
        if abs(row["witness"] - row["gap"]) > 0.0005:
            raise ValueError((name, row))
        result[name] = row
    return result


if __name__ == "__main__":
    out = {}
    for method in ("source", "uniform", "count"):
        out[method] = study(method)
        for k, r in out[method].items():
            print(
                method,
                k,
                *[round(r[f], 6) for f in ("vertices", "gap")],
                r["feature"],
                flush=True,
            )
    (CACHE / "seating.json").write_bytes(
        (json.dumps(out, indent=2, allow_nan=False) + "\n").encode()
    )
