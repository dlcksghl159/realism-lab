"""Small objects to read at arm's length, outside the open lanes."""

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
from makers import block, binding


def blanket(s, w, d, h, cloth):
    s.solid(w - 0.23, d - 0.23, 0, h - 0.2, WENGE, 0.117, step=1.45, repeat=27)
    s.solid(w, d, 0, 0.172, BRONZE, 0.051)
    s.solid(w, d, h - 0.25, 0.198, EBONY, 0.066)
    s.border(w - 0.23, d - 0.23, h - 0.084, 0.11, 0.08, DULL)
    s.solid(w - 0.56, d - 0.56, h - 0.24, 0.24, cloth, 0.091, step=0.66, repeat=8.4)
    s.border(w - 0.954, d - 0.954, h, 0.033, 0.012, tint(cloth, 1.476))
    for i in [-1, 1]:
        for k in [-1, 1]:
            p = np.array([(w * 0.5 - 0.39) * i, h - 0.04, (d * 0.5 - 0.39) * k])
            s.box(p, [0.718, 0.156, 0.718], DULL, 0.04)
            s.screw(p + 0.091 * Y, 0.144, Y, BRONZE, k * 0.942, 10)


def chain(s, points):
    n = len(points)
    for i, (p, v) in enumerate(zip(points, np.gradient(points, axis=0))):
        axis = norm(v)
        a = norm(np.cross(axis, Y))
        c = norm(np.cross(a, axis))
        ang = (-1) ** i * 0.618 + i * 0.071
        pts = (
            p
            + axis * 0.203 * np.cos(np.linspace(0, T, 13))[:, None]
            + (a * np.cos(ang) + c * np.sin(ang)) * 0.139 * np.sin(np.linspace(0, T, 13))[:, None]
        )
        s.tube(pts, 0.043, GOLD if i % 3 else DULL, 5, ref=Y, closed=True)
    s.jewel(points[-1], 0.34, RUBY, n=12)


def fob_case(s, w, d):
    blanket(s, w, d, 1.282, BURGUNDY)
    with s.frame([-1.9, 1.27, 0.462], rot(y=-0.556)):
        s.fob([0, 0, 0], 2.807, 1.12)
    # Arc-length sampling keeps the chain connected at the turn.
    points = np.vstack(
        [
            bezier(
                [0.074, 1.878, -2.73],
                [1.74, 1.425, -3.992],
                [5.31, 1.52, -3.64],
                [5.218, 1.47, -1.652],
                70,
            ),
            bezier(
                [5.218, 1.47, -1.652],
                [5.079, 1.42, 0.986],
                [2.089, 1.435, -0.39],
                [1.888, 1.461, 1.638],
                70,
            )[1:],
            bezier(
                [1.888, 1.461, 1.638],
                [1.663, 1.449, 3.64],
                [4.028, 1.432, 3.967],
                [4.186, 1.495, 1.93],
                70,
            )[1:],
        ]
    )
    dist = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(points, axis=0), axis=1))])
    at = np.linspace(0, dist[-1], round(dist[-1] / 0.288) + 1)
    chain(s, np.column_stack([np.interp(at, dist, p) for p in points.T]))
    for r in (0.346, 0.594):
        s.loop([4.166, 1.348, 1.882], r, 0.054, Y, DULL, 16, 6)
    s.box([0.43, 0.713, -d * 0.5 + 0.1], [2.84, 0.651, 0.244], DULL, 0.061)
    s.box([0.43, 0.678, -d * 0.5 + 0.03], [2.328, 0.47, 0.132], BRASS, 0.057)


def caliper(s):
    # A brass Vernier scale with a fixed jaw at one end and a blued slide.
    s.box([0, 0.114, 0], [10.4, 0.228, 0.798], BRASS, 0.037, step=0.85)
    s.box([0.08, 0.219, -0.161], [9.975, 0.046, 0.154], WORN, 0.009)
    for i in range(94):
        x = i * 0.1 - 4.5
        length = 0.289 if i % 10 == 0 else 0.232 if i % 5 == 0 else 0.149
        s.box([x, 0.239, 0.349 - 0.5 * length], [0.02 if i % 5 else 0.041, 0.014, length], INK)
    for i, x in enumerate((-4.349, -1.179)):
        d = 1 - 2 * i
        s.box([x, 0.153, -1.328], [0.678, 0.293, 2.638], GOLD, 0.084)
        s.box([x + d * 0.19, 0.151, -2.928], [0.28, 0.238, 1.05], STEEL, 0.034)
        s.box([x, 0.149, 0.648], [0.647, 0.303, 0.718], DULL, 0.021)
        s.box([x + d * 0.129, 0.122, 1.241], [0.318, 0.236, 0.82], STEEL, 0.04)
        s.screw([x, 0.32, -1.157], 0.166, Y, BLUE, i * 0.773, 12)
    s.box([-1.051, 0.228, 0], [1.876, 0.444, 1.253], TOOL, 0.057)
    s.box([-1.08, 0.449, -0.022], [1.697, 0.067, 1.123], STEEL, 0.028)
    s.knurl([-1.011, 0.329, -0.826], 0.242, 0.39, DULL, count=16, axis=Z)
    for i in range(16):
        s.box([-1.79 + i * 0.098, 0.486, 0.331], [0.019, 0.009, 0.227 if i % 5 else 0.379], INK)
    s.screw([-1.634, 0.485, -0.268], 0.151, Y, BLUE, 1.047)
    s.screw([-0.508, 0.485, -0.268], 0.151, Y, BRONZE, 0.243)


def dividers(s):
    s.disc(Y * 0.15, 0.543, 0.254, BRASS, 24, b=0.044)
    for i in (-1, 1):
        with s.frame([0, 0.14, 0], rot(y=i * 0.242)):
            s.box([0, 0, 2.576], [0.338, 0.249, 5.3], BRASS, 0.068)
            s.rod(Z * 0.93, Z * 2.688, 0.217, WENGE, 10, 0.067)
            s.box([0, 0, 5.536], [0.218, 0.199, 1.066], STEEL, 0.04)
            with s.frame(Z * 5.84, rot(x=H)):
                s.rings([(0, 0.146, 0.126), (0.51, 0.116, 0.107), (1.37, 0.016, 0.022)], STEEL, 9)
        s.disc([i * 0.963, 0.198, 3.92], 0.376, 0.288, DULL, 17, b=0.016)
        s.screw([i * 0.963, 0.36, 3.92], 0.179, Y, BLUE, i * 0.71, 10)
    s.rod([-1.546, 0.255, 3.92], [1.539, 0.255, 3.92], 0.066, STEEL, 8)
    s.knurl([0, 0.293, 3.92], 0.227, 0.39, BRASS, 12, X)
    s.screw([0, 0.312, 0], 0.276, Y, BLUE, 0.515)
    s.loop([0, 0.126, -0.547], 0.469, 0.092, Y, BRONZE, 18, 5)


def instrument_case(s, w, d):
    blanket(s, w, d, 1.216, CANVAS)
    with s.frame([0.134, 1.25, -0.89], rot(y=0.177)):
        caliper(s)
    with s.frame([-3.926, 1.265, 2.778], rot(y=H - 0.081)):
        dividers(s)
    for i in range(3):
        s.rod([2.36 + i * 0.37, 1.346, -4.58], [2.36 + i * 0.37, 1.346, -2.072], 0.102, STEEL, 8, 0.045)
    s.box([2.82, 1.364, -3.606], [1.316, 0.267, 0.928], BURGUNDY, 0.079)
    s.rivet([2.82, 1.514, -3.606], 0.156, DULL)


def brush(s, base, tilt, high):
    with s.frame(base, tilt):
        s.rod(Y * 0.02, Y * (high - 0.283), 0.204, SANDAL, 12, 0.056)
        s.rod(Y * (high - 2.68), Y * (high - 0.744), 0.22, NIGHT, 12)
        for y in [0.927, 0.864, 2.65, 2.493]:
            s.disc(Y * (high - y), 0.229, 0.037, GOLD, 12)
        s.disc(Y * (high - 0.341), 0.233, 0.831, BRONZE, 14, b=0.038)
        s.disc(Y * (high - 0.117), 0.24, 0.088, BRASS, 14)
        with s.frame([0, high, 0]):
            s.rings(
                [
                    (0, 0.185, 0.185),
                    (0.352, 0.173, 0.176),
                    (1.05, 0.101, 0.108, 0.066, 0.051),
                    (1.607, 0.016, 0.019, 0.196, 0.136),
                ],
                IVORY,
                12,
                bands={2: INK},
            )


def well(s, w, d):
    blanket(s, w, d, 0.811, LEATHER)
    with s.frame([1.088, 0.817, -3.689]):
        s.lathe(
            [0, 0, 0],
            [
                (0, 0),
                (0.019, 2.473),
                (0.176, 2.577),
                (0.301, 2.537),
                (0.426, 2.445),
                (6.101, 2.761),
                (6.32, 2.826),
                (6.412, 2.813),
                (6.483, 2.632),
                (6.351, 2.488),
                (0.544, 2.21),
                (0.538, 0.002),
            ],
            NAVY,
            42,
        )
        s.disc(Y * 0.598, 2.245, 0.162, INK, 38)
        s.loop(Y * 0.346, 2.457, 0.113, Y, BRASS, 42, 6)
        s.loop(Y * 6.342, 2.784, 0.117, Y, GOLD, 42, 6)
        for y in (1.114, 1.278, 5.269, 5.42):
            s.loop(Y * y, 2.444 + 0.053 * (y - 0.4), 0.026, Y, DULL, 40, 5)
        for i, a in enumerate(compass(16)):
            p = ring(a, 2.613, 3.451)
            with s.frame(p, rot(y=a) @ rot(z=-H)):
                if i % 4 == 0:
                    s.scroll([0, 0.016, 0], 0.824, i * 0.07)
                else:
                    s.gem(np.array([0.0, 0.0, 0.0]), 0.154, 0.133, DULL)
        brush(s, [0.643, 0.656, 0.36], rot(x=0.143, z=-0.232), 14.19)
        brush(s, [-0.096, 0.663, -0.906], rot(x=-0.176, z=-0.096), 11.436)
        brush(s, [-0.877, 0.661, 0.414], rot(x=0.046, z=0.202), 13.347)
        s.rod([0.57, 0.48, -0.18], [2.28, 11.226, -3.074], 0.113, STEEL, 8)
        s.rod([-1.543, 0.68, 0.23], [-0.416, 12.087, 3.266], 0.103, WENGE, 8)
    with s.frame([-0.935, 0.818, 3.573]):
        s.solid(6.454, 6.454, 0, 1.436, INK, 0.524, segments=3, step=1.7)
        s.border(6.33, 6.33, 1.258, 0.185, 0.129, DULL)
        s.disc(Y * 1.423, 2.877, 0.168, NAVY, 32, b=0.061)
        s.lathe(
            [0, 1.476, 0],
            [
                (0, 2.861),
                (0.58, 2.665),
                (0.723, 2.418),
                (1.183, 1.626),
                (1.344, 1.453),
                (1.766, 1.43),
                (1.88, 1.48),
                (2.0, 1.452),
                (2.0, 1.094),
                (1.044, 1.146),
            ],
            style("143534", 2, 0.123),
            38,
        )
        s.disc(Y * 2.701, 1.17, 0.15, style("090d11", 2, 0.142), 28)
        s.loop(Y * 3.435, 1.398, 0.128, Y, BRONZE, 32, 6)
        for a in compass(16):
            s.oval(ring(a, 2.69, 1.838), [0.174, 0.298, 0.182], DULL, 8, 4)
        s.rod([-3.96, 1.566, -0.066], [-2.447, 1.566, -0.066], 0.109, BRASS, 9)
        s.loop([-4.04, 1.566, -0.066], 0.41, 0.078, X, DULL, 14, 5)


def lamp(s, at, h, r):
    with s.frame(at):
        s.disc(Y * 0.231, r * 0.851, 0.462, BRONZE, 32, b=0.089)
        s.loop(Y * 0.367, r * 0.796, 0.071, Y, LIGHT, 32, 6)
        s.lathe(
            [0, 0, 0],
            [
                (0.462, r * 0.807),
                (0.667, r * 0.79),
                (1.625, r * 0.478),
                (1.68, r * 0.271),
                (h * 0.68, r * 0.215),
                (h * 0.776, r * 0.344),
                (h * 0.81, r * 0.625),
                (h * 0.823, r * 0.69),
            ],
            WENGE,
            22,
        )
        for y, v in [
            (1.655, 0.367),
            (h * 0.238, 0.314),
            (h * 0.614, 0.273),
            (h * 0.666, 0.361),
            (h * 0.8, 0.573),
        ]:
            s.disc(Y * y, r * v, 0.144, DULL, 20, b=0.029)
        s.disc(Y * (h * 0.815), r * 0.882, 0.358, INK, 24, b=0.107)
        # Six-sided paper light with turned rails, brass braces and carved ventilator.
        with s.frame(Y * (h * 0.824), rot(y=T / 12)):
            height = 2 * r * 1.39
            s.rings(
                [
                    (0.0, r * 0.766, r * 0.766),
                    (0.22, r * 0.914, r * 0.914),
                    (height * 0.55, r * 0.962, r * 0.962),
                    (height - 0.19, r * 0.939, r * 0.939),
                    (height, r * 0.83, r * 0.83),
                ],
                WICK,
                6,
            )
            for y in (0.171, 0.512, 0.66, height - 0.511, height - 0.313, height - 0.857):
                s.disc(Y * y, r * 0.977, 0.077 if y > 0.35 else 0.221, BRONZE, 6)
            for u in compass(6):
                s.rod(ring(u, r * 0.947, 0), ring(u, r * 0.977, height), 0.106, EBONY, 8)
                s.rod(ring(u, r * 0.985, 0), ring(u, r * 1.019, height), 0.025, BRASS, 6)
                a = ring(u, r * 0.966, 0.727)
                b = ring(u + T / 6, r * 0.966, 0.727)
                for i in (1, -1):
                    t = T / 6 if i == -1 else 0
                    f = ring(u + t, r * 0.985, 1.36)
                    s.rod(f, (a + b) * 0.5, 0.055, BRONZE, 6)
                    s.rod(
                        f + Y * (height - 2.58), (a + b) * 0.5 + Y * (height - 1.66), 0.065, BRONZE, 6
                    )
            top = Y * height
            s.disc(top, r * 1.115, 0.254, EBONY, 6, b=0.046)
            s.disc(top - 0.093 * Y, r * 1.135, 0.076, LIGHT, 6)
            s.lathe(
                top,
                [
                    (0, r * 1.113),
                    (0.312, r * 0.831),
                    (0.63, r * 0.417),
                    (0.872, r * 0.332),
                    (0.932, 0.0),
                ],
                BRONZE,
                12,
            )
            s.oval(top + Y * 1.01, [0.341, 0.533, 0.341], DULL, 12, 7)
            s.loop(top + Y * 1.632, 0.381, 0.088, X, GOLD, 16, 5)


def seal(s, w, d):
    blanket(s, w, d, 0.981, CANVAS)
    with s.frame([0, 1.0, -0.259], rot(y=-0.17)):
        for i in range(4):
            with s.frame([0.027 + i * 0.015, i * 0.067, 0], rot(y=i * 0.045)):
                s.solid(6.45, 7.47, 0, 0.069, tint(PAPER, 0.926 + i * 0.019), 0.024, repeat=9.0)
        with s.frame([0, 0.286, 0]):
            s.border(5.897, 6.94, 0, 0.021, 0.011, DULL)
            s.border(5.788, 6.842, 0.002, 0.012, 0.011, PUNCH)
            s.face([0, 0.019, -0.118], 2.72, "d8bd8c", 23, 44)
            # Braided tie, wax, irregular pool around the die and an impressed star.
            for side in (-1, 1):
                line = bezier(
                    [-0.273, 0.034, 0.391],
                    [0.586, 0.046, 0.816],
                    [0.723 * side, 0.061, 1.521],
                    [side * 0.988, 0.051, 3.451],
                    13,
                )
                s.tube(line, 0.087, CLOTH, 6, ref=Y)
                s.tube(line + X * 0.126, 0.038, DULL, 5, ref=Y)
            for a in compass(14):
                r = s.rand.uniform(0.643, 1.054)
                s.oval(Z * 0.5 + ring(a, r, 0.055), [0.323, 0.133, 0.362], VERMILION, 10, 5)
            s.disc([0, 0.132, 0.5], 1.113, 0.227, VERMILION, 28, b=0.057)
            s.loop([0, 0.261, 0.5], 0.883, 0.094, Y, VERMILION, 24, 6)
            s.scroll([0, 0.246, 0.5], 0.754, 0.47)
    with s.frame([-1.697, 0.983, -2.988], rot(y=0.143)):
        s.solid(2.674, 2.674, 0.097, 1.31, WENGE, 0.083, segments=2)
        s.solid(2.715, 2.715, 0.0, 0.362, DULL, 0.047)
        s.solid(2.718, 2.718, 1.178, 0.254, BRONZE, 0.084)
        s.lathe(
            [0, 1.402, 0],
            [
                (0.0, 1.305),
                (0.147, 1.266),
                (0.373, 0.824),
                (0.641, 0.652),
                (1.076, 0.632),
                (1.327, 0.89),
                (1.548, 1.026),
                (1.996, 0.883),
                (2.124, 0.44),
            ],
            JADER,
            26,
        )
        s.loop([0, 1.47, 0], 1.261, 0.099, Y, GOLD, 24, 7)
        s.jewel(Y * 3.531, 0.617, RUBY, n=20)


def book_stack(s, w, d):
    binding(s, w, d, 1.58, BURGUNDY, False)
    with s.frame([0.01, 1.601, 0.18], rot(y=-0.041)):
        binding(s, w - 0.65, d - 1.03, 1.283, CANVAS, False)
    with s.frame([-0.122, 2.904, 0.013], rot(y=0.088)):
        binding(s, w - 1.629, d - 1.93, 1.234, WENGE, False)
    # Two sheets and a rolled map. The outer loop leaves a visible hollow centre.
    with s.frame([0.083, 4.167, 0.49], rot(y=0.142)):
        s.solid(8.358, 10.24, 0.0, 0.084, PAPER, 0.036, step=0.203)
        s.face([0, 0.086, -1.29], 3.211, "cda672", 23, 44)
        s.border(7.913, 9.738, 0.086, 0.047, 0.013, WORN)
        for i in range(7):
            s.box([0, 0.103, 2.668 + i * 0.25], [6.888, 0.012, 0.031], PUNCH)
        for i in range(5):
            s.box([1.6 * i - 3.2, 0.111, 3.412], [0.037, 0.014, 1.899], PUNCH)
        for i in (-1, 1):
            s.screw([i * 3.764, 0.138, 4.669], 0.122, Y, DULL, 0.582, 9)
    with s.frame([0.044, 5.613, -4.21], rot(y=-0.126)):
        s.washer(Y * 0, 1.36, 1.13, 10.12, VELLUM, 30, X, b=0.016)
        for i in (-1, 1):
            p = X * i * 5.064
            for r in [1.161, 1.248, 1.306]:
                s.loop(p, r, 0.016, X, tint(VELLUM, 0.695), 27, 4)
        for i in (-1, 1):
            s.washer(2.392 * X * i, 1.416, 1.329, 0.687, CLOTH, 32, X)
            s.loop(2.551 * X * i, 1.424, 0.027, X, DULL, 24, 4)
            s.loop(2.263 * X * i, 1.424, 0.027, X, DULL, 24, 4)
    with s.frame([-2.381, 4.327, 2.582], rot(y=-0.14)):
        s.disc(Y * 0.21, 1.578, 0.357, BRONZE, 40, b=0.031)
        s.face(Y * 0.415, 1.479, "15242d", 21, 36)
        s.loop(Y * 0.423, 1.509, 0.088, Y, GOLD, 40, 6)
        s.pointer(Y * 0.496, 1.221, 1.377, 0.097, LIGHT)
        s.jewel(Y * 0.573, 0.162, VERMILION, n=10)


def desk_tools(s):
    for name, artist in [
        ("shelf", book_stack),
        ("seal", seal),
        ("ink", well),
        ("calipers", instrument_case),
        ("case", fob_case),
    ]:
        root, w, d = block(s, name)
        with root:
            artist(s, w, d)
    root, w, d = block(s, "lamp")
    with root:
        blanket(s, w, d, 1.147, WENGE)
        lamp(s, np.array([0, 1.159, 0]), 10.21, 2.975)
        for i in (-1, 1):
            with s.frame([i * 5.47, 1.15, 0.03]):
                s.disc(Y * 0.287, 1.718, 0.586, BRONZE, 24, b=0.061)
                s.washer(Y * 0.601, 1.786, 1.528, 0.12, BRASS, 24, b=0.024)
                for r in (1.219, 1.371, 1.484):
                    s.loop(Y * 0.67, r, 0.067, Y, DULL, 20, 5)
                s.jewel(Y * 0.638, 0.589, INK, n=14)
