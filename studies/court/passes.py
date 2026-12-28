"""Steep, nested granite ridges in metres and distant conifer stands."""

from functools import lru_cache

import cv2
import numpy as np

from loom import Loom, xyz, angles, material, tau, unit, delta
from swatches import maps

SUN = unit(np.array([0.558, 0.329, -0.762]))


@lru_cache(None)
def bed(seed):
    return np.random.default_rng(seed).standard_normal((256, 256), dtype="f")


def field(x, z, k, s):
    return cv2.remap(
        bed(s), np.float32(x / k), np.float32(z / k), cv2.INTER_CUBIC, borderMode=cv2.BORDER_WRAP
    )


def ramp(x):
    x = np.clip(x, 0, 1)
    return x * x * (3 - 2 * x)


def bias(a, b, w):
    return np.exp((np.cos(a - b) - 1) * 2 / w**2)


def heights(a, r):
    # Draw the relief in rings of increasing baseline length. Change
    # scale in proportion to sampling pitch, retaining a common silhouette
    # at the seam. Keep three saddle points between the taller peaks.
    x = r * np.sin(a)
    z = r * np.cos(a)
    q = np.log(r) * 53
    u = q + 2.1 * field(x, z, 9, 75)
    w = np.sin(a) * q + 6 * field(x, z, 23, 6)

    def noise(k, i):
        return field(x / r * 254 + 0.43 * u, z / r * 254 - 0.27 * w, k, i)

    rough = 0.64 * noise(11, 42) + 0.39 * noise(7, 8) + 0.18 * noise(3.0, 215)
    broad = field(x, z, 28, 71)
    fold = 1.0 - np.abs(noise(15, 35) + 0.33 * noise(7.8, 84))
    ledges = np.maximum(0.0, fold - 0.32) ** 2 * 6.0 - 1.1
    drop = -4.8 - 8.2 * ramp((r - 17.0) / 15)
    near = -2.6 + field(x, z, 7, 2) * 1.66 + field(x, z, 2, 58) * 0.62
    near += 1.88 * bias(a, -0.42, 0.68) + 1.74 * bias(a, 3.97, 0.62)
    floor = near * (1.0 - ramp((r - 11) / 18.0)) + drop * ramp((r - 11) / 18.0)
    floor = np.minimum(floor, 0.84)

    def ridge(d, b, h):
        gap = (r - d) / b
        shape = ramp(1.0 - np.abs(gap) ** 1.24)
        return drop + shape * (h - drop)

    inner = ridge(
        56 + 6 * np.sin(a * 6) + 3 * rough,
        26,
        1.7
        + 4.68 * np.sin(a * 5 + 0.48)
        + 3.255 * np.cos(a * 7.0 + 0.63 * np.sin(2 * a))
        + 3.3 * rough
        + 2 * broad
        + ledges,
    )
    central = 8.0 + 6.0 * np.cos(8 * a + 0.19) + 2.9 * np.sin(13 * a + 1.02) + 3.0 * broad
    central += 9.0 * bias(a, 1.454, 0.12) + 6.0 * bias(a, -1.78, 0.22)
    peaks = ridge(
        102.0 + 9.4 * np.sin(a * 3) + 7.0 * broad, 38, central + 6.0 * rough + 1.58 * ledges
    )
    far = ridge(
        181.0 + 13 * np.sin(a * 5) + 7.0 * broad,
        57.0,
        27 + 5.8 * np.cos(a * 14) + 8 * broad + 7.7 * rough + 3 * ledges,
    )
    return np.maximum.reduce([floor, inner, peaks, far])


def grid():
    az = angles(576)
    distances = np.geomspace(9.16, 262.0, 149)
    a, r = np.meshgrid(az, distances)
    height = heights(a, r)
    # Smooth the narrow spikes at a distance, then restore a small amount
    # of high-frequency erosion. The duplicate seam has periodic samples.
    extended = np.pad(height[:, :-1], ((0, 0), (8, 9)), mode="wrap")
    rounded = cv2.GaussianBlur(extended, (13, 5), 1.56, sigmaY=0.69)[:, 8:-8]
    height = height * 0.24 + rounded * 0.76
    height -= 1.28 * ramp((r - 14.0) / 18.0)
    # Seat the terrace rim in the terrain without hills breaking through the cap.
    height -= np.maximum(height + 0.53, 0) * (1 - ramp((r - 9.7) / 1.9))
    assert height[0].max() < -0.50 and height.max() > 30
    p = xyz(np.sin(a) * r, height, np.cos(a) * r)
    # Angular tangent points right at angle zero. Cross outward with
    # tangent to obtain the upward normal.
    normal = unit(np.cross(delta(p, 0, False), delta(p, 1, True)))
    return p, normal, distances


def lookup(a, x, z):
    u = np.mod(np.arctan2(x, z) / tau, 1) * (a.shape[1] - 1)
    v = np.log(np.hypot(x, z) / 9.16) / np.log(262.0 / 9.16) * (a.shape[0] - 1)
    return cv2.remap(
        np.float32(a),
        np.float32(u),
        np.float32(v),
        cv2.INTER_LINEAR,
        borderMode=cv2.BORDER_REPLICATE,
    )


def exposure(p):
    x, y, z = p.transpose(2, 0, 1)
    visibility = np.ones_like(y)
    for a in np.geomspace(0.9, 90.0, 18):
        dx, dz = x + SUN[0] * a, z + SUN[2] * a
        h = lookup(y, dx, dz)
        line = (y + a * SUN[1] - h) / (a * 0.12)
        layer = ramp(line + 0.5)
        visibility = np.where(np.hypot(dx, dz) > 9.32, np.minimum(layer, visibility), visibility)
    return visibility


def conifers():
    # A panel contains the needle sprays of a distant tree. Brightness varies
    # along the branch. Two independently rotated fins meet at the trunk.
    rng = np.random.default_rng(1803)
    w, h = 512, 884
    atlas = np.zeros((h, w * 4, 4), "B")
    for t in range(4):
        pic = np.zeros((h, w, 4), "B")

        def pair(x, y):
            return (int(x), int(y))

        def line(a, b, col, width=1):
            v = int(np.clip(col, 12, 242))
            cv2.line(pic, pair(*a), pair(*b), (v, v, v, 255), int(width), cv2.LINE_AA)

        def limb(y):
            return w * 0.5 + 9 * np.sin(t + 0.009 * y) + 6 * np.sin(0.014 * y)

        for y in range(11, h - 1, 7):
            line((limb(y), y), (limb(y + 7), y + 7), 67, 1 + 13 * y / h)
        for y in np.linspace(h * rng.uniform(0.64, 0.86), 19, 133):
            slope = rng.uniform(-0.36, 0.31) + 0.33 * y / h
            length = (
                rng.uniform(0.31, 1.0) * (w * 0.461) * (0.029 + 1.82 * y / h - 0.88 * (y / h) ** 1.7)
            )
            sign = rng.choice([-1, 1])
            facing = rng.uniform(0.66, 1)
            p = np.array([limb(y), y])
            b = p + np.array([sign * length, length * slope])
            line(p, b, 87, 3)
            for u in np.linspace(0.07, 1, 16):
                m = p * (1 - u) + b * u
                bow = 17 * np.sin(u * np.pi)
                m[1] += bow
                for j in [-1, 1]:
                    amp = rng.uniform(0.13, 0.285) * (length + 11.0) * (1.155 - u * 0.66)
                    dx = sign * amp * rng.uniform(0.5, 1.14)
                    dy = amp * rng.uniform(0.37, 1.04) * j - amp * 0.25
                    end = m + np.array([dx, dy])
                    value = (87 + 55 * u + 43 * rng.random() - j * 18) * facing
                    line(m, end, value, 2)
                    for k in range(9):
                        f = k / 9
                        a = m * (1 - f) + end * f
                        d = amp * rng.uniform(0.13, 0.52)
                        q = a + [sign * d, d * rng.uniform(-1.0, 1.0) - 0.35 * d]
                        line(a, q, value + rng.uniform(-24, 22), 1 + int(amp > 12))
        alpha = pic[:, :, 3].astype("f")
        gray = pic[:, :, 1].astype("f") / np.maximum(0.2, alpha)
        gray[alpha < 26] = 0.52
        pic[:, :, :3] = np.clip((gray * 255)[:, :, None], 0, 255).astype("B")
        atlas[:, t * w : (t + 1) * w] = pic
    data = cv2.resize(atlas, (1536, 663), interpolation=cv2.INTER_AREA).astype("f") / 255
    data[:, :, 3] = np.clip((data[:, :, 3] * 1.61) ** 0.68, 0, 1)
    maps.save("fir", data, quality=81)


def forest(p, n, light):
    rng = np.random.default_rng(19444)
    # Sample a log distribution so distant slopes can keep a broken edge
    # without one model per distant tree.
    m = 15900
    a = rng.uniform(0, tau, m)
    r = np.exp(rng.uniform(np.log(21.0), np.log(143.0), m))
    u = a / tau * (p.shape[1] - 1)
    v = np.log(r / 9.16) / np.log(262.0 / 9.16) * (p.shape[0] - 1)
    x0, z0 = np.int32(u), np.int32(v)
    u -= x0
    v -= z0

    # Interpolate in the same triangles as the drawn grid. Sampling the
    # bilinear height instead would leave tree bases clear of steep slopes.
    def sample(values):
        split = np.maximum(u + v - 1.0, 0.0)
        return (
            values[z0, x0] * np.maximum(1.0 - u - v, 0.0)
            + values[z0 + 1, x0 + 1] * split
            + values[z0, x0 + 1] * (u - split)
            + values[z0 + 1, x0] * (v - split)
        )

    x, h, z = [sample(p[:, :, i]) for i in range(3)]
    tilt = sample(n[:, :, 1])
    cast = sample(light)
    stand = (h > -7.0) & (tilt > 0.39) & (r > 31)
    x, z, r, h, cast = [v[stand] for v in (x, z, r, h, cast)]
    count = len(r)
    print("evergreens", count)
    height = rng.uniform(1.87, 4.921, count) * np.clip((r / 65) ** 0.57, 0.79, 1.35)
    h -= 0.42
    green = rng.random(count)
    tone = np.array([38, 64, 58]) + np.array([15, 8, -11]) * green[:, None]
    red = rng.random(count) < 0.082
    tone[red] = np.array([98, 56, 29]) + np.array([32, 19, -4]) * green[red, None]
    code = rng.integers(4, size=count)
    uv0 = np.stack(
        [(code + 0.002) * 0.25, (code + 0.998) * 0.25, (code + 0.002) * 0.25, (code + 0.998) * 0.25],
        1,
    )
    uv1 = np.zeros_like(uv0)
    uv1[:, :2] = 1
    uv = np.stack((uv0, uv1), 2) * 2000
    sites = Loom()
    rot = rng.uniform(0, tau, count)
    for i in range(2):
        a = rot + i * tau * 0.25
        offset = xyz(np.cos(a), 0, np.sin(a)) * height[:, None] * 0.27
        q = (
            xyz(x, h, z)[:, None, :]
            + offset[:, None, :] * np.array([-1.0, 1.0, -1.0, 1.0])[None, :, None]
        )
        q[:, 2:, 1] += height[:, None]
        col = tone[:, None, :] * np.array([0.6, 0.6, 1.16, 1.16])[None, :, None]
        f = (np.arange(count)[:, None, None] * 4 + np.array([[0, 1, 2], [1, 3, 2]])).reshape(-1, 3)
        norm = unit(np.broadcast_to(xyz(-np.sin(a), 0.45, np.cos(a))[:, None, :], q.shape))
        sites.add(q * 1000, f, norm, material("ffffff", 2), uv, color=col)
        sites.layers[-1][3]["props"][:, 1] = np.repeat(np.rint(255 * cast), 4)
    sites.save("conifers", pitch=0.19)


def relief():
    p, n, r = grid()
    lit = exposure(p)
    x, y, z = p.transpose(2, 0, 1)
    soil = field(x, z, 4, 73)
    deep = np.clip(ramp((n[:, :, 1] - 0.34) * 2.46) + 0.25 * soil, 0, 1)
    grey = np.array([97.0, 105, 110]) + np.stack([soil * 8, soil * 9, soil * 11], 2)
    tone = np.array([44.0, 63.0, 53.0]) + field(x, z, 10, 175)[:, :, None] * np.array(
        [18.0, 10.0, 3.0]
    )
    c = grey + (tone - grey) * deep[:, :, None]
    site = Loom()
    site.grid(
        1000 * p,
        material("ffffff", 1),
        normal=-n,
        flip=True,
        color=c,
        uv=np.zeros(p.shape[:2] + (2,)),
    )
    attr = site.layers[-1][3]
    attr["props"][:, 1] = np.rint(lit.flatten() * 255)
    attr["props"][:, 3] = np.rint(deep.flatten() * 255)
    site.save("granite-pass", pitch=0.12)
    forest(p, n, lit)


if __name__ == "__main__":
    relief()
    conifers()
