"""Search nested roughness and orientation grids, never inspecting held-out scores."""

import json
import math

import numpy as np

from paths import CACHE, TRAIN, rows, NAMES
from lobe import CHOICES, FREE, basis
from model import channel


def matrix(rays):
    # Columns are observations. Rows are response shapes.
    rx, ry, a = np.asarray(FREE, dtype=np.float64).T[:, :, None]
    ax, ay = rx**2, ry**2
    s, c = np.sin(np.radians(a)), np.cos(np.radians(a))

    def local(v):
        x, y, z = v.T
        return c * x + s * y, c * y - s * x, z

    v, l = np.asarray(rays, dtype=np.float64).transpose(1, 0, 2)
    h = (v + l) / np.linalg.norm(v + l, axis=1, keepdims=True)
    q = np.maximum(0, 1 - (h * v).sum(axis=1)) ** 5
    vx, vy, vz = local(v)
    lx, ly, lz = local(l)
    hx, hy, hz = local(h)
    D = 1.0 / (np.pi * ax * ay * ((hx / ax) ** 2 + (hy / ay) ** 2 + hz * hz) ** 2)
    vis = 0.5 / (
        lz * np.sqrt((ax * vx) ** 2 + (ay * vy) ** 2 + vz * vz)
        + vz * np.sqrt((ax * lx) ** 2 + (ay * ly) ** 2 + lz * lz)
    )
    x = lz[None, :] / np.pi
    y = D * vis * lz * (1.0 - q)
    k = D * vis * lz * q
    return x, y, k


def solve(fields, values):
    x, y, k = fields
    w = 1.0 / (0.1 + np.abs(values)) ** 2
    t = values * w
    # Weighted Gram entries for each channel and response shape.
    xx = (x * x) @ w
    xy = (x * y) @ w
    yy = (y * y) @ w
    xt = x @ t - (x * k) @ w
    yt = y @ t - (y * k) @ w
    const = np.sum(values * t, axis=0) - 2 * (k @ t) + (k * k) @ w
    det = xx * yy - xy * xy
    active = det > 1.0e-14 * xx * yy
    safe = np.where(active, det, 1.0)
    d = (xt * yy - yt * xy) / safe
    f = (yt * xx - xt * xy) / safe
    interior = active & (d >= 0) & (f >= 0) & (d + f <= 1.0)

    def value(d, f):
        return const + d * (d * xx + 2 * (f * xy - xt)) + f * (f * yy - 2 * yt)

    best = np.where(interior, value(d, f), np.inf)
    a = (xt / xx).clip(0, 1)
    b = (yt / yy).clip(0, 1)
    edge = ((xt - yt - xy + yy) / (xx - 2 * xy + yy)).clip(0, 1)
    for trial in (value(a, 0), value(0, b), value(edge, 1.0 - edge)):
        best = np.minimum(best, trial)
    return best.sum(axis=1)


def recompute(shape, pts, values):
    cols = [basis(pair, shape) for pair in pts]
    loss, d, f = zip(
        *(
            channel(cols, [(v, 1.0 / (0.1 + abs(v))) for v in channel_values])
            for channel_values in zip(*values)
        )
    )
    return dict(
        shape=list(shape),
        diffuse=list(d),
        F0=list(f),
        train=math.sqrt(math.fsum(loss) / (len(pts) * 3)),
    )


def search(samples):
    out = {name: {} for name in samples}
    for count in (24, 48):
        rays = TRAIN[:count]
        shape_matrix = matrix(rays)
        for name, data in samples.items():
            values = np.asarray(data[:count], dtype=np.float64)
            cost = solve(shape_matrix, values)
            if not np.isfinite(cost).all():
                raise ValueError("Nonfinite training objective")
            entry = out[name][str(count)] = {}
            for model in NAMES:
                size = len(CHOICES[model])
                # Re-evaluate close contenders directly to avoid Gram matrix cancellation.
                threshold = cost[:size].min()
                close = np.flatnonzero(cost[:size] <= threshold + 1e-8 * max(1.0, threshold))
                options = (recompute(FREE[i], rays, values.tolist()) for i in close)
                winner = min(options, key=lambda r: r["train"])
                if abs(winner["train"] ** 2 * 3 * count - threshold) > 1e-6 * max(1.0, threshold):
                    raise ValueError("Scalar and vectorized losses differ")
                entry[model] = winner
            print(name, count, entry["free"]["shape"], flush=True)
    return out


if __name__ == "__main__":
    result = search(rows(CACHE / "samples.csv"))
    (CACHE / "fits.json").write_text(json.dumps(result, indent=2) + "\n", encoding="utf8")
