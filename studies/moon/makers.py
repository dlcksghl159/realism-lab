"""Props on the board. Dimensions come from gameplay, in centimetres."""

import numpy as np
from foundry import (
    T,
    H,
    X,
    Y,
    Z,
    AXIS,
    rot,
    ring,
    spin,
    style,
    tint,
    norm,
    compass,
    bezier,
    quad,
    GOLD,
    LIGHT,
    DULL,
    WORN,
    BRASS,
    BRONZE,
    CARBON,
    STEEL,
    BLUE,
    BLACK,
    AQUA,
    NIGHT,
    TOOL,
    INK,
    PUNCH,
    LEATHER,
    BURGUNDY,
    CANVAS,
    PEARL,
    CLOTH,
    VERMILION,
    JADER,
    WENGE,
    EBONY,
    SANDAL,
    NAVY,
    IVORY,
    LIMESTONE,
    SHELL,
    RUBY,
    DAWN,
    FIRE,
    VELLUM,
    PAPER,
    CRYSTAL,
    SHADE,
    WICK,
)
from vault import BOARD


def block(s, name):
    x, z, u, v = BOARD["covers"][name]
    return s.component(name, [(x + u) * 0.5, 0, (z + v) * 0.5]), u - x, v - z


def binding(s, w, d, h, cloth, title=True):
    # Boards, gilded corners, weathered sections and the dark headband.
    f = 0.113
    for y in [0, h - f]:
        s.solid(w, d, y, f, cloth, 0.042, step=1.7, repeat=14)
    for i in range(13):
        a = (h - f * 2) / 13
        ww = w - s.rand.uniform(0.17, 0.31)
        dd = d - s.rand.uniform(0.20, 0.39)
        mat = tint(VELLUM, s.rand.uniform(0.71, 1.01))
        s.solid(ww, dd, f + i * a, a, mat, 0.0, z=-0.026, repeat=5)
    s.solid(
        w - 0.072, 0.313, f, h - f * 2, tint(cloth, 0.9), 0.079, z=0.182 - d * 0.5, step=1.5, repeat=4
    )
    s.oval([0, h * 0.5, -d * 0.5 + 0.25], [w * 0.499, h * 0.492, 0.286], cloth, 32, 6, exponent=0.45)
    for x in (-1, 1):
        for shift in (0.82, 1.18):
            s.box(
                [(w * 0.5 - shift) * x, h * 0.5, -d * 0.5 + 0.12],
                [0.109, h * 0.998, 0.375],
                tint(cloth, 1.17),
                0.04,
            )
        for z in (-1, 1):
            s.box(
                [(w * 0.5 - 0.363) * x, h - 0.042, (d * 0.5 - 0.13) * z],
                [0.78, 0.141, 0.30],
                DULL,
                0.034,
            )
            s.box(
                [(w * 0.5 - 0.134) * x, h - 0.043, (d * 0.5 - 0.377) * z],
                [0.28, 0.15, 0.67],
                DULL,
                0.03,
            )
            s.stud(np.array([(w * 0.5 - 0.159) * x, h + 0.037, (d * 0.5 - 0.13) * z]), 0.058)
    s.border(w - 0.518, d - 0.542, h, 0.044, 0.012, DULL)
    s.border(w - 0.749, d - 0.761, h, 0.019, 0.012, BRASS)
    for i in (-1, 1):
        x = (w * 0.5 - 0.97) * i
        for z in (-1, 1):
            p = np.array([x, h + 0.013, z * (d * 0.5 - 0.82)])
            s.rivet(p, 0.106, LIGHT, n=8)
            s.loop(p, 0.21, 0.022, Y, BRASS, 12, 4)
    if title:
        r = min(d, w) * 0.326
        s.face([0, h + 0.01, 0], r, "193447", 22, 36)
        s.loop([0, h + 0.025, 0], r, 0.781 * 0.083, Y, DULL, 36, 6)
        s.scroll([0, h + 0.034, 0], 0.604 * r, 0.32, 6)
        for i in (-1, 1):
            a = np.array([1.24 * r * i, h + 0.01, 0])
            b = X * i * (w * 0.45 - 1.24 * r - 0.33)
            s.tube([a, a + b], 0.026, BRASS, 5, ref=Y)
            for k in range(7):
                t = a + b * (0.17 + 0.107 * k)
                d0 = 0.085 if k != 3 else 0.22
                s.rivet(t, d0, GOLD, n=8)


def lacquer(s, w, d, h):
    s.solid(w - 0.13, d - 0.13, 0.02, h - 0.59, INK, 0.15, step=1, segments=2)
    s.solid(w, d, 0.0, 0.23, SANDAL, 0.06, step=1)
    s.solid(w, d, 0.21, 0.132, BRONZE, 0.04)
    s.solid(w, d, h - 0.6, 0.089, WORN, 0.015)
    s.solid(
        w - 0.035, d - 0.036, h - 0.517, 0.517, style("13262c", 2, 0.19), 0.148, step=0.96, segments=2
    )
    s.border(w - 0.41, d - 0.41, h, 0.026, 0.013, LIGHT)
    s.border(w - 0.53, d - 0.53, h, 0.031, 0.014, SHELL[4])
    s.border(w - 0.84, d - 0.84, h, 0.014, 0.015, BRASS)
    for side in (-1, 1):
        for sign in (-1, 1):
            u, v = side * (w * 0.5 - 0.19), sign * (d * 0.5 - 0.196)
            for y in (0.323, h - 0.887):
                s.box([u, y, v], [0.34, 0.64, 0.36], DULL, 0.06)
                s.screw([u, y, sign * d * 0.503], 0.076, Z * sign, BLUE, 0.52, 8)
        for off in (0.81, 2.28, 3.74):
            s.gem(np.array([side * (w * 0.5 - 0.576), h, off]), 0.067, 0.049)
            s.gem(np.array([side * (w * 0.5 - 0.576), h, -off]), 0.067, 0.049)
    # A meandering stem laid into two strands of metal with individual shell chips.
    for i in range(3):
        a = T * i / 3
        t = np.linspace(0.0, 1.0, 45)
        path = np.stack(
            [1.05 * np.sin(t * T + 0.3) + 0.107 * i, np.full_like(t, h + 0.018), (t - 0.5) * (d - 1.5)],
            1,
        )
        s.tube(path, 0.021 if i == 1 else 0.0125, BRASS if i != 1 else LIGHT, 5, ref=Y)
    for j in range(13):
        t = (j + 0.7) / 14
        k = np.sin(T * t + 0.3)
        point = np.array([k * 1.05 + 0.104, h + 0.031, (t - 0.5) * (d - 1.5)])
        side = -1 if k > 0.04 else 1
        end = point + [side * (1.2 + 0.41 * np.cos(j * 2.9)), 0.002, 0.33 * np.cos(j)]
        mid = (point + end) * 0.5
        mid[2] += 0.28 if j % 2 else -0.28
        s.tube(quad(point, mid, end, 10), 0.015, DULL, 5, ref=Y)
        if j % 3 == 1:
            s.scroll(end, 0.77 + 0.086 * np.cos(j), j * 0.63, 5)
        else:
            s.leaf(point, end, 0.224, SHELL[(j * 5) % len(SHELL)])
            s.leaf(point, point + [side * 0.62, 0.001, 0.437], 0.108, SHELL[(j + 1) % len(SHELL)])
    p = Z * (d * 0.5 - 0.045) + Y * (h - 0.77)
    s.box(p, [1.05, 1.28, 0.106], BRONZE, 0.045)
    s.box(p + Z * 0.057, [0.9, 1.14, 0.124], GOLD, 0.052)
    s.box(p + Z * 0.127, [0.55, 0.876, 0.086], WORN, 0.032)
    s.rod(p - X * 0.499 + 0.144 * Z + 0.381 * Y, p + X * 0.499 + 0.144 * Z + 0.381 * Y, 0.074, LIGHT, 8)
    s.jewel(p + Z * 0.211, 0.19, RUBY, Z)
    for sign in (-1, 1):
        s.rod(
            p - 0.35 * Y + 0.13 * Z + X * sign * 0.22,
            p + 0.32 * Y + 0.13 * Z + X * sign * 0.22,
            0.045,
            LIGHT,
            7,
        )


def tray(s, w, d, h):
    s.solid(w, d, 0.0, 0.301, SANDAL, 0.093, step=0.82)
    s.border(w, d, 0.27, 0.295, h - 0.27, WENGE, 0.081)
    s.border(w, d, h - 0.1, 0.306, 0.111, DULL, 0.038)
    s.solid(w - 0.52, d - 0.52, 0.28, 0.31, CANVAS, 0.087, step=0.79, repeat=6)
    for x in [-1.98, 2.59]:
        s.solid(0.181, d - 0.52, 0.312, h - 0.518, SANDAL, 0.046, x=x)
    for i, (x, r) in enumerate([(-4.0, 1.56), (0.26, 1.88), (4.12, 1.13)]):
        with s.frame([x, 0.606, 0.27 * (i - 1)], rot(y=0.91 * i + 0.05)):
            tooth = 19 + i * 3
            module = 2 * r / (tooth + 2)
            mat = [BRASS, STEEL, GOLD][i]
            s.cog(Y * 0.131, tooth, module, 0.228, 0.21, mat, r * 0.629, 5 + i, 0.51)
            s.washer([0, 0.29, 0], 0.307, 0.154, 0.264, BRONZE, 24, b=0.043)
            if i == 2:
                s.rod(-X * 0.62 - Z * 1.67, X * 0.64 - Z * 1.33, 0.081, STEEL, 9, 0.024)
                for j in range(5):
                    s.disc(
                        X * (-0.59 + j * 0.093) + Y * 0.058 - Z * (1.66 - j * 0.02),
                        0.145,
                        0.063,
                        DULL,
                        10,
                        X,
                    )
            for j in range(5):
                p = ring(T * j / 5, r * 0.77, 0.26)
                s.rivet(p, 0.058, LIGHT if i == 1 else TOOL, n=7)
    for j in range(4):
        p = np.array([5.343, 0.702, -1.58 + j * 0.61])
        s.screw(p, 0.187, Y, BRASS, j * 1.88, 10)
    for z in (-1, 1):
        for x in (-1, 1):
            p = Z * z * (d * 0.5 - 0.166) + X * x * (w * 0.5 - 0.166) + Y * (h + 0.01)
            s.screw(p, 0.102, Y, BLUE, 0.62, 9)
    for shift, sign in [(-5, 1), (1, -1)]:
        p = X * shift + Z * sign * d * 0.5 + Y * (h * 0.6)
        s.box(p, [1.4, 0.51, 0.06], BRONZE, 0.02)
        s.box(p + Z * sign * 0.036, [1.29, 0.394, 0.045], VELLUM)


def main(s):
    root, w, d = block(s, "almanac")
    with root:
        binding(s, w, d, 1.91, LEATHER)
        for x in (-4.1, 3.24):
            s.solid(0.487, 0.84, 0.74, 0.044, CLOTH, x=x, z=d * 0.5 - 0.402)
            s.solid(0.487, 0.05, 0.126, 0.63, CLOTH, 0.021, x=x, z=d * 0.5 - 0.009)
    root, w, d = block(s, "trays")
    with root:
        tray(s, w, d, 1.87)
    root, w, d = block(s, "box")
    with root:
        with s.frame([0, 0, -0.084]):
            lacquer(s, w, d - 0.225, 2.776)
