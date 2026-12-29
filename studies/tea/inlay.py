"""Draw an original plum branch and small imperfections in the glaze from geometry.
Generate texture fields from a fixed seed. Needs numpy, scipy and Pillow.
"""

from pathlib import Path
import math
import random

import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import map_coordinates
from scipy.spatial import cKDTree

OUT = Path(__file__).resolve().parents[2] / ".local/tea/maps"
OUT.mkdir(parents=True, exist_ok=True)
W, H = 3072, 768
SX, SY = W / 256, H / 56
TAU = math.tau
rng = random.Random(320)
gen = np.random.default_rng(325111)
Y, X = np.indices((H, W), dtype=np.float32)
X += 0.5
Y += 0.5
Z = 56 - Y / SY


def field(period):
    """A roughly isotropic continuous random field, periodic in azimuth."""
    ny, nx = max(2, round(56 / period)), max(4, round(256 / period))
    f = gen.standard_normal((ny, nx)).astype(np.float32)
    return map_coordinates(f, [Y * ny / H, X * nx / W], order=3, mode="grid-wrap")


def shifted(p, r, a):
    return p[0] + r * math.cos(a), p[1] + r * math.sin(a)


def bezier(path, steps=21):
    for i in range(steps):
        arr = path
        t = i / (steps - 1)
        while len(arr) > 1:
            arr = [
                ((1 - t) * x + t * u, (1 - t) * y + t * v)
                for ((x, y), (u, v)) in zip(arr, arr[1:])
            ]
        yield arr[0]


def tick(x):
    return round(x[0] * SX), round(H - x[1] * SY)


def decoration(kind):
    """Material labels for clay inlay, slips, stamens and the dotted trim."""
    art = Image.new("L", (W, H))
    draw = ImageDraw.Draw(art)

    def stroke(pts, color, width, end=None):
        line = list(pts)
        for i, (a, b) in enumerate(zip(line, line[1:])):
            f = i / len(line)
            d = width if end is None else width * (1 - f) + end * f
            draw.line([tick(a), tick(b)], fill=color, width=max(1, round(d * SX)))

    def dot(p, r, color):
        x, y = p
        draw.ellipse((tick((x - r, y + r)), tick((x + r, y - r))), fill=color)

    def petal(p, angle, length, wide, color, shade):
        tip = shifted(p, length, angle)
        side = shifted(p, length * 0.73, angle)
        left = shifted(side, wide, angle + TAU / 4)
        right = shifted(side, wide * 0.89, angle - TAU / 4)
        a = list(bezier([p, left, shifted(left, length * 0.32, angle), tip], 12))
        b = list(bezier([tip, shifted(right, length * 0.27, angle), right, p], 12))
        draw.polygon([tick(v) for v in a + b], fill=color)
        if shade:
            stroke(
                [p, shifted(tip, -0.24 * length, angle - 0.09)],
                shade,
                min(wide * 0.28, 0.22),
                0.05,
            )

    def flower(p, size, buds=5):
        dot(p, size * 0.59, 1)
        angle = rng.random() * TAU
        for j in range(buds):
            a = angle + j * TAU / buds + rng.random() * 0.11
            d = size * rng.uniform(0.9, 1.14)
            petal(p, a, d, d * 0.60, 2, 3)
        dot(p, size * 0.25, 3)
        for j in range(11):
            a = angle + j * TAU / 11
            end = shifted(p, rng.uniform(0.23, 0.52) * size, a)
            stroke([p, end], 1, 0.12)
            dot(end, 0.125 + 0.022 * size, 4)
        dot(p, size * 0.12, 4)

    if kind == "bloom":
        for center in [64, 192]:

            def relative(path):
                return [(x + center, z) for x, z in path]

            limbs = [
                ([(-39, 14), (-16, 13), (-21, 23), (-3, 25)], 1.55, 0.48),
                ([(-30, 16), (-20, 18), (-23, 29), (-20, 35)], 0.85, 0.16),
                ([(-21, 21), (-14, 25), (-14, 32), (-7, 35)], 0.62, 0.17),
                ([(-7, 24), (8, 30), (16, 27), (29, 38)], 0.58, 0.12),
                ([(11, 29), (17, 32), (17, 38), (18, 39)], 0.45, 0.11),
                ([(-11, 23), (-6, 25), (-3, 20), (6, 18)], 0.48, 0.08),
                ([(23, 34), (27, 36), (36, 34), (37, 37)], 0.39, 0.05),
            ]
            for path, start, end in limbs:
                stroke(bezier(relative(path)), 1, start, end)
            for x, z, a, r in [
                (-24, 18, 2.4, 6.7),
                (-21, 30, 2.9, 5.7),
                (-10, 23, -1.6, 7),
                (-7, 21, -2.1, 8),
                (-17, 24, 1.3, 4.5),
                (-8, 34, 1.55, 5),
                (11, 30, 2.2, 6.7),
                (20, 33, 0.6, 7.6),
                (27, 36, 1.4, 5),
                (23, 34, -0.7, 6.5),
                (25, 34, -0.24, 8),
                (37, 37, 0.79, 5.4),
            ]:
                petal((center + x, z), a, r, r * 0.29, 1, 3)
            for x, z, r in [
                (-22, 34, 3.4),
                (-17, 21, 3.8),
                (-8, 34, 2.5),
                (-3, 26, 5.8),
                (6, 19, 2.7),
                (18, 32, 4.25),
                (31, 37, 2.6),
            ]:
                flower((center + x, z), r)
            for x, z in [
                (-12, 30),
                (4, 30),
                (8, 27),
                (18, 39),
                (25, 28),
                (36, 36),
                (-22, 39),
                (-29, 25),
            ]:
                dot((center + x, z), rng.uniform(0.40, 0.92), 5)
                dot((center + x - 0.09, z + 0.11), 0.22, 4)
            for x, z, r in [
                (49, 21, 1.2),
                (51, 22, 1.65),
                (53, 20, 1.1),
                (-42, 35, 1.2),
            ]:
                petal((center + x, z), rng.uniform(0, TAU), r, r * 0.59, 2, 0)
    if kind in {"bloom", "band"}:
        for z, d, c in [
            (10.3, 0.34, 1),
            (11, 0.23, 4),
            (51.1, 0.18, 1),
            (51.7, 0.25, 4),
        ]:
            stroke([(0, z), (256, z)], c, d)
    return np.asarray(art)


def fissure(pitch, warp):
    nx, ny = int(256 / pitch), int(56 / pitch) + 4
    centers = gen.uniform((0, -pitch * 2), (256, 56 + pitch * 2), size=(nx * ny, 2))
    ghost = np.vstack([centers, centers - [256, 0], centers + [256, 0]])
    tree = cKDTree(ghost)
    query = np.stack([(X / SX + warp[0]) % 256, Y / SY + warp[1]], axis=-1)
    dist, key = tree.query(query, k=2, workers=4)
    weight = gen.uniform(0.19, 1, size=(len(centers),)).astype(np.float32)
    amp = weight[key[:, :, 0] % len(centers)] * weight[key[:, :, 1] % len(centers)]
    return (
        np.exp(-(((dist[:, :, 1] - dist[:, :, 0]) / 0.073) ** 2)).astype(np.float32)
        * amp
    )


def encode(a):
    return np.clip(np.rint(a), 0, 255).astype(np.uint8)


def export(name, data):
    Image.fromarray(encode(data)).save(OUT / (name + ".png"), compress_level=3)


def fire():
    fine, medium, drift, dust = field(0.29), field(1.38), field(8.8), field(0.117)
    tide = field(3.8)
    warp = [
        field(6) * 0.78 + field(0.83) * 0.09 + field(0.26) * 0.018 for _ in range(2)
    ]
    lines = fissure(3.65, warp) + 0.61 * fissure(1.6, warp)
    fleck = np.minimum(1, np.clip((fine * 0.81 + dust * 0.43 - 2.03) * 2.8, 0, 1))
    clay = np.minimum(
        1, np.exp(-np.maximum(0, (55.83 - Z + 0.17 * fine)) * 0.72) + np.exp(-Z * 0.99)
    )
    # Small, low-contrast variations in reflected color. The same firing under both designs.
    pattern = np.clip(
        0.54 + 0.15 * drift + 0.07 * tide + 0.056 * medium + 0.03 * fine + 0.032 * dust,
        0,
        1,
    )
    edge = np.exp(-(((Z - 55.43 - fine * 0.09) / 0.30) ** 2))
    color = np.empty((H, W, 3), np.float32)
    for k, (deep, light, warm, iron) in enumerate(
        zip([58, 103, 91], [149, 186, 163], [196, 157, 103], [95, 54, 27])
    ):
        a = deep + (light - deep) * pattern
        a = a * (1 - clay) + warm * clay
        a -= lines * 43
        a = a * (1 - fleck * 0.8) + iron * fleck * 0.8
        color[:, :, k] = a * (1 - edge * 0.85) + iron * edge * 0.85
    for style in ["plain", "bloom", "band"]:
        motif = decoration(style)
        raw = color.copy()
        for i, rgb in enumerate(
            [
                [30, 65, 57],
                [225, 226, 203],
                [109, 139, 113],
                [227, 165, 72],
                [175, 83, 43],
            ],
            1,
        ):
            y, x = np.where(motif == i)
            raw[y, x] = (
                np.array(rgb)
                + (fine[y, x] * 8 + drift[y, x] * 4 - lines[y, x] * 49)[:, None]
            )
        # A brush edge wanders within a small fraction of a millimeter.
        coords = [
            Y - 0.5 + 0.31 * tide + 0.26 * dust,
            X - 0.5 + 0.42 * medium + 0.22 * fine,
        ]
        for k in range(3):
            raw[:, :, k] = map_coordinates(
                raw[:, :, k], coords, order=1, mode="nearest"
            )
        export(style, raw)
        if style == "bloom":
            export("gold", np.where(motif == 4, 255, 0))
    height = (
        0.024 * drift
        + 0.008 * tide
        + 0.0041 * medium
        + 0.0011 * fine
        + 0.00025 * dust
        - 0.001 * lines
        - 0.002 * fleck
    )
    nz = np.ones_like(height)
    ax, ay = np.gradient(height.astype(np.float32), 1 / SY, 1 / SX)
    norm = np.stack([-ay, ax, nz], axis=-1)
    norm /= np.linalg.norm(norm, axis=-1, keepdims=True)
    export("slopes", 127.5 + 127.5 * norm)
    export(
        "frost",
        255
        * np.clip(
            0.123
            + 0.013 * tide
            + 0.021 * fine
            + 0.012 * dust
            + 0.047 * lines
            + 0.11 * fleck,
            0.075,
            0.36,
        ),
    )
    print("Generated", W, H, "inlay fields at", OUT)


if __name__ == "__main__":
    fire()
