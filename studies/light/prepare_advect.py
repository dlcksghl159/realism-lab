"""Float32 interface and float64 per-algorithm reference for sampled-field WebGL tests."""

import hashlib
import json

import numpy as np

from data import CACHE
from crema_reference import displacement, clock, DT
from inverse_inputs import FLOWS, setup, METHODS
from foam import Foam

FOLDER = CACHE / "advection"


def forcing(f, i):
    x, y = f.x.astype(float), f.y.astype(float)
    u, v, k, color = displacement(x, y, clock(i), f.spots)
    rate = 0.17 * DT
    size = x.shape[0] * 0.5
    return np.stack(
        (
            size * (x - u),
            size * (y - v),
            (1 - rate) * (1 - k),
            (1 - rate) * k * color + rate * f.bed.astype(float),
        ),
        axis=-1,
    ).astype("<f4")


def grid(x, y):
    """Reference bilinear coordinates in texels, integer centers."""
    n = len(x)
    s = np.floor(x)
    t = np.floor(y)
    i, j = s.astype(np.int64), t.astype(np.int64)
    a, b, c, d = i % n, (i + 1) % n, j % n, (j + 1) % n
    w = x - s
    h = y - t

    def sample(values, bounds=False):
        p, q, r, u = values[c, a], values[c, b], values[d, a], values[d, b]
        blended = p * (1 - w) * (1 - h) + q * w * (1 - h) + r * (1 - w) * h + u * w * h
        if bounds:
            return blended, np.minimum.reduce([p, q, r, u]), np.maximum.reduce([p, q, r, u])
        return blended

    return sample


def advance(fields, flow):
    n = len(flow)
    y, x = np.mgrid[:n, :n].astype(float)
    dx, dy, k, b = np.moveaxis(flow.astype(float), -1, 0)
    pull = grid(x - dx, y - dy)
    u, v = x + dx, y + dy
    flip = grid(u, v)
    for j in range(2):
        lookup = grid(u, v)
        u, v = x + lookup(dx), y + lookup(dy)
    inverse = grid(u, v)
    results = {}
    for key, s in fields.items():
        if key == "bilinear":
            value = pull(s)
        else:
            reverse = inverse if key == "inverse" else flip
            trial, lo, hi = pull(s, True)
            correction = (s - reverse(trial)) * 0.5
            value = np.clip(pull(s + correction), lo, hi)
        results[key] = value * k + b
    return results


def prepare(folder=FOLDER):
    folder.mkdir(parents=True, exist_ok=True)
    hashes = {}

    def save(name, a):
        path = folder / (name + ".f32")
        assert np.isfinite(a).all()
        blob = a.astype("<f4").tobytes()
        path.write_bytes(blob)
        hashes[path.name] = hashlib.sha256(blob).hexdigest()

    def reference(label, f, indices, steady):
        initial = f.dye.astype("<f4")
        save(label + "-start", initial)
        fields = {k: initial.astype(float) for k in METHODS}
        for step, i in enumerate(indices, 1):
            if step == 1 or not steady:
                flow = forcing(f, i)
                save(f"{label}-force-{step}", flow)
            fields = advance(fields, flow)
            if step in ((4,) if steady else (1, 8, 16, 24)):
                for name, field in fields.items():
                    save(f"{label}-{name}-{step}", field)
        print(label, len(indices), "updates", flush=True)

    for name, settings in FLOWS.items():
        f = Foam(160)
        f.spots = setup(*settings).spots
        reference(name, f, range(229, 253), False)
    for size in (512, 1024):
        reference("n" + str(size), Foam(size), [240] * 4, True)
    assert len(hashes) == 121
    content = (json.dumps(hashes, indent=2, sort_keys=True) + "\n").encode()
    (folder / "inputs.json").write_bytes(content)
    print(len(hashes), "cached arrays", hashlib.sha256(content).hexdigest())


if __name__ == "__main__":
    prepare()
