"""Prepare the fighter surfaces and the outdoor reflection probe."""

import sys
import cv2
import numpy as np
from loom import HERE, WORK

sys.path.insert(0, str(HERE.parent / "moon"))
import surfaces as maps  # noqa: E402

DEPOT = WORK / "site/gear"
maps.BAKE = DEPOT
cv2.setNumThreads(1)


def fiber(name, key, strength):
    n = maps.read("filter", name, "normal.jpg")[:, :, :2].astype(float)
    r = maps.read("filter", name, "rough.jpg")[:, :, 0].astype(float)
    n = (n - n.mean((0, 1))) * strength
    r = (r - r.mean()) / max(r.std(), 1)
    n = np.clip(0.5 + n / 255, 0, 1)
    data = np.dstack([n, 0.48 + r * 0.151])
    maps.save(key, cv2.resize(data, (768, 768), interpolation=cv2.INTER_AREA), quality=93)


def toolmarks():
    g = np.random.default_rng(128)

    def field(n):
        band = g.normal(size=(n, n)).astype(np.float32)
        t = (np.arange(1024, dtype="f") + 0.5) * n / 1024
        return cv2.remap(band, *np.meshgrid(t, t), cv2.INTER_CUBIC, borderMode=cv2.BORDER_WRAP)

    f = (
        field(8) * 0.58
        + field(17) * 0.24
        + field(43) * 0.28
        + field(118) * 0.32
        + field(519) * 0.225
    )
    pits = (field(467) > 0.97) * np.maximum(f, 0.0)
    hair = np.zeros((1024, 1024), "f")
    for _ in range(1200):
        x, y = g.integers(1024, size=2)
        t = g.normal() * 0.68 + (np.pi * 0.5 if g.random() < 0.25 else 0)
        length = g.exponential(16) + 4
        d = np.rint([np.cos(t) * length, np.sin(t) * length]).astype(int)
        amount = g.uniform(0.15, 1)
        for i in [0, -1024 if x > 512 else 1024]:
            for j in [0, -1024 if y > 512 else 1024]:
                cv2.line(hair, (x + i, y + j), (x + i + d[0], y + j + d[1]), amount, 1)
    height = f * 0.78 - 0.75 * pits - hair * 2 + field(1024) * 0.09
    normal = np.dstack([np.roll(height, 1, k) - np.roll(height, -1, k) for k in (1, 0)])
    maps.save(
        "iron",
        np.dstack([0.5 + 0.10 * normal, 0.46 + 0.12 * f + hair * 0.39 + pits * 0.13]),
        quality=94,
    )


def light():
    # Clip the very small solar disc. A directional light supplies the key.
    hdr = maps.read("harbor", "qwantani_late_afternoon_puresky_harbor", "sky.hdr")
    sky = cv2.resize(np.minimum(hdr, 9), (2048, 1024), interpolation=cv2.INTER_AREA)
    d = maps.spherical(2048, 1024)
    x, y, z = d.transpose(2, 0, 1)
    u = np.arctan2(x, -z)
    horizon = 0.08 + 0.08 * np.sin(5 * u) + 0.062 * np.sin(9 * u + 4) + 0.024 * np.cos(39 * u)
    haze = np.exp(-np.abs(y - 0.11) * 4.8)
    warm = np.exp(-np.maximum(0, 1.0 - (0.558 * x + 0.329 * y - 0.762 * z)) * 9.0)
    sky = sky * (0.94 + 0.32 * haze[:, :, None]) * [1.02, 0.94, 0.93]
    sky += warm[:, :, None] * [2.8, 1.47, 0.39]
    floor = np.array([0.21, 0.19, 0.175]) + np.clip(haze[:, :, None] - 0.37, 0, 1) * [
        0.23,
        0.16,
        0.16,
    ]
    floor += warm[:, :, None] * [0.94, 0.62, 0.29]
    fence = np.logical_and(y < horizon + 0.09, y > -0.045) & (np.cos(u * 19.0) > 0.8)
    floor[fence] *= 0.27
    sky = np.where((y < horizon)[:, :, None], floor, sky)
    maps.prefilter(sky.astype("f"))


if __name__ == "__main__":
    DEPOT.mkdir(parents=True, exist_ok=True)
    fiber("crepe_satin", "silk", 6.0)
    fiber("leather_white", "leather", 5.4)
    toolmarks()
    light()
