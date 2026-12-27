"""Generate poseable wear tracks for the slab in world coordinates."""

import cv2
import numpy as np
from PIL import Image
from plates import OUT

rng = np.random.default_rng(19347)
PIXEL = 76
SHAPE = (34 * PIXEL, 16 * PIXEL)


def field(nx, ny):
    return cv2.resize(
        rng.normal(size=(ny, nx)).astype("f"),
        SHAPE[::-1],
        interpolation=cv2.INTER_CUBIC,
    )


def uv(points):
    return np.rint((points + (8, 19)) * PIXEL).astype("i")


def buildup():
    dust = (
        0.3 * field(11, 22)
        + 0.2 * field(29, 60)
        + 0.215 * field(67, 122)
        + 0.113 * field(230, 457)
    )
    speckle = field(589, 991) * 0.083 + rng.normal(0, 0.143, SHAPE).astype("f")
    film = (
        0.5 * field(7, 13)
        + 0.274 * field(19, 39)
        + 0.126 * field(47, 91)
        + 0.157 * dust
        + speckle * 0.52
    )
    rubber = np.zeros(SHAPE, "f")
    # Paired wheel tracks. Offset a smooth path along the normal of the route.
    paths = [
        [
            (1.82, 15),
            (0.76, 10.62),
            (-1.06, 8.608),
            (-1.247, 7.137),
            (0.18, 4.73),
            (0.18, -0.84),
            (-0.21, -3.461),
        ],
        [
            (-0.04, 14),
            (0.05, 7.572),
            (0.22, 4.478),
            (0.22, 2.415),
            (4.285, -0.521),
            (4.651, -1.732),
            (4.52, -5.653),
            (4, -7.024),
            (0.46, -7.322),
            (-1.774, -7.706),
            (-2.178, -8.895),
            (-2.144, -11.048),
            (-0.39, -13.402),
            (2.344, -15.361),
        ],
        [
            (-7.3, 10.52),
            (-2.77, 10.506),
            (0.059, 9.066),
            (0.436, 6.152),
            (0.208, 2.24),
            (0.125, -3.488),
        ],
        [
            (-3.141, -16.414),
            (1.817, -15.874),
            (2.106, -12.422),
            (-2.02, -11.246),
            (-2.186, -8.848),
            (-0.032, -5.987),
        ],
    ]
    from scipy.interpolate import splprep, splev

    for i in range(53):
        points = np.asarray(paths[i % 4]) + rng.normal(0, 0.19, np.shape(paths[i % 4]))
        knot, _ = splprep(points.T, s=0.052)
        total = np.linspace(0, 1, 666)
        path = np.stack(splev(total, knot), axis=1)
        tangent = np.stack(splev(total, knot, der=1), axis=1)
        normal = (
            tangent[:, ::-1]
            * np.array([-1, 1])
            / np.linalg.norm(tangent, axis=1, keepdims=True)
        )
        tread = rng.uniform(0.25, 0.355)
        pivot = rng.integers(0, 511)
        walk = np.arange(pivot, min(665, pivot + rng.integers(40, 255)))
        for s in (-1, 1):
            layer = np.zeros(SHAPE, "u1")
            width = int(rng.integers(5, 14))
            for j in range(width):
                shade = int(rng.integers(25, 130))
                track = (
                    path[walk] + normal[walk] * (tread + (j - width / 2) / PIXEL) * s
                )
                cv2.polylines(layer, [uv(track)], False, shade, 1, cv2.LINE_AA)
            rubber += layer.astype("f") / 255
    for i in range(153):
        p = rng.uniform([-7.8, -18.8], [7.8, 14.8])
        angle = rng.uniform(0, 2 * np.pi)
        v = np.array((np.cos(angle), np.sin(angle)))
        for j in range(rng.integers(1, 10)):
            p += rng.normal(0, 0.012, 2)
            a, b = map(tuple, uv(np.array([p, p + v * rng.uniform(0.038, 0.272)])))
            cv2.line(rubber, a, b, float(rng.uniform(0.2, 1.0)), 1)
    for x, z in [
        (-2.648, 7.931),
        (3.357, -14.98),
        (1.893, 5.054),
        (4.59, 10.084),
        (-4.777, 11.376),
        (0.4, -9.826),
        (-3.42, -11.13),
        (6.672, -1.833),
    ]:
        for j in range(66):
            center = tuple(uv(np.array((x, z)) + rng.normal(0, 0.175, 2)))
            scale = int(max(1, rng.exponential(1.52)))
            cv2.circle(rubber, center, scale, float(rng.uniform(0.19, 0.98)), -1)
    wear = (rubber + 0.161) * np.clip(1.32 + speckle * 1.43 + dust * 0.82, 0, 1.655)
    channels = np.stack(
        (wear * 0.59, 0.46 + film * 0.618, 0.46 + dust * 0.433 + speckle * 0.362),
        axis=2,
    )
    im = Image.fromarray(np.clip(channels * 255, 0, 255).astype("u1"))
    im.save(OUT / "patina.webp", quality=62, method=6)


if __name__ == "__main__":
    buildup()
