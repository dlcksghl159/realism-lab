"""Make correlated green pigment, ridges and directional side veins for a serrated leaf."""

from pathlib import Path
import numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates, gaussian_filter
from scipy.spatial import cKDTree

OUT = Path(__file__).resolve().parents[2] / ".local/tea/maps"
OUT.mkdir(parents=True, exist_ok=True)
h, w = 1024, 640
i, j = np.indices((h, w), dtype=np.float32)
y = 1 - (i + 0.5) / h
x = 2 * (j + 0.5) / w - 1
rng = np.random.default_rng(148)


def noise(n):
    ar = rng.normal(size=(n, round(n * 0.59))).astype(np.float32)
    return map_coordinates(
        ar, [y * (n - 1), (0.5 + 0.5 * x) * (ar.shape[1] - 1)], order=3, mode="reflect"
    )


def save(label, pixels):
    Image.fromarray(np.rint(pixels).clip(0, 255).astype(np.uint8)).save(
        OUT / (label + ".png"), compress_level=4
    )


def generate():
    fine, medium, large, speck = [noise(n) for n in (191, 41, 7, 383)]
    u = np.abs(x)
    a = y + 0.0035 * medium + 0.013 * large + 0.0015 * fine
    mid = np.exp(-(((x - 0.005 * large) / (0.009 + 0.027 * (1 - y))) ** 2))
    stem = np.zeros_like(x)
    rib = np.zeros_like(x)
    for side in (-1, 1):
        for k in range(8):
            origin = 0.035 + k * 0.109 + 0.027 * side
            arc = origin + 0.282 * u * (1 - origin) ** 0.6 + 0.037 * u * u
            dist = a - arc
            line = np.exp(-((dist / (0.0021 + 0.0025 * (1 - u))) ** 2))
            stem = np.maximum(stem, np.where(x * side > 0, line, 0))
            well = np.sin(np.clip(dist * 34, 0, np.pi))
            rib = np.maximum(rib, np.where(x * side > 0, well * well, 0))
    points = rng.uniform((0, 0), (1.0, 1.6), (1890, 2))
    tree = cKDTree(points)
    query = np.stack(
        [0.5 + 0.5 * x + medium * 0.007, y * 1.6 + 0.006 * medium + 0.013 * large],
        axis=-1,
    )
    d, ids = tree.query(query, k=2, workers=4)
    cell = rng.uniform(-1, 1, len(points))[ids[:, :, 0]].astype(np.float32)
    lattice = np.exp(-(((d[:, :, 1] - d[:, :, 0]) / 0.003) ** 2)).astype(np.float32)
    spot = np.maximum(0, medium + 0.76 * fine - 2.31)
    shade = (
        0.27
        + 0.1 * large
        + 0.058 * medium
        + 0.037 * fine
        + 0.025 * speck
        + 0.137 * cell
    )
    shade += 0.18 * (1 - y) + 0.064 * lattice + 0.14 * abs(x) ** 6 + 0.10 * rib
    vein = np.clip(0.55 * stem + 0.85 * mid, 0, 0.92)
    base = np.float32([16, 58, 13]) + np.float32([77, 84, 25]) * shade[:, :, None]
    color = (
        base
        + np.float32([80, 79, 41]) * vein[:, :, None]
        + np.float32([88, 41, 21]) * spot[:, :, None]
    )
    height = (
        0.052 * medium
        + 0.021 * fine
        + 0.02 * cell
        - 0.021 * lattice
        + 0.19 * vein
        + 0.055 * rib
        + 0.006 * speck
    )
    dy, dx = np.gradient(gaussian_filter(height, 0.94), 34 / h, 19.5 / w)
    norm = np.stack([-0.61 * dx, 0.61 * dy, np.ones_like(dx)], axis=-1)
    norm = norm / np.linalg.norm(norm, axis=-1, keepdims=True)
    save("mint", color)
    save("mint_slope", 127.5 + 127.5 * norm)
    save(
        "mint_shine",
        255 * np.clip(0.385 + 0.06 * medium + 0.051 * fine - 0.092 * vein, 0.16, 0.61),
    )


if __name__ == "__main__":
    generate()
