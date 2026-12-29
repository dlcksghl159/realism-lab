"""Procedural cross-section of a small preserved citrus. Values in millimeters."""

from pathlib import Path
import math

from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates
from scipy.spatial import cKDTree
import numpy as np

OUT = Path(__file__).resolve().parents[2] / ".local/tea/maps"
OUT.mkdir(parents=True, exist_ok=True)
n = 1536
rad = 21.0
delta = 2 * rad / n
j, i = np.indices((n, n), dtype=np.float32)
x, y = (i + 0.5) * delta - rad, rad - (j + 0.5) * delta
random = np.random.default_rng(481)


def noise(size):
    s = round(2 * rad / size) + 3
    return map_coordinates(
        random.normal(size=(s, s)).astype(np.float32),
        [j * delta / size + 1, i * delta / size + 1],
        order=3,
        mode="reflect",
    )


def out(key, v):
    Image.fromarray(np.clip(np.round(v), 0, 255).astype(np.uint8)).save(
        OUT / (key + ".png"), compress_level=3
    )


def smooth(z):
    q = np.clip(z, 0.0, 1.0)
    return q * q * (3 - 2 * q)


def coat(color, tone, mask):
    return color * (1.0 - mask[:, :, None]) + np.float32(tone) * mask[:, :, None]


def cut():
    large, medium, small, speck, dot = [
        noise(s) for s in (2.5, 0.81, 0.25, 0.108, 0.052)
    ]
    # The soft layers and lobes use slightly different centers.
    dx = x - 0.68 + 0.28 * large + 0.15 * medium + 0.047 * small
    dy = y + 0.17 + noise(2) * 0.32 + 0.19 * noise(0.89) + 0.044 * noise(0.22)
    a = np.arctan2(dy, dx)
    r = np.hypot(dx, dy)
    r0 = np.hypot(x, y) + 0.112 * medium + 0.072 * small
    # Irregular sector widths. Each membrane gets a pair of connected edges.
    boundaries = [
        -3.04,
        -2.42,
        -1.96,
        -1.36,
        -0.76,
        -0.19,
        0.54,
        1.08,
        1.69,
        2.26,
        2.84,
    ]
    delta_a = np.full_like(a, 10.0)
    shade = np.zeros_like(r)
    for t in boundaries:
        dist = np.abs((a - t + np.pi) % (2 * np.pi) - np.pi)
        delta_a = np.minimum(delta_a, dist)
        shade = np.where(a > t, 0.5 + 0.5 * math.sin(t * 12.0), shade)
    along = delta_a * r
    core = 3.32 + 0.19 * large + 0.93 * np.exp(-(along**2) * 0.79) + 0.19 * small
    pith_radius = (
        16.78 - 0.44 * np.exp(-(along**2) * 0.46) + 0.23 * np.sin(a * 7) + 0.35 * large
    )
    pulp = (
        smooth((r - core) * 2.6)
        * smooth((pith_radius - r) * 2.8)
        * smooth((along - 0.155) * 6)
    )
    # Short liquid cells. Stretch radial distance before taking nearest centers.
    # Generate both sides of the angular seam with identical local noise.
    centers = random.uniform((-np.pi, 2.9), (np.pi, 17.6), (1450, 2))
    centers[:, 0] *= 12
    centers[:, 1] *= 0.53
    extra = np.vstack([centers - [np.pi * 24, 0], centers, centers + [np.pi * 24, 0]])
    tree = cKDTree(extra)
    sample = np.stack([a * 12 + small * 0.058, r * 0.53 + medium * 0.115], axis=-1)
    dist, idx = tree.query(sample, k=2, workers=4)
    variety = random.uniform(-1, 1, len(centers)).astype(np.float32)[
        idx[:, :, 0] % len(centers)
    ]
    strand = np.exp(-(((dist[:, :, 1] - dist[:, :, 0]) / 0.06) ** 2)).astype(np.float32)
    glint = np.exp(-((dist[:, :, 0] / 0.34) ** 2)).astype(np.float32)
    inner = smooth((r0 - 16.8) * 0.84)
    peel = smooth((r0 - 19.29 + small * 0.11) * 3.2)
    color = np.zeros((n, n, 3), np.float32)
    color[:] = [242, 198, 119]
    color = coat(color, [255, 227, 165], inner * 0.83)
    juice = np.float32([224, 105, 13]) + shade[:, :, None] * np.float32([4, 27, 10])
    juice += (variety * 21.0 + large * 10.0 + small * 5.0)[:, :, None]
    juice = coat(juice, [254, 201, 95], strand * 0.87)
    juice = coat(juice, [255, 159, 46], glint * 0.38)
    color = coat(color, juice, pulp)
    color = coat(color, [248, 122, 7], peel)
    pits = np.maximum(0, speck - 1.25) * 0.13
    color += (7 * small + 6 * speck + 3.8 * dot - pits * 72)[:, :, None]
    # Two seed scars, a dimpled center and one thin intact pip.
    holes = np.zeros_like(r)
    for theta, offset, wide in [
        (-2.16, 6.6, 1.42),
        (-1.03, 7.04, 1.23),
        (0.24, 7.61, 0.89),
        (2.0, 5.8, 1.18),
    ]:
        u = dx * np.cos(theta) + dy * np.sin(theta) - offset
        v = -dx * np.sin(theta) + dy * np.cos(theta)
        d = (u / 2.41) ** 2 + (v / (wide * np.clip(1 + u * 0.14, 0.5, 1.2))) ** 2
        key = smooth((1.2 - d + speck * 0.19) * 1.65)
        color = coat(color, [251, 204, 121], smooth((1.61 - d) * 3))
        color = coat(color, [174, 82, 12] if theta < 0 else [245, 212, 151], key)
        holes += key * (1 if theta < 0 else -0.32)
    color = coat(
        color, [219, 149, 60], smooth((1.42 - r + 0.17 * medium + 0.06 * speck) * 1.6)
    )
    height = 0.085 * small + 0.034 * speck + 0.011 * dot + 0.076 * medium - pits
    height = (
        height * (0.69 - 0.31 * pulp)
        + 0.136 * glint * pulp
        + 0.049 * pulp * variety
        - 0.025 * strand * pulp
        - 0.33 * holes
    )
    height = gaussian_filter(height, 1.17)
    gy, gx = np.gradient(height, delta, delta)
    norm = np.stack([-0.54 * gx, 0.54 * gy, np.ones_like(gx)], axis=-1)
    norm /= np.linalg.norm(norm, axis=-1, keepdims=True)
    gloss = 0.34 - 0.147 * pulp + 0.041 * medium + 0.035 * small
    out("juice", color)
    out("juice_slope", 127.5 + 127.5 * norm)
    out("juice_skin", np.stack([np.clip(gloss, 0.08, 0.52), pulp, peel], axis=-1) * 255)
    print("Citron", n)


if __name__ == "__main__":
    cut()
