"""Make original color and alpha atlases for the PBR transfer. Coordinates
are in glTF image order. Source colors are display RGB, vertex colors linear.
"""

from io import BytesIO
import numpy as np
from PIL import Image

GRID = 128
PAD = 5
WIDTH = GRID * 8
HEIGHT = GRID * 16


def smooth(a, b, x):
    z = np.clip((x - a) / (b - a), 0, 1)
    return z * z * (3 - 2 * z)


def hash1(x):
    a = np.mod(x * 0.1031, 1)
    b = np.mod(x * 0.1030, 1)
    c = np.mod(x * 0.0973, 1)
    u = a * (b + 33.33) + b * (c + 33.33) + c * (a + 33.33)
    return np.mod((a + b + 2 * u) * (c + u), 1)


def noise(x):
    i = np.floor(x)
    blend = smooth(0, 1, x - i)
    return hash1(i) * (1 - blend) + hash1(i + 1) * blend


def png(a):
    f = BytesIO()
    Image.fromarray(np.rint(255 * np.clip(a, 0, 1)).astype("uint8")).save(
        f, "PNG", compress_level=7
    )
    return f.getvalue()


def coords(w, h, pad=0):
    t, u = np.mgrid[:h, :w]
    return [(a - pad) / (n - 1 - 2 * pad) for a, n in [(u, w), (t, h)]]


def vane(kind, rnd):
    long = kind == 3
    u, b = coords(GRID, GRID * (4 if long else 1), PAD)
    a = u * 2 - 1
    x = abs(a)
    s = (
        (b - 0.22 * x + 0.075 * x * x + 0.03 * np.sin(11 * b + rnd * 6.28) * x)
        * (98 if long else 26)
        + 1034.25 * rnd
        + np.where(a > 0, 0, 414.0)
    )
    tooth = noise(s)
    stem = noise(s * 0.29 + 224)
    fuzz = smooth(0.15, 1, x)
    line = hash1(np.floor(s * 2.25))
    tip = 1 - (0.11 if long else 0.21) * x * x
    edge = 1 - (0.11 if long else 0.29) * smooth(0, 0.7, 1 - b)
    gap = np.clip((hash1(np.floor(s)) - 0.82) * 5.5, 0, 1) ** 3
    inside = (b <= tip - 0.075 * (1 - line) * (0.25 if long else 0.85)) & (
        x <= edge - fuzz * ((0.1 if long else 0.23) * (1 - tooth) + 0.18 * gap)
    )
    hair = noise(10 * (a + 0.09 * np.sin(b * 4 + rnd * 4) * (1 - x)) + 57 * rnd)
    light = (
        (0.941 + 0.127 * stem + 0.31 * (tooth - 0.5) + 0.155 * (line - 0.5))
        * (0.991 + 0.28 * (hair - 0.5))
        * (1 - 0.13 * fuzz)
    )
    root = 0.86 + 0.14 * smooth(0, 0.82, b)
    color = np.broadcast_to((root / 1.23)[:, :, None], (*b.shape, 3)).copy()
    if kind == 5:
        color = (root * (0.51 + 0.47 * stem))[:, :, None] * np.array(
            [0.042, 0.253, 0.31]
        )
        spot = 1 - smooth(
            0.36, 1.08, np.hypot(a * 0.92, (b - 0.74) * 4.8) + 0.4 * (tooth - 0.5)
        )
        color += spot[:, :, None] * (
            np.array([0.012, 0.51, 0.66])
            + rnd * np.array([0.278, 0.258, 0.258])
            - color
        )
    elif kind == 4:
        color = root[:, :, None] * np.array([0.072, 0.43, 0.49])
        spot = 1 - smooth(
            0.18, 0.45, np.hypot(a * 1.38, (b - 0.75) * 3.4) + 0.23 * (tooth - 0.5)
        )
        color += (spot * smooth(0.01, 0.6, rnd) * 0.76)[:, :, None] * (
            np.array([0.37, 0.83, 0.93]) - color
        )
    elif long:
        v = (
            (1 - 0.68 * smooth(0.54, 0.98, x))
            * (1 - 0.49 * smooth(0.89, 0.968, b))
            * (1 + 0.08 * np.sign(a))
        )
        color *= v[:, :, None]
        color *= (1 - 0.32 * (1 - smooth(0.012, 0.046, x)))[:, :, None]
    return np.dstack([color * light[:, :, None], inside])


def atlas():
    img = np.ones((HEIGHT, WIDTH, 4), dtype="f")
    for kind, row, number in [(5, 0, 32), (3, 4, 16), (1, 12, 24), (4, 15, 7)]:
        for j in range(number):
            x = (j % 8) * GRID
            y = (row + (j // 8) * (4 if kind == 3 else 1)) * GRID
            tile = vane(kind, (j + 0.5) / number)
            img[y : y + len(tile), x : x + GRID] = tile
    return png(img)


def cornea():
    u, r = coords(512, 128)
    iris = smooth(0.62, 0.79, r) * (1 - smooth(0.79, 0.98, r))
    burst = 0.48 + 0.52 * noise(u * 134 + 4 * r) + 0.14 * noise(u * 380 - 8 * r)
    return png(
        np.array([0.012, 0.015, 0.018])
        + (iris * burst)[:, :, None] * np.array([0.216, 0.096, 0.043])
    )


def beak():
    u, b = coords(512, 512)
    ridge = np.sin(u * 2 * np.pi)
    line = noise(ridge * 32 + 1.31 * np.sin(8 * b) + 0.42 * np.sin(30 * b))
    fine = noise(
        159 * ridge + 2.35 * np.sin(22 * b + ridge * 0.41) + 0.21 * np.sin(128 * b)
    )
    light = (0.62 + 0.65 * line + 0.25 * (fine - 0.5)) * (
        0.885 + 0.21 * noise(95 * (u * 2 - 1) + np.sin(b * 5))
    )
    rgb = light[:, :, None] * (
        np.array([0.79, 0.77, 0.90]) + ridge[:, :, None] * np.array([-0.05, 0.1, 0.1])
    )
    rgb += (
        0.105
        * (1 - smooth(0.022, 0.084, abs(ridge - 0.048)))[:, :, None]
        * (1 - b[:, :, None])
    )
    axis = ridge - 0.484 - 0.59 * (b - 0.214)
    slit = np.hypot((b - 0.214) * 15.5, axis * 13)
    upper = rgb * (0.057 + 0.943 * smooth(0.66, 1.19, slit))[:, :, None]
    # The bill and eyelid surrounds share a local parameterization.
    return png(
        np.vstack([upper, rgb, np.full_like(rgb, 0.92), np.full_like(rgb, 0.92)])
    )


def plumage(src, name):
    typ, rnd, blue, shade = src.attr(name, "ink").astype(float).T
    color = src.attr(name, "color").astype(float)
    uv = src.attr(name, "uv").astype(float)
    kind = typ.astype(int) % 10
    regions = np.full(len(kind), "Down", dtype="<U12")
    if name == "legs":
        regions[:] = "Tarsi"
    if name == "blink":
        regions[:] = "Membrane"
    if name == "head":
        bill = kind == 6
        regions[bill] = "Bill"
        slot = np.where(
            abs(rnd - 0.77) < 0.001, 0, np.where(abs(rnd - 0.2) < 0.001, 1, 2)
        )
        uv[bill, 1] = (slot[bill] + np.clip(uv[bill, 1], 0.001, 0.999)) / 4
        mask = kind == 8
        regions[mask] = "Iris"
        color[mask] = 1
    use = np.isin(kind, [1, 3, 4, 5]) | (typ == 10)
    regions[use] = "Plumage"
    x = np.full(len(kind), 7.0)
    y = np.full(len(kind), 15.0)
    for k, row, count in [(5, 0, 32), (3, 4, 16), (1, 12, 24), (4, 15, 7)]:
        f = kind == k
        j = np.minimum(np.floor(rnd[f] * count), count - 1)
        x[f] = j % 8
        y[f] = row + (j // 8) * (4 if k == 3 else 1)
        if k == 5:
            color[f] = (0.23 + 0.77 * np.clip(blue[f] - 1, 0, 1))[:, None] ** 0.53
            color[f] *= np.array([0.90, 0.99, 1.0])
        elif k == 4:
            color[f] = 0.97
        else:
            color[f] *= 1.23
    h = np.where(kind == 3, 4 * GRID, GRID)
    uv[use, 0] = (x[use] * GRID + PAD + 0.5 + uv[use, 0] * (GRID - 1 - 2 * PAD)) / WIDTH
    uv[use, 1] = (
        y[use] * GRID + PAD + 0.5 + uv[use, 1] * (h[use] - 1 - 2 * PAD)
    ) / HEIGHT
    color[typ == 21] *= np.array([1.16, 1.13, 0.88])
    # Approximate structural color at one view. No view-dependent tint in core PBR.
    shift = np.minimum(1, blue)
    color *= 1 + shift[:, None] * np.array([-0.055, 0.026, 0.102])
    if name == "body":
        shade *= 1 - 0.46 * src.attr(name, "contact").ravel()
    color = np.clip(color, 0, 1)
    linear = np.where(color <= 0.04045, color / 12.92, ((color + 0.055) / 1.055) ** 2.4)
    linear *= shade[:, None]
    rgb = np.rint(np.clip(np.c_[linear, np.ones(len(color))], 0, 1) * 65535).astype(
        "<u2"
    )
    return regions, rgb, uv
