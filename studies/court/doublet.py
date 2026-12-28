"""Riveted cloth, a heron in relief and a split riding coat."""

import numpy as np
from loom import X, Y, Z, ZERO, rot, angles, tau, xyz, curve, signedpow
from finishes import (
    BRASS,
    GOLD,
    BRONZE,
    BLUED,
    ENAMEL,
    BLACK,
    HIDE,
    CORD,
    PURE,
    CLOTH,
    SHADOW,
    LINING,
    WARM,
    UNDER,
    IRON,
    badge,
    braid,
    tuft,
)

CHEST = np.array(
    [
        [-157, 110, 82, 0, 0],
        [-136, 148, 104, 0, -3],
        [-66, 164, 111, 0, -5],
        [-8, 173, 118, 0, -6],
        [59, 186, 119, 0, -7],
        [136, 207, 131, 0, -8],
        [182, 216, 135, 0, -5],
        [223, 219, 137, 0, -4],
        [266, 224, 133, 0, 0],
        [295, 214, 112, 0, -1],
        [320, 186, 100, 0, -5],
        [332, 128, 89, 0, -5],
        [337, 99, 83, 0, -4],
    ],
    float,
)
E = 0.824


def surface(x, y, d=0, sign=1):
    w, t, c = [np.interp(y, CHEST[:, 0], CHEST[:, i]) for i in [1, 2, 4]]
    return xyz(x, y, t * np.maximum(0.03, 1.0 - (abs(x) / w) ** (2 / E)) ** (E / 2) + sign * c + d)


def line(s, pts, r, mat, d=8, sign=1):
    a = curve(pts, 4)
    s.rope(surface(a[:, 0], a[:, 1], d, sign), r, mat, 6, guide=Z)


def leaf(s, pts, width, mat, d=9, edge=None, sign=1):
    a = curve(pts, 5 if s.fine else 3)
    t = np.gradient(a, axis=0)
    amp = width * (0.07 + 0.925 * np.sin(np.linspace(0, np.pi, len(a))) ** 0.75)
    b = t[:, ::-1] * [-1, 1] * amp[:, None] / np.linalg.norm(t, axis=1, keepdims=True)
    grid = np.stack([a - b, a, a + b], 1)
    p = surface(grid[:, :, 0], grid[:, :, 1], [d, d + 0.9, d], sign)
    s.grid(p, mat, flip=True)
    if edge:
        s.rope(p[:, 2], 0.875, edge, 4, guide=Z)


def mark(s):
    # Dyed embroidery on the back. Cut panels follow the same expanding chest section.
    def back(x, y, d):
        return surface(x, y, d, sign=-1)

    def etch(pts, r, mat, d):
        line(s, pts, r, mat, d, sign=-1)

    def thread(*args):
        leaf(s, *args, sign=-1)

    a = angles(50)
    for r, mat in [(115, BRONZE), (119, GOLD)]:
        s.rope(back(r * np.cos(a), 179 + r * np.sin(a), 7), 1.9, mat, 6, loop=True, guide=Z)
    for side in (-1, 1):
        with s.at(ZERO, np.diag([side, 1, 1])):
            for i in range(6):
                thread(
                    [
                        (9 + i * 2, 154 - i * 4),
                        (37, 181 - i * 7),
                        (69 - i * 1.85, 206 - i * 10),
                        (88 - i, 251 - i * 14),
                    ],
                    6.15 - i * 0.34,
                    WARM if i % 2 == 0 else BRASS,
                    15 + i * 0.4,
                    GOLD,
                )
            for i in range(3):
                thread(
                    [(17, 123 - i * 7), (34, 134 - i * 9), (64 - i * 7, 145 - i * 12)], 3, BRASS, 14
                )
            thread([(0, 97), (9, 129), (11, 171), (2, 186)], 7.3, WARM, 17)
            etch([(2, 98), (24, 88), (42, 86)], 1.86, BRASS, 13)
    etch([(0, 164), (14, 190), (11, 215), (-2, 224), (-17, 220)], 4.74, WARM, 16)
    thread([(-13, 220), (-2, 222), (6, 219)], 7, GOLD, 17)
    thread([(-12, 218), (-21, 218), (-42, 212)], 2.49, BRASS, 16)
    thread([(9, 122), (3, 95), (-6, 71)], 3, WARM, 12)
    for y, r in [(259, 19), (261, 15)]:
        s.rope(
            back(24 + r * np.cos(a), y + r * np.sin(a), 12),
            1.91 if r > 17 else 1.24,
            GOLD,
            5,
            loop=True,
            guide=Z,
        )


def stud_rows(s):
    # The scales sit under the textile. Only their fastening pattern shows.
    for row, y in enumerate(np.arange(-13, 287, 32)):
        a = angles(33, row * 0.01, tau + row * 0.01)[:-1]
        w, t, c = [np.interp(y, CHEST[:, 0], CHEST[:, i]) for i in [1, 2, 4]]
        for j, angle in enumerate(a):
            x = w * signedpow(np.sin(angle), E)
            z = t * signedpow(np.cos(angle), E)
            if (
                abs(x) < 34
                or (z < 0 and x * x + (y - 179) ** 2 < 130**2)
                or (z > 0 and abs(x) < 94 and abs(187 - y) < 91)
            ):
                continue
            if not s.fine and j % 2:
                continue
            s.blob(
                (1.011 * x, y, 1.014 * z + c),
                5.34 if row % 3 != 1 else 4.4,
                BRASS if row % 3 != 1 else BRONZE,
                6,
                4,
            )


def torso(s):
    s.bone("chest")
    n = 44 if s.fine else 32
    s.loft(CHEST, CLOTH, n, e=E)
    stud_rows(s)
    with s.at(ZERO, np.diag([-1, 1, -1])):
        mark(s)
    # Side seams and crossed fronts. Hide the centre seam under leather and brass catches.
    for side in (-1, 1):
        with s.at(ZERO, np.diag([side, 1, 1])):
            track = [(20, -71), (19, 89), (18, 206), (23, 258), (61, 299), (90, 313)]
            line(s, track, 13.4, BLACK, 7)
            line(s, track, 3.1, BRASS, 20)
            line(s, [(171, 56), (181, 138), (175, 208), (184, 264), (135, 319)], 6.82, HIDE, 9)
            line(s, [(167, 79), (174, 157), (167, 202), (176, 257), (130, 315)], 2.5, BRONZE, 12)
            for y in (30, 73, 270):
                line(s, [(3, y), (31, y + 3), (63, y)], 5.2, HIDE, 20)
                s.blob(surface(55, y, 24), (6, 6, 4), BRASS, 9)
            for k in range(4):
                leaf(
                    s,
                    [(31, 173 - k * 14), (103, 195 - k * 17), (155, 245 - k * 15)],
                    9 - k,
                    GOLD if k == 0 else BRASS,
                    15,
                    BRONZE,
                )
        # Two vertical cords hanging over the front.
        braid(
            s,
            curve(
                [
                    (side * 129, 306, 81),
                    (side * 111, 261, 130),
                    (side * 98, 158, 144),
                    (side * 82, -12, 125),
                ],
                4,
            ),
            6.85,
            CORD,
            BRONZE,
            period=31,
        )
    s.stud((0, 175, 133), 79, 28, BLUED, n=38)
    badge(s, (0, 175, 160), 71, h=19, n=8, div=6)
    s.stud((0, 175, 176), 27, 3, BRONZE, n=20)
    badge(s, (0, 175, 180), 24, h=6, n=5, inner=ENAMEL)
    # Gathered neck wrap. The overlap under the helmet conceals the turn.
    s.loft([(280, 109, 93), (318, 93, 84), (383, 86, 82), (406, 91, 73)], LINING, 24)
    for i in range(5):
        a = angles(28)
        p = xyz(
            (123 - i * 6) * np.sin(a),
            297 + 19 * i - 42 * np.cos(a) + 12 * np.sin(a * 2 + i * 0.9),
            (117 - i * 5) * np.cos(a),
        )
        s.rope(p, 17, UNDER if i != 2 else SHADOW, 8, guide=Y, loop=True)
    # Soft binding on the visible lower edge of the collar.
    a = angles(36)
    s.rope(
        xyz(137 * np.sin(a), 294 - 42 * np.cos(a) + 12 * np.sin(2 * a), 126 * np.cos(a)),
        4.7,
        BRASS,
        6,
        guide=Y,
        loop=True,
    )


def bands(s):
    s.bone("hips")
    a = angles(40)
    s.loft(
        [(-78, 142, 92), (-36, 193, 138), (42, 189, 128), (114, 166, 117), (201, 157, 102)],
        UNDER,
        32,
        e=0.8,
    )
    for j in range(5):
        f = j / 4
        d = (j - 2) ** 2
        p = xyz(
            (192 - 9 * f) * signedpow(np.sin(a), 0.81),
            39 + 27 * j + 21 * np.sin(a + 0.64 * f) + 6 * np.sin(3 * a + j * 0.46),
            (137 - 7 * f) * signedpow(np.cos(a), 0.81),
        )
        s.rope(p, 21 - d * 0.9, PURE if j != 2 else CORD, 8, guide=Y, loop=True, ratio=0.75)
    with s.at(28 * Y, rot(Z, 0.063)):
        s.loft(
            [
                (-2, 165, 116),
                (-1, 206, 149),
                (8, 212, 154),
                (78, 209, 154),
                (83, 202, 149),
                (83, 157, 111),
            ],
            BLACK,
            40,
            e=0.81,
        )
        for h in [5, 76]:
            s.rope(
                xyz(210 * signedpow(np.sin(a), 0.81), h, 155 * signedpow(np.cos(a), 0.81)),
                3.42,
                BRASS,
                6,
                loop=True,
                guide=Y,
            )
        for u in angles(17)[:-1]:
            center = (211 * signedpow(np.sin(u), 0.81), 40, 156 * signedpow(np.cos(u), 0.81))
            normal = (np.sin(u), 0, np.cos(u))
            s.stud(center, 24, 5, BRONZE, normal, n=9)
            s.stud(np.array(center) + np.array(normal) * 4, 19, 6, BRASS, normal, n=8)
        badge(s, (0, 43, 167), 53, h=12, n=8)
    with s.at((131, 91, 136), rot(Y, 0.27)):
        for side in (-1, 1):
            path = curve(
                [
                    (0, 0, 0),
                    (side * 43, 15, 15),
                    (side * 55, -15, 14),
                    (side * 25, -18, 14),
                    (0, 0, 4),
                ],
                5,
            )
            braid(s, path, 13, CORD, HIDE, period=38)
        s.blob((0, 0, 13), (19, 28, 17), CLOTH, 9)
        badge(s, (0, 0, 29), 14, n=5, div=4)
        for j in range(2):
            p = np.array([-18 + j * 42, -121 - j * 39, 59 + j * 21])
            braid(s, curve([(3, 0, 0), (16 * j, -64, 41), list(p)], 7), 8, CORD, HIDE, period=40)
            tuft(s, p, p + np.array([11, -93, 11]), 15, mat=CORD, guide=Z)


def panels(s, side):
    # Six independently moving panels. The front edges separate above the knee.
    which = "L" if side == 1 else "R"
    for j, (panel, lo, hi, length) in enumerate(
        [("fore", 0.032, 1.12, 396), ("side", 0.94, 2.18, 391), ("tail", 2.04, 3.194, 468)]
    ):
        s.bone(panel + which)
        s.blend = (panel + which + "End", 900, 595)
        root = s.o.copy()
        u = angles(18 if s.fine else 11, lo, hi)

        def patch(q, offset=0):
            t = np.array(q)[:, None]
            a = u[None, :]
            theta = a + (0.104 * (t**1.6) * (1 - (a - lo) / (hi - lo)) if j == 0 else 0)
            limit = length - 22 * (np.abs(2 * (a - lo) / (hi - lo) - 1.0) ** 5)
            width = 201 + t * (111 - 18 * (j == 1)) + 7 * np.sin(t * tau * 0.81)
            depth = 152 + t * (102 + 21 * (j == 2))
            wave = (
                4.72 * np.sin(a * 21.1 + 5 * j + t * 0.88) * t**1.2
                + 4.71 * np.cos(9.7 * a + 5 * t) * t**0.86
            )
            flaring = 6 * np.cos(2 * a) * t
            return (
                xyz(
                    side * (width + wave + offset) * signedpow(np.sin(theta), 0.897),
                    998 - t * limit + flaring,
                    -4 + (depth + wave + offset) * signedpow(np.cos(theta), 0.897),
                )
                - root
            )

        t = np.linspace(0, 1, 14)
        p = patch(t)
        s.grid(p, CLOTH if j != 1 else ENAMEL, flip=side == 1)
        s.grid(patch(t, -9), LINING, flip=side == -1)
        for k in [0, -1]:
            s.rope(p[:, k], 6.9, HIDE, 7, guide=X)
            s.rope(patch(t, 6)[:, k], 2.24, BRONZE, 6, guide=X)
        s.rope(p[-1], 7.27, BLACK, 7, guide=Y)
        s.grid(patch([0.79, 0.84, 0.932, 0.974], 3), SHADOW if j != 1 else BLUED, flip=side == 1)
        for k in [0.785, 0.837, 0.954]:
            row = patch([k], 6)[0]
            s.rope(row, 2.67 if k != 0.954 else 3.8, BRASS, 6, guide=Y)
        # Narrow vertical stitching and brass fasteners follow the same rig as the textile.
        for f in [0.152, 0.326, 0.50, 0.674]:
            row = patch([f], 2.28)[0]
            for idx in range(2, len(u) - 1, 4 if s.fine else 5):
                s.blob(row[idx], 4.91, BRASS, 6, 4)
        for idx in range(2, len(u) - 2, 3):
            p0 = patch([0.897], 5)[0, idx]
            s.stud(p0, 5.8, 3.9, BRASS, (side * np.sin(u[idx]), -0.2, np.cos(u[idx])), n=7)
        if j == 1:
            # Four separate overlapping guards over a continuous side panel.
            for i in range(4):
                b = i * 0.172 + 0.043
                row = patch([b, b + 0.07, b + 0.147, b + 0.19], 10 + i)[..., :]
                s.grid(row, BLUED if i % 2 else ENAMEL, flip=side == 1)
                s.rope(row[-1], 3.8, BRASS, 6, guide=Y)
                s.rope(row[1], 2.4, IRON, 5, guide=Y)
                for idx in (2, len(u) // 2, len(u) - 3):
                    s.blob(row[2, idx], 6.4, GOLD, 8, 4)
        else:
            for idx in [1, -2]:
                s.rope(patch(np.linspace(0.08, 0.766, 10), 3.3)[:, idx], 1.86, BRASS, 5, guide=X)
    s.bone("hips")


def doublet(s):
    torso(s)
    bands(s)
    for side in (-1, 1):
        panels(s, side)
