"""Generate characteristic targets and matched field samples for the actual film velocity."""

import argparse
import hashlib
import json
from math import cos, sin
from pathlib import Path
import sys
import zipfile
import numpy as np

from data import CACHE, SNAPSHOT

sys.path.insert(0, str(Path(__file__).parent / "bar"))
from foam import Foam, FPS, field
from flow import FALL, RADIUS, rise, stream

ROOT = CACHE / "crema"
TIMES = (0, 90, 180, 240, 270, 300, 420, 539)
LEVELS = (128, 256, 512)
NAMES = ("bilinear", "limited", "bfecc")
DT = 1.0 / FPS


def clock(i):
    return -8.0 + (i - 0.5) / FPS


def sample(a, x, y):
    n = len(a)
    x = (x + 1.0) * n * 0.5 - 0.5
    y = (y + 1.0) * n * 0.5 - 0.5
    i, j = np.floor(x).astype(int), np.floor(y).astype(int)
    s, t = x - i, y - j
    p, q = i % n, (i + 1) % n
    a0, a1 = j % n, (j + 1) % n
    return (1 - t) * ((1 - s) * a[a0, p] + s * a[a0, q]) + t * ((1 - s) * a[a1, p] + s * a[a1, q])


def displacement(x, y, t, spots):
    a, b, z = stream(FALL - rise(t), t)
    u, v = x - a / RADIUS, y - b / RADIUS
    rr = u * u + v * v
    # Separate implementation of the prescribed velocity and source terms.
    q = (0.042 + 0.007 * cos(8.61 * t)) / (rr + 0.013)
    dx = q * u - 0.169 * v + 0.021 * np.sin(8 * u - 3.27 * t) * np.cos(15.2 * v + 4.73 * t)
    dy = q * v + 0.169 * u + 0.032 * np.cos(12.2 * v + 6.21 * t) * np.sin(13 * u - 3.44 * t)
    for px, py, r, omega, speed in spots:
        c, s = cos(speed * t), sin(speed * t)
        rx, ry = u - px * c + py * s, v - px * s - py * c
        force = omega * np.exp(-(rx * rx + ry * ry) / (r * r))
        dx -= ry * force
        dy += rx * force
    length = DT * np.clip(12.4 * (0.977 - np.sqrt(x * x + y * y)), 0.0, 1.0)
    color = (
        0.241
        + 0.14 * sin(6.2 * t + 1.61)
        + 0.096 * np.sin(38 * v + 9 * u + 5.56 * t)
        + 0.081 * np.sin(42 * u + 4.1 * t)
    )
    k = np.exp(-rr / 0.0138) * min(1.0, 32.0 * DT)
    return x - length * dx, y - length * dy, k, color


def trace(start, i, x, y):
    """Evaluate F[i] at queries by accumulating the original source terms in reverse."""
    x = x.astype(float)
    y = y.astype(float)
    residual = np.ones_like(x)
    concentration = np.zeros_like(x)
    total = np.zeros_like(x)
    r = 0.17 * DT
    for j in range(i, -61, -1):
        u, v, k, col = displacement(x, y, clock(j), start.spots)
        concentration += residual * (r * sample(start.bed, x, y) + (1.0 - r) * k * col)
        total += residual * (r + (1.0 - r) * k)
        residual *= (1.0 - r) * (1.0 - k)
        x, y = (u + 1.0) % 2.0 - 1.0, (v + 1.0) % 2.0 - 1.0
    error = np.max(np.abs(total + residual - 1.0))
    assert error < 2.0e-12, error
    return concentration + residual * sample(start.dye, x, y), float(error)


def save(data, name):
    np.save(ROOT / (name + ".npy"), data, allow_pickle=False)


def display(dye, f):
    v = (dye + 0.035 + f.grain) * (0.327 + 0.673 * f.film)
    return np.rint(np.clip(v, 0, 1) * 65535).astype("<u2")


def selected(f):
    n = len(f.x)
    coords = np.floor((np.arange(128) + 0.5) * n / 128.0).astype(int)
    x, y = np.meshgrid(coords, coords)
    rad = f.x[y, x].astype(float) ** 2 + f.y[y, x].astype(float) ** 2
    return y[rad <= 0.95**2], x[rad <= 0.95**2]


def put(archive, name, data):
    info = zipfile.ZipInfo(name, (2026, 1, 1, 0, 0, 0))
    info.compress_type = zipfile.ZIP_DEFLATED
    info.create_system = 3
    info.external_attr = 0o100644 << 16
    archive.writestr(info, data.tobytes())


def render(n, archive, verify_bake=True):
    initial = Foam(n)
    solvers = {m: Foam(n) for m in NAMES}
    y, x = selected(initial)
    a, b = initial.x[y, x], initial.y[y, x]
    target, max_weight = trace(initial, -60, a, b)
    first_step = None
    verified = 0
    summary = {}
    for i in range(-60, TIMES[-1] + 1):
        for name, obj in solvers.items():
            obj.step(clock(i), DT, name)
        if i == -60:
            first_step = float(np.max(np.abs(solvers["bilinear"].dye[y, x] - target)))
            assert first_step < 3e-5, first_step
        if n == 512 and i >= 0 and verify_bake:
            actual = np.rint(solvers["bfecc"].display() * 65535).astype("<u2")
            assert np.array_equal(actual, np.load(field(i), allow_pickle=False)), i
            verified += 1
        if i not in TIMES:
            continue
        gold, error = trace(initial, i, a, b)
        max_weight = max(error, max_weight)
        columns = [gold] + [solvers[m].dye[y, x].astype(float) for m in NAMES]
        rows = np.stack(columns, axis=-1).astype("<f8")
        put(archive, f"{n}/{i}.f64", rows)
        if n == 512 and i == 240:
            exact = np.empty(initial.dye.shape, dtype=float)
            for row in range(0, n, 32):
                sl = slice(row, row + 32)
                exact[sl], error = trace(initial, i, initial.x[sl], initial.y[sl])
                max_weight = max(error, max_weight)
            assert np.array_equal(exact[y, x], gold)
            classes = [exact] + [solvers[m].dye.astype(float) for m in NAMES]
            full = np.stack(classes, axis=-1).astype("<f8")
            put(archive, "512/all.f64", full)
            for m, values in zip(("trace", *NAMES), classes):
                actual = (
                    display(values, initial)
                    if m == "trace"
                    else np.rint(solvers[m].display() * 65535).astype("<u2")
                )
                save(actual, m)
                summary[m] = hashlib.sha256(actual.tobytes()).hexdigest()
        print("CREMA", n, i, len(gold), flush=True)
    return dict(
        queries=len(y), first_step=first_step, weights=max_weight, bake=verified, fields=summary
    )


def run(verify_bake=True):
    ROOT.mkdir(exist_ok=True, parents=True)
    path = SNAPSHOT / "crema.zip"
    with zipfile.ZipFile(path, "w") as archive:
        result = {str(n): render(n, archive, verify_bake) for n in LEVELS}
    result["archive"] = hashlib.sha256(path.read_bytes()).hexdigest()
    (SNAPSHOT / "crema-check.json").write_bytes(
        (json.dumps(result, indent=2, allow_nan=False) + "\n").encode()
    )
    print(result)


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument(
        "--skip-bake",
        action="store_true",
        help="Exploration only. Skips the 540-frame equality check.",
    )
    run(not p.parse_args().skip_bake)
