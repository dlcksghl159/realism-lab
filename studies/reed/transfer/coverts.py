"""Small overlapping vanes on a curved, deforming surface. Local lengths in mm."""

from pathlib import Path
import sys
import numpy as np

sys.path.insert(
    0, str(Path(__file__).resolve().parents[3] / "skills/realism-lab/scripts")
)
from surface_points import grid


def scatter(side, density=1):
    # Parameterize the 24 by 8 strip in approximate open-wing lengths.
    # The two ranks point towards the upper and lower trailing edges.
    rng = np.random.default_rng(6125 if side > 0 else 6269)
    cards = []
    for sign in (-1, 1):
        for j in range(5):
            count = round((44 + j * 2) * density)
            for k in range(count):
                span = 67 * (k + rng.uniform(0.13, 0.87)) / count
                a = rng.uniform(0.77, 1.45) - 0.13 * j
                length = rng.uniform(2.91, 4.44)
                width = rng.uniform(1.98, 3.42) / density
                center = sign * (0.37 + 1.25 * j + rng.uniform(-0.31, 0.31))
                value = rng.uniform(0.64, 1.13)
                cards.append(
                    [
                        span,
                        center,
                        width,
                        length,
                        np.cos(a),
                        sign * np.sin(a),
                        value,
                        rng.random(),
                        sign,
                    ]
                )
    s, b, width, length, dx, dy, light, seed, sign = np.asarray(cards).T[:, :, None]
    v, u = np.mgrid[0:1:6j, -1:1:4j].reshape(2, 1, -1)
    # Uneven tips, a narrow root, ridge and a soft lift along each vane.
    end = 1 - 0.179 * u**2 + u * rng.uniform(-0.062, 0.062, size=seed.shape)
    t = v * end
    along = (t - 0.52) * length
    q = u * (0.22 + 0.275 * np.sin(v * 2.56)) + 0.039 * np.cos(t * 5 + 6.28 * seed)
    across = q * width
    x = s + along * dx - across * dy
    y = b + along * dy + across * dx
    x += np.maximum(0.02 - x.min(1, keepdims=True), 0) - np.maximum(
        x.max(1, keepdims=True) - 66.98, 0
    )
    y += np.maximum(-6.48 - y.min(1, keepdims=True), 0) - np.maximum(
        y.max(1, keepdims=True) - 6.48, 0
    )
    uv = np.stack([1 - x / 67, 0.5 + y / 13], axis=2).reshape(-1, 2)
    h = (
        0.021
        + (0.187 + 0.156 * seed) * v
        + 0.07 * (1 - u * u)
        + 0.035 * np.cos(seed * 6.28 + v * 3.1) * u
    )
    h += rng.uniform(-0.015, 0.015, size=h.shape)
    h = np.maximum(h, 0.009)
    # Slightly shifted ranks along the bow. Keep most flecks in the
    # transition to the darker shoulder plumage instead of making a line.
    ripple = 0.31 * np.sin(x * 0.26 + seed) + 0.53 * (seed - 0.5)
    ventral = np.clip((y + ripple - 0.57) / 2.27, 0, 1)
    ventral *= ventral * (3 - 2 * ventral)
    dark = np.clip((x - 38) / 30, 0, 1) ** 1.7
    lightness = np.clip((-y - 0.2) * 0.12, 0, 1)
    blue = np.stack(
        [
            0.034 + 0.073 * seed + 0.09 * lightness,
            0.21 + 0.138 * seed + 0.17 * lightness,
            0.281 + 0.15 * seed + 0.194 * lightness,
        ],
        axis=-1,
    )
    copper = np.stack(
        [0.56 + 0.221 * seed, 0.225 + 0.16 * seed, 0.053 + 0.083 * seed], axis=-1
    )
    color = blue + (copper - blue) * ventral[:, :, None]
    edge = np.array([0.106, 0.177, 0.214])
    color += ((0.74 - 0.46 * ventral) * dark)[:, :, None] * (edge - color)
    speck = np.exp(-3.1 * (u + 0.38 * seed) ** 2 - 22 * (t - 0.78) ** 2) * np.clip(
        (seed - 0.718) * 3.8, 0, 1
    )
    contour = 0.77 + 0.295 * v - 0.083 * u * u + 0.032 * np.sin(x * 4 + 3 * b)
    color = color * (contour * (0.55 + 0.45 * light))[:, :, None]
    color += speck[:, :, None] * np.array([0.057, 0.124, 0.153])
    color = np.clip(color.reshape(-1, 3), 0, 1) ** 2.2
    # Vertex order matches grid cells. Winding is handled at the mesh.
    ids = np.arange(len(uv)).reshape(-1, 6, 4)
    p = ids[:, :-1, :-1].ravel()
    tri = np.stack(
        [np.stack([p, p + 1, p + 4], axis=1), np.stack([p + 4, p + 1, p + 5], axis=1)],
        axis=1,
    ).reshape(-1, 3)
    if side < 0:
        tri = tri[:, [0, 2, 1]]
    # Atlas slots contain a small gutter to contain mip filtering.
    tile = (seed * 16).astype(int)
    uv_s = (tile % 4 + (5.5 + (u + 1) * 58.5) / 128) / 4
    uv_t = (tile // 4 + (5.5 + 181 * v) / 192) / 4
    tex = np.stack([uv_s, uv_t], axis=-1).reshape(-1, 2)
    return grid(uv, 24, 8, h.ravel()), tri, color, tex


def teeth():
    # Greyscale microstructure on the per-card blue and orange field. Sixteen
    # masks with staggered teeth, small splits, unequal edges and a thin shaft.
    rng = np.random.default_rng(19535)
    atlas = np.zeros((768, 512, 4), dtype="f")
    j, i = np.mgrid[:192, :128]
    x = (i - 5) / 58.5 - 1
    y = (j - 5) / 181
    for k in range(16):
        shift = rng.uniform(-0.071, 0.071) * np.sin(0.4 + 5 * y)
        across = x + shift
        d = np.abs(across)
        stroke = 53 * (y - 0.176 * d + 0.047 * d * d + 0.02 * x * np.sin(y * 13 + k))
        stroke += np.where(across < 0, 16, 146)

        def line(scale):
            t = stroke * scale
            return np.interp(t, np.arange(512), rng.random(512))

        window = line(0.72)
        fine = line(2.35)
        split = np.clip((line(0.21) - 0.725) * 4.45, 0, 1) ** 3
        across_limit = 1.047 - 0.23 * (1 - window) - 0.123 * (1 - fine) - 0.35 * split
        along_limit = (
            0.978
            - 0.192 * d * d
            - 0.121 * rng.random((1, 128))
            - 0.082 * (1 - fine)
            + 0.02 * np.cos(x * 37 + 2 * k)
        )
        a = (
            np.clip((along_limit - y) * 24, 0, 1)
            * np.clip((across_limit - d) * 18, 0, 1)
            * np.clip((y - 0.035) * 7, 0, 1)
        )
        intensity = 0.681 + 0.285 * fine + 0.219 * window + 0.19 * line(0.141)
        intensity *= 1 - 0.17 * np.exp(-440 * across**2)
        intensity *= 0.92 + 0.12 * np.sin(27 * x + 1.9 * np.sin(9 * y + 4 * k))
        col = (k % 4) * 128
        row = (k // 4) * 192
        tile = atlas[row : row + 192, col : col + 128]
        tile[:, :, :3] = np.minimum(1, intensity * 0.89)[:, :, None]
        tile[:, :, 3] = a
    return atlas
