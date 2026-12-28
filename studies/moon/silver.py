"""A fictional pitted silver moon, with broad basins and fine impact rings."""

import cv2
import numpy as np
from PIL import Image
from vault import BAKE, WORK

rng = np.random.default_rng(761105)


def world(h):
    w = h * 2
    theta = (np.arange(w, dtype="f") + 0.5) / w * 2 * np.pi
    phi = ((np.arange(h, dtype="f") + 0.5) / h - 0.5) * np.pi
    co = np.cos(phi)[:, None]
    x = co * np.cos(theta)[None, :]
    z = -co * np.sin(theta)[None, :]
    y = np.broadcast_to(np.sin(phi)[:, None], x.shape)

    def topography(f):
        a = rng.standard_normal((f + 5, f + 5), dtype="f")
        out = np.zeros_like(x)
        for u, v, b in [(x, y, z), (x, z, y), (y, z, x)]:
            u0 = (u + 1) * (f * 0.5) + 2
            v0 = (v + 1) * (f * 0.5) + 2
            out += cv2.remap(a, u0, v0, cv2.INTER_CUBIC) * b**2
        return out

    large = topography(8)
    steps = [topography(r) for r in (21, 48, 111, 231, 472, 886)]
    dust = sum(a * b for a, b in zip(steps, [0.42, 0.31, 0.213, 0.145, 0.103, 0.092]))
    sea = np.clip(0.8 - 1.1 * (large + 1.06) - dust, 0, 1)
    light = 0.675 + large * 0.062 + dust * 0.145 - 0.43 * sea
    relief = 0.58 + 0.04 * large + 0.142 * dust - 0.27 * sea
    for i in range(1890):
        radius = 0.166 if i < 4 else 0.012 + 0.13 * rng.random() ** 9
        if i > 290:
            radius *= 0.359
        lat = np.arcsin(rng.uniform(-1, 1))
        lng = rng.uniform(0, np.pi * 2)
        row = (lat / np.pi + 0.5) * h
        col = lng / np.pi * h
        extent = int(np.ceil(radius * h / np.pi * 2))
        if row < extent or row + extent >= h:
            continue
        c = int(np.ceil(extent / np.cos(lat)))
        if c >= h:
            continue
        px = np.ix_(
            np.arange(int(row) - extent, int(row) + extent + 1),
            np.arange(int(col) - c, int(col) + c + 1) % w,
        )
        d2 = 2.0 - 2.0 * (
            (x[px] * np.cos(lng) - z[px] * np.sin(lng)) * np.cos(lat) + y[px] * np.sin(lat)
        )
        r = np.sqrt(np.maximum(0, d2)) / radius
        r *= 1.0 + dust[px] * 0.044
        bed = np.clip((0.91 - r) * 2.77, 0, 1)
        rim = np.exp(-(((r - 0.97) * 8.2) ** 2))
        skirt = np.exp(-(((r - 1.08) * 2.46) ** 2))
        center = np.exp(-((r * 4) ** 2)) * (radius > 0.052)
        a = rng.uniform(0.26, 0.85)
        light[px] += a * (0.16 * rim + 0.087 * skirt + 0.193 * center - 0.12 * bed)
        relief[px] += (
            a * (0.245 * rim + 0.108 * skirt + 0.22 * center - 0.42 * bed) * min(1, radius * 17 + 0.26)
        )
    polar = np.clip(co * 9.0, 0, 1)
    dy, dx = np.gradient(relief)
    slopes = np.stack([dx / np.maximum(0.35, co), dy], -1)
    return np.uint8(np.clip(np.dstack([light, 0.5 - polar[:, :, None] * slopes * 5]), 0, 1) * 255)


if __name__ == "__main__":
    res = world(768)
    path = BAKE / "silver.webp"
    Image.fromarray(res).save(path, quality=94, method=6)
    print(path.name, path.stat().st_size)
    Image.fromarray(res[:, :, 0]).save(WORK / "silver.png")
