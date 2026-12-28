"""Grow and light six conifers. Render the same branches as one or three depth layers."""

from math import pi, sin, cos
import numpy as np
from numba import njit
from PIL import Image
from scipy.ndimage import distance_transform_edt
from kit import ART, X, Y, Z, norm, T

W, H = 176, 384
SCALE = 352.0
LAYERS = [(-1.0, 1.0), (-1.0, -0.036), (-0.036, 0.036), (0.036, 1.0)]
# Estimated horizontal extent of one pixel in the orthographic frame.
PITCH = 1.0 / SCALE
SUN_Y = 0.32820727


def grow(seed, stem, crown, layers, sag, lean):
    rng = np.random.default_rng(seed)
    u = rng.uniform
    tip = np.array([lean, 1.0, u(-0.023, 0.023)])
    axis = lambda y: (
        Y * y + (tip - Y) * y**2.4 + X * 0.005 * (sin(y * 11 + seed) - sin(seed)) * y
    )
    wood = []
    branches = []

    def line(a, b, r, light):
        n = max(3, int(np.linalg.norm(a - b) * 891))
        wood.append(
            np.column_stack(
                [np.linspace(a, b, n), np.linspace(*r, n), np.full(n, light)]
            )
        )

    for v in np.arange(0.0, 1.0, 0.025):
        line(
            axis(v),
            axis(v + 0.025),
            (0.0108 * (1.0 - v * 0.96), 0.0108 * (1.0 - (v + 0.025) * 0.96)),
            -0.55,
        )
    q = u(0.0, T)
    for i in range(layers):
        v = 0.057 + 0.928 * (i + u(-0.29, 0.29)) / layers
        t = max(0, (v - stem) / (1.0 - stem))
        fullness = (1.0 - t) ** 0.73 * (
            0.67 + 0.33 * np.sin(min(t * 3.08, 1.0) * pi / 2)
        )
        r = crown * fullness * u(0.78, 1.12)
        n = int(rng.integers(3, 7))
        q += 2.40 + u(-0.23, 0.23)
        offset = axis(v)
        for j in range(n):
            if u() < 0.06:
                continue
            a = q + T * (j + u(-0.29, 0.29)) / n
            arm = np.array([sin(a), 0.0, cos(a)])
            cross = np.array([-arm[2], 0.0, arm[0]])
            length = r * u(0.68, 1.094)
            if v < stem:
                if u() < 0.78:
                    continue
                length *= u(0.13, 0.52)
            droop = length * (sag * (1.0 - t) - t * 0.8 + u(-0.23, 0.19))
            rise = length * u(0.12, 0.47)
            bias = u(-0.18, 0.18)

            def at(k):
                return (
                    offset
                    + length * (arm * k + cross * bias * k * k)
                    + Y * (rise * k**3 - droop * k)
                )

            thick = length * 0.013
            for k in range(5):
                line(
                    at(k * 0.2),
                    at((k + 1) * 0.2),
                    (
                        thick * (1.0 - k * 0.2) + 0.0006,
                        thick * (0.8 - k * 0.2) + 0.0005,
                    ),
                    -0.38,
                )
            if v < stem:
                continue
            color = u(0.66, 1.0)
            count = round(6 + length * 111)
            for k in range(count):
                sign = 2 * (k % 2) - 1
                h = 0.09 + 0.89 * (k + u(0, 1)) / count
                scale = 0.009 + length * (0.35 - 0.19 * h) * u(0.538, 1.356)
                heading = norm(
                    arm * (0.58 + 0.49 * h)
                    + cross * sign * u(0.63, 1.506)
                    + Y * u(-0.59, 0.55)
                )
                branches.append(
                    (
                        at(h),
                        heading * scale,
                        cross * scale,
                        arm * scale,
                        scale,
                        color * u(0.71, 1.16),
                    )
                )
    base, head, side, front, sc, c = (
        np.array([x[0] for x in branches]),
        *[np.array(k) for k in list(zip(*branches))[1:]],
    )
    m = 40
    n = len(sc) * m
    idx = np.repeat(np.arange(len(sc)), m)
    f = u(0.02, 1.0, (n, 1))
    size = sc[idx, None]
    twig = base[idx] + head[idx] * f
    k1 = u(-1.0, 1.0, (n, 1))
    k2 = u(-1.0, 1.0, (n, 1))
    twig += Y * (f * f * size * 0.254 - 0.35 * size * f)
    spread = 0.048 + 0.24 * (1.0 - f)
    tip = twig + side[idx] * k1 * spread + front[idx] * k2 * spread
    tip += Y * u(-0.438, 0.37, (n, 1)) * (1.0 - f * 0.61) * size
    shade = c[idx] * u(0.74, 1.18, n) * (0.88 + 0.25 * f.ravel())
    width = u(0.00065, 0.00272, n)
    leaves = np.column_stack([tip, width, shade])
    return np.vstack([*wood, leaves]).astype("f")


@njit
def render(cloud, axis, up, front, scale, w, h, cut0, cut1):
    # Orthographic splats sorted by the nearest sample of the actual branch.
    depth = np.full((h, w), -1.7, np.float32)
    hit = np.full((h, w), -1, np.int32)
    for i in range(len(cloud)):
        x, y, z, r, c = cloud[i]
        if not cut0 <= z < cut1:
            continue
        y -= 0.5
        a = (x * axis[0] + y * axis[1] + z * axis[2]) * scale + w * 0.5
        b = h * 0.5 - (x * up[0] + y * up[1] + z * up[2]) * scale
        d = x * front[0] + y * front[1] + z * front[2]
        size = max(0.64, r * scale)
        for t in range(max(0, int(b - size)), min(h, int(b + size) + 1)):
            for s in range(max(0, int(a - size)), min(w, int(a + size) + 1)):
                if (s + 0.5 - a) ** 2 + (t + 0.5 - b) ** 2 > size * size:
                    continue
                if d > depth[t, s]:
                    depth[t, s] = d
                    hit[t, s] = i
    return hit, depth


def illuminate(cloud, k):
    # The three directions share branch geometry and differ in self-shadow.
    x, y, z, r, c = cloud.T
    shadow = np.zeros(len(cloud), np.float32)
    for offset in [-0.113, 0, 0.113]:
        angle = k * pi * 0.5 + offset
        axis = np.asarray([cos(angle), 0, -sin(angle)])
        direction = (
            np.asarray([sin(angle), 0, cos(angle)]) * (1 - SUN_Y**2) ** 0.5 + SUN_Y * Y
        )
        up = np.cross(direction, axis)
        _, depth = render(cloud, axis, up, direction, 551.0, 360, 636, -1.0, 1.0)
        q = cloud[:, :3] - Y * 0.5
        ix = np.clip((q @ axis * 551.0 + 180).astype(int), 0, 359)
        iy = np.clip((318.0 - q @ up * 551.0).astype(int), 0, 635)
        dist = np.clip(depth[iy, ix] - q @ direction, 0, 1)
        attenuation = np.exp(-dist * 32.0)
        shadow += attenuation / 3.0
    h = 0.59 + 0.46 * y
    depth = np.minimum(np.hypot(x, z) * 12.0, 1.0)
    color = np.where(
        (c > 0)[:, None],
        np.array([0.032, 0.067, 0.045]),
        np.array([0.074, 0.055, 0.032]),
    )
    hue = 1.3 * np.abs(c) * h * (0.64 + 0.42 * depth)
    light = np.array([0.33, 0.55, 0.76]) + shadow[:, None] * np.array(
        [1.76, 1.286, 0.65]
    )
    linear = color * hue[:, None] * light
    return np.clip(linear ** (1 / 2.2), 0, 1)


def tile(hits, colors):
    a = hits >= 0
    rgba = np.column_stack(
        [colors[hits].reshape(-1, 3), a.ravel().astype(float)]
    ).reshape(*hits.shape, 4)
    rgba[:, :, :3] *= rgba[:, :, 3:]
    rgba = rgba.reshape(H, 2, W, 2, 4).mean((1, 3))
    mask = rgba[:, :, 3]
    rgb = rgba[:, :, :3] / np.maximum(mask[:, :, None], 1e-6)
    # Carry nearby branch colour beyond each silhouette into filtered texels.
    index = distance_transform_edt(
        mask == 0.0, return_indices=True, return_distances=False
    )
    rgba[:, :, :3] = rgb[index[0], index[1]]
    assert mask[:3].max() == 0 and mask[-3:].max() == 0
    assert mask[:, :2].max() == 0 and mask[:, -2:].max() == 0
    return np.uint8(np.round(255 * rgba))


def build():
    atlas = np.zeros((6 * H, 12 * W, 4), "u1")
    for i, params in enumerate(
        [
            (0.163, 0.162, 28, 0.51, 0.019),
            (0.258, 0.185, 29, 0.38, -0.018),
            (0.082, 0.143, 23, 0.66, -0.028),
            (0.316, 0.164, 32, 0.48, 0.013),
            (0.09, 0.192, 32, 0.55, -0.002),
            (0.39, 0.144, 35, 0.23, -0.039),
        ]
    ):
        cloud = grow(10871 + i, *params)
        print(i, len(cloud), flush=True)
        for j, cut in enumerate(LAYERS):
            hits, _ = render(cloud, X, Y, Z, SCALE * 2.0, W * 2, H * 2, *cut)
            for k in range(3):
                if not j:
                    if k == 0:
                        lights = []
                    lights.append(illuminate(cloud, k))
                col = k * 4 + j
                atlas[i * H : (i + 1) * H, col * W : (col + 1) * W] = tile(
                    hits, lights[k]
                )
    Image.fromarray(atlas).save(ART / "fir.png", compress_level=9)


if __name__ == "__main__":
    build()
