"""Paint an original cylindrical sky for the coastal tram. NumPy and Pillow, no source images.

Horizontal axis is azimuth [−120°, 90°]. Vertical axis is elevation [60°, −3°].
The same texture works for all three flights. Brightness is a painting control.
"""

import argparse
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter


def hue(s):
    return np.array(list(bytes.fromhex(s)), dtype=np.float32)


def ease(a, b, t):
    u = np.clip((t - a) / (b - a), 0.0, 1.0)
    return u * u * (3 - 2 * u)


def blend(a, b, u):
    return a + (b - a) * u[..., None]


def curve(stops, t):
    x, cols = zip(*stops)
    pal = np.array([hue(s) for s in cols])
    return np.stack([np.interp(t, x, col).astype("f") for col in pal.T], -1)


def blur(x, radius):
    im = Image.fromarray(np.uint8(255 * np.clip(x, 0, 1)))
    return np.asarray(im.filter(ImageFilter.GaussianBlur(radius)), dtype="f") / 255


# Air mass, back to front. Centers, horizontal/vertical radii in degrees.
banks = [
    [
        (-113, 12, 12, 8),
        (-81, 8, 21, 4),
        (-63, 9, 8, 6),
        (-48, 9, 13, 3),
        (-36, 8, 11, 1.9),
        (-11, 7, 12, 2),
        (6, 4, 11, 0.9),
        (18, 4, 10, 1),
        (29, 7, 8, 1.5),
        (42, 11, 19, 3),
        (53, 10, 9, 5),
        (74, 7, 18, 4),
    ],
    [
        (-105, 17, 13, 8),
        (-92, 17, 10, 6),
        (-87, 19, 5, 9),
        (-81, 16, 6, 6),
        (-90, 12, 21, 4),
        (-68, 12, 6, 2),
        (-58, 14, 5, 1),
        (-46, 14, 10, 5),
        (-42, 20, 6, 6),
        (-39, 26, 5, 5),
        (-36, 18, 6, 6),
        (-31, 16, 5, 3),
        (-25, 12, 10, 3),
        (-32, 11, 20, 2),
        (-19, 12, 4, 2.3),
        (-16, 10, 6, 1.7),
        (-1, 8.3, 7.5, 0.8),
        (12, 3.2, 7, 0.75),
        (25, 10.3, 10, 1.0),
        (34, 13, 8, 3),
        (39, 18, 5, 4),
        (47, 14, 13, 5),
        (51, 18, 9, 4),
        (58, 14, 11, 2),
        (69, 21, 6, 4),
        (77, 16, 15, 5),
        (83, 24, 8, 6),
    ],
    [
        (-121, 20, 15, 6),
        (-115, 30, 9, 6),
        (-90, 10, 21, 2),
        (-63, 17, 16, 3),
        (-55, 18, 7, 5),
        (-53, 24, 4, 3),
        (-48, 18, 9, 3),
        (-40, 15, 9, 2),
        (-34, 14, 12, 1.3),
        (-18, 8, 10, 1.3),
        (-9, 9, 3, 1.7),
        (-6, 8.8, 3.5, 0.9),
        (-3, 8, 6, 0.85),
        (28, 9, 11, 1.5),
        (36, 12, 7, 3),
        (43, 15, 8, 5),
        (47, 21, 6, 7),
        (52, 25, 7, 6),
        (56, 30, 5, 5),
        (61, 29, 5, 7),
        (65, 24, 8, 7),
        (57, 20, 7, 5),
        (60, 17, 9, 6),
        (66, 16, 5, 4),
        (71, 18, 6, 3),
        (69, 14, 23, 2.7),
        (82, 13, 14, 2),
    ],
]


def paint(d):
    rng = np.random.default_rng(9782)
    w, h = 210 * d, 63 * d
    x = (np.arange(w, dtype="f")[None, :] + 0.5) / d - 120
    y = 60 - (np.arange(h, dtype="f")[:, None] + 0.5) / d
    sx, sy = 12.75, 7.5
    dist = np.hypot((x - sx) * np.cos(np.radians(y)), y - sy)
    glow = np.exp(-dist / 18)

    def noise(rx, ry=None):
        ny = max(2, round(63 / (ry or rx)))
        nx = max(2, round(210 / rx))
        grid = np.float32(rng.normal(0, 1, (ny, nx)))
        return np.asarray(Image.fromarray(grid).resize((w, h), Image.Resampling.BICUBIC))

    def fractal(radius, stretch=1, rough=0.55, octaves=6):
        return sum(rough**i * noise(radius * stretch / 2**i, radius / 2**i) for i in range(octaves))

    sky = curve(
        [
            (-3, "ffaf7f"),
            (3, "ffd199"),
            (8, "ffd6b4"),
            (12, "fbc3b1"),
            (17, "b3bbc9"),
            (25, "6a9ec8"),
            (37, "376eae"),
            (60, "193f79"),
        ],
        y + 0.24 * fractal(6, 3) - 4 * glow,
    )
    luminous = np.exp(-((dist / 17) ** 2))
    sky = blend(sky, hue("ffb363"), 0.4 * luminous)
    sky += hue("ffae55") * (glow**1.75 * 0.135)[..., None]
    # Wind stretches ice crystals across the upper sky.
    rows = y + 1.9 * np.sin(x / 18) + 0.1 * noise(2.2)
    streaks = fractal(1.3, 13) + 0.62 * fractal(0.29, 31)
    cirrus = ease(0.2, 3.2, streaks) * (
        0.36 * np.exp(-(((rows - 31) / 9) ** 2)) + 0.44 * np.exp(-(((rows - 16) / 2) ** 2))
    )
    sky = blend(sky, hue("ffe7c6"), cirrus)
    for layer, puffs in enumerate(banks):
        field = np.full((h, w), -24, dtype="f")
        for px, py, rx, ry in puffs:
            shape = (1 - np.hypot((x - px) / rx, (y - py) / ry)) * min(rx, ry)
            field = np.maximum(field, shape)
        scale = [0.6, 0.88, 1][layer]
        body = field + scale * (0.62 * fractal(2.25, 1.32, 0.555) + 0.068 * fractal(0.37, 1.5))
        opacity = ease(-0.11, 0.1, body)
        edge = blur(opacity, 0.27 * d)
        haze = blur(opacity, 1.2 * d)
        # Inner gradient + a displaced occlusion estimate toward the sun.
        side = np.where(x < sx, 1, -1)

        def toward(f, dx, dy):
            return np.roll(
                np.where(
                    side > 0, np.roll(f, -int(dx * d), axis=1), np.roll(f, int(dx * d), axis=1)
                ),
                int(dy * d),
                axis=0,
            )

        thick = ease(-0.8, 3, body)
        bumps = blur(thick, 0.13 * d)
        shell = np.clip(0.7 * edge + 0.3 * bumps, 0, 1)
        rim = np.clip(1 - toward(edge, 0.29, 0.12), 0, 1)
        billow = 0.47 * (shell - toward(shell, 0.55, 0.35)) + 0.5 * (haze - toward(haze, 2, 1))
        beam = 1 - toward(haze, 2.1, 1.35)
        warmth = 0.66 * glow + 0.46 * np.exp(-dist / 6.1)
        # Repeated rolls of vapour break up the broad shadow on a tall cloud.
        scroll = fractal(1.7, 1.5, 0.58)
        shape = np.clip(0.38 + 0.19 * scroll + 0.42 * shell, 0, 1)
        volumes = np.clip(shape - toward(shape, 0.4, 0.32), -0.27, 0.37)
        lift = ease(7, 33, y)
        light = np.clip(
            0.04
            + 0.77 * beam
            + 0.41 * rim
            + billow
            + 0.32 * warmth
            + 0.29 * volumes
            + 0.20 * lift
            + 0.15 * shape,
            0,
            1,
        )
        color = curve(
            [
                (0, "655a87"),
                (0.22, "8a6b93"),
                (0.44, "c3849a"),
                (0.62, "ef9e93"),
                (0.8, "ffbf8b"),
                (0.95, "ffdd9f"),
                (1, "fff2c2"),
            ],
            light,
        )
        color += hue("ffca72") * (rim**3 * 0.37 + 0.06 * warmth)[..., None]
        density = [0.56, 0.89, 0.99][layer]
        sky = blend(sky, color, opacity * density)
    strokes = fractal(0.5, 13, 0.52, 5)
    fine = ease(1.3, 2, strokes) * ease(31, 19, y) * 0.18
    sky = blend(sky, hue("ffdbab"), fine)
    sky += hue("fff4bd") * (np.exp(-dist / 4) * 0.21)[..., None]
    # Leave space for the disc and for glints painted by the sea shader.
    sky = np.minimum(sky, hue("fff5ce"))
    return Image.fromarray(np.uint8(np.clip(sky + 0.5, 0, 255)))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("path", type=Path)
    parser.add_argument("--density", type=int, default=18)
    args = parser.parse_args()
    paint(args.density).save(args.path, quality=92, method=6)
