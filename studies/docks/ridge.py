"""Compare terrain placement at one triangle budget against dense panoramas."""

import argparse
from hashlib import sha256
import json
from math import ceil, pi
from pathlib import Path

from numba import njit
import numpy as np
from scipy.ndimage import map_coordinates

from kit import CACHE

HERE = Path(__file__).resolve().parent
CAMERAS = np.array(
    [
        (0, 3, 0),
        (-12, 5, -24),
        (-12, 5, 24),
        (12, 5, -24),
        (12, 5, 24),
        (14, 13, -18),
        (-16, 2, 9),
    ],
    float,
)
MODES = ["uniform", "log", "crest"]
BINS = 4096
PHASE = 0.371
NEAR, FAR = 280, 7500
SHRINK = 0.36
ANGLE_SCALE = 1080 * 3 / pi
SURVEY = "fd836492748c0e8fb09fd8350f441bdd11cb36c3cbce3db94045d06656c272e2"


def terrain():
    h = np.load(CACHE / "survey.npy")
    assert sha256(h.tobytes()).hexdigest() == SURVEY
    return h


def elevation(field, d, theta):
    rows = 1575 - np.cos(theta) * d / 10.30
    cols = 1881 + np.sin(theta) * d / 6.81
    assert rows.min() > 0 and cols.min() > 0 and rows.max() < 3071 and cols.max() < 3071
    y = map_coordinates(field, [rows, cols], order=1, output=np.float64)
    return 0.45 * (y - 367.059) - 1.10


def rings(field, mode, columns=512, steps=64):
    radii = (np.linspace if mode == "uniform" else np.geomspace)(NEAR, FAR, steps + 1)
    theta = np.arange(columns) * 2 * pi / columns
    distance = np.broadcast_to(radii[:, None], (steps + 1, columns)).copy()
    y = elevation(field, distance, theta)
    if mode == "crest":
        for q in (-4, -3, -2, -1, 1, 2, 3, 4):
            candidate = radii[1:-1, None] * (FAR / NEAR) ** (0.45 * q / (steps * 4))
            alt = elevation(field, candidate, theta)
            take = (alt - 3) / candidate > (y[1:-1] - 3) / distance[1:-1]
            y[1:-1] = np.where(take, alt, y[1:-1])
            distance[1:-1] = np.where(take, candidate, distance[1:-1])
    return distance * SHRINK, y, theta


def xyz(surface):
    d, y, t = surface
    return np.stack([d * np.sin(t), y, -d * np.cos(t)], axis=2)


@njit
def line(grid, az, first, second, sn, cs, high):
    start = az[first]
    end = az[second]
    n = len(high)
    if end - start > n * 0.5:
        start += n
    if start - end > n * 0.5:
        end += n
    v0 = ceil(min(start, end))
    v1 = ceil(max(start, end))
    for i in range(v0, v1):
        j = i % n
        x, y, z = grid[first]
        dx, dy, dz = grid[second]
        p = x * cs[j] + z * sn[j]
        q = dx * cs[j] + dz * sn[j]
        if p == q:
            continue
        f = p / (p - q)
        depth = (x + f * (dx - x)) * sn[j] - (z + f * (dz - z)) * cs[j]
        if depth > 0:
            high[j] = max(high[j], (y + f * (dy - y)) / depth)


@njit
def project(grid, az, sn, cs):
    rows, cols = az.shape
    high = np.full(len(sn), -np.inf)
    for r in range(rows):
        for c in range(cols):
            b = (c + 1) % cols
            line(grid, az, (r, c), (r, b), sn, cs, high)
            if r + 1 < rows:
                line(grid, az, (r, c), (r + 1, c), sn, cs, high)
                line(grid, az, (r, b), (r + 1, c), sn, cs, high)
    return high


def skyline(mesh, views=CAMERAS):
    angles = 2 * pi * (np.arange(BINS) + PHASE) / BINS
    result = []
    for eye in views:
        grid = mesh - eye
        az = np.arctan2(grid[:, :, 0], -grid[:, :, 2]) * (BINS / (2 * pi)) - PHASE
        slope = project(grid, az, np.sin(angles), np.cos(angles))
        assert np.isfinite(slope).all()
        result.append(np.arctan(slope) * ANGLE_SCALE)
    return np.array(result)


def slopes(field, surface, columns=1024, count=192):
    """Interpolate on the exact two triangles in each cell in ray coordinates."""
    d, y, t = surface
    n = len(t)
    da = 2 * pi / n
    theta = (np.arange(columns) + 0.371) * (2 * pi / columns)
    j = (theta / da).astype(int)
    k = (j + 1) % n
    a = np.sin((j + 1) * da - theta) / np.sin(da)
    b = np.sin(theta - j * da) / np.sin(da)
    r = SHRINK * NEAR * (FAR / NEAR) ** ((np.arange(count) + 0.5) / count)
    crossing = 1 / (a / d[:, j] + b / d[:, k])
    i = np.column_stack([np.searchsorted(column, r) - 1 for column in crossing.T])
    assert i.min() >= 0 and i.max() < len(d) - 1
    left = r[:, None] * a
    right = r[:, None] * b
    # First triangle includes the inward left vertex.
    w01 = right / d[i, k]
    w10 = (left - (1 - w01) * d[i, j]) / (d[i + 1, j] - d[i, j])
    w00 = 1 - w01 - w10
    h0 = w00 * y[i, j] + w01 * y[i, k] + w10 * y[i + 1, j]
    v10 = left / d[i + 1, j]
    v11 = (right - (1 - v10) * d[i, k]) / (d[i + 1, k] - d[i, k])
    v01 = 1 - v10 - v11
    h1 = v10 * y[i + 1, j] + v11 * y[i + 1, k] + v01 * y[i, k]
    assert np.all(
        np.where(w00 >= 0, np.minimum(w01, w10), np.minimum(v01, v10)) >= -1.0e-9
    )
    truth = elevation(field, r[:, None] / SHRINK, theta)
    return np.where(w00 >= 0, h0, h1) - truth


def capture(path, check_ref):
    field = terrain()
    result = {"views": CAMERAS}
    for m in MODES:
        s = rings(field, m)
        result[m] = skyline(xyz(s))
        result[m + "_face"] = slopes(field, s)
        print(m, "complete", flush=True)
    result["reference"] = skyline(xyz(rings(field, "log", 4096, 512)))
    if check_ref:
        result["finer"] = skyline(xyz(rings(field, "log", 8192, 1024)), CAMERAS[:1])
    np.savez_compressed(path, **result)


def metrics(error):
    a = np.abs(error).ravel()
    return [
        float(x)
        for x in (
            np.median(a),
            np.quantile(a, 0.95, method="inverted_cdf"),
            a.max(),
            error.mean(),
        )
    ]


def summary(r):
    ref = r["reference"]
    out = {}
    for method in MODES:
        x = r[method] - ref
        diff = np.abs(x[1:]) - np.abs(r["log"][1:] - ref[1:])
        out[method] = dict(
            centre=metrics(x[0]),
            held=metrics(x[1:]),
            view_p95=[metrics(q)[1] for q in x[1:]],
            surface=metrics(r[method + "_face"]),
            wins=int((diff < 0).sum()),
            ties=int((diff == 0).sum()),
            losses=int((diff > 0).sum()),
        )
    if "finer" in r:
        out["reference_change"] = metrics(r["finer"] - ref[:1])
    return out


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--replay", action="store_true")
    parser.add_argument("--skip-finer", action="store_true")
    p = parser.parse_args()
    target = CACHE / "ridge.npz"
    if not p.replay:
        capture(target, not p.skip_finer)
    result = summary(np.load(target))
    (CACHE / "ridge.json").write_bytes((json.dumps(result, indent=2) + "\n").encode())
    for which, table in result.items():
        print(which)
        if isinstance(table, dict):
            for name, seq in table.items():
                print(" ", name, np.round(seq, 4))
        else:
            print(table)
