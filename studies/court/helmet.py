"""The heron helm. A fitted metal mask, rolled rim, neck plates and a horsehair plume."""

import numpy as np
from loom import ZERO, X, Y, Z, xyz, curve, angles, tau, shade
from finishes import (
    BRASS,
    GOLD,
    BRONZE,
    EDGE,
    BLUED,
    GUN,
    IRON,
    ENAMEL,
    BLACK,
    HIDE,
    CORD,
    SHADOW,
    LINING,
    DARK,
    EYES,
    FLOSS,
    UNDER,
    badge,
    braid,
)


def mask(s):
    s.blob((0, 69, 1), (92, 115, 106), UNDER, 28, 16, e=0.87)
    s.loft(
        [
            (-22, 7, 12, 0, 56),
            (-15, 58, 69, 0, 31),
            (29, 84, 92, 0, 18),
            (78, 92, 102, 0, 10),
            (135, 87, 103, 0, 10),
            (160, 73, 90, 0, 12),
            (177, 30, 45, 0, 14),
        ],
        DARK,
        32,
        e=0.84,
    )
    for side in [-1, 1]:
        with s.at(ZERO, np.diag([side, 1, 1])):

            def panel(rings, mat, high=1.5):
                # Faceted repoussé, from centre ridge toward the ear.
                p = np.array(rings, float)
                s.grid(p, mat)
                if high:
                    s.rope(p[-1], high, BRASS, 6, guide=Y)

            panel(
                [
                    [(0, -9, 103), (28, -9, 94), (56, 0, 85), (68, 10, 68), (78, 22, 44)],
                    [(0, 0, 128), (31, 1, 119), (62, 10, 101), (75, 26, 75), (84, 39, 48)],
                    [(0, 24, 133), (33, 22, 123), (58, 27, 108), (78, 40, 82), (93, 68, 38)],
                    [(0, 35, 131), (25, 34, 124), (51, 36, 116), (78, 55, 97), (91, 78, 55)],
                ],
                BLUED,
                1,
            )
            panel(
                [
                    [(0, 37, 132), (26, 35, 124), (50, 38, 114), (74, 52, 96), (91, 79, 55)],
                    [(0, 46, 137), (27, 45, 132), (49, 45, 121), (70, 61, 106), (90, 86, 56)],
                    [(0, 62, 141), (30, 56, 140), (55, 65, 126), (77, 76, 109), (92, 101, 50)],
                    [(0, 73, 128), (28, 67, 123), (54, 76, 115), (79, 87, 93), (95, 118, 48)],
                    [(0, 78, 109), (24, 75, 109), (55, 79, 102), (79, 95, 81), (91, 128, 43)],
                ],
                IRON,
                2,
            )
            # A recessed brow, slit and narrow glint, kept visible from the side.
            eye = curve(
                [(13, 83, 125), (19, 84, 128), (35, 88, 125), (56, 94, 120), (72, 98, 101)], 3
            )
            u = np.linspace(0, 1, len(eye))
            s.rope(eye, 0.5 + 6.8 * np.sin(u * np.pi) ** 0.72, DARK, 9, guide=Y, ratio=0.79)
            s.rope(
                eye + Z * 5.9 - Y * 0.93,
                0.26 + 2.61 * np.sin(u * np.pi),
                EYES,
                9,
                guide=Y,
                ratio=0.97,
            )
            brow = curve(
                [(0, 86, 130), (21, 96, 131), (54, 111, 126), (79, 117, 91), (96, 139, 28)], 4
            )
            s.rope(brow, [3, 5, 7, 8, 8, 8, 9, 10, 10, 9, 8, 7, 6, 5, 4, 3, 2], GUN, 10, guide=Y)
            s.rope(brow + Y * 3 + Z * 9, 2.85, GOLD, 6, guide=Y)
            # The central beak and a cut below each cheek.
            panel(
                [
                    [(0, 40, 139), (10, 42, 138), (19, 48, 136)],
                    [(0, 55, 157), (12, 59, 147), (18, 67, 129)],
                    [(0, 72, 150), (10, 75, 137), (16, 80, 123)],
                    [(0, 100, 137), (13, 103, 131), (33, 110, 115)],
                    [(0, 119, 126), (12, 118, 124), (42, 129, 110)],
                ],
                BRASS,
                0,
            )
            p = curve([(16, 61, 143), (28, 53, 141), (43, 53, 134), (65, 66, 121), (74, 76, 108)], 3)
            s.rope(p, np.linspace(3.7, 1.1, len(p)), BRASS, 7, guide=Y)
            s.rope([(0, 30, 133), (29, 28, 126), (52, 33, 114), (67, 43, 106)], 1.6, EDGE, 6)
            s.rope(
                [(15, 67, 128), (31, 63, 134), (58, 72, 121), (80, 91, 90)], 1.7, GOLD, 6, guide=Y
            )
            s.rope(
                [(32, 8, 121), (58, 16, 104), (72, 34, 92), (84, 49, 76)], 2.6, BRONZE, 6, guide=Y
            )
            for j in range(6):
                d = 6 + j * 6.29
                s.rope(
                    [(d, 9 + 0.53 * j, 134 - 0.31 * d), (d + 3, 22 + 0.42 * j, 136.5 - 0.31 * d)],
                    1.64,
                    DARK,
                    6,
                    guide=Z,
                )
            for x, y, z in [(52, 60, 129), (75, 69, 109), (62, 25, 109)]:
                s.blob((x, y, z), (3.6, 3.6, 2.9), GOLD, 7)
            # Mask straps follow the hinge.
            for a in [0.42, 0.84]:
                s.rope(
                    curve(
                        [
                            (81, a * 70, 57),
                            (92, a * 101, 25),
                            (98, a * 112, -15),
                            (68, a * 103, -73),
                        ],
                        3,
                    ),
                    8.9,
                    BLACK,
                    8,
                    guide=Y,
                    ratio=1.1,
                )
    s.rope(
        [(0, 40, 139), (0, 55, 158), (0, 72, 151), (0, 100, 138), (0, 119, 126)],
        1.95,
        GOLD,
        6,
        guide=X,
    )
    for i in range(2):
        s.rope(
            curve(
                [
                    (-63, 19 - i * 10, 81),
                    (-26, -3 - i * 9, 116),
                    (0, -5 - i * 10, 121),
                    (26, -3 - i * 9, 116),
                    (63, 19 - i * 10, 81),
                ],
                3,
            ),
            2.8,
            BRASS if i == 0 else BLUED,
            7,
            guide=Z,
        )


def cap(s):
    n = 48 if s.fine else 32
    rows = [
        (101, 108, 122),
        (116, 115, 130),
        (132, 115, 130),
        (161, 111, 125),
        (186, 101, 112),
        (207, 85, 95),
        (225, 61, 72),
        (239, 28, 38),
        (241, 5, 6),
    ]
    s.loft(rows, ENAMEL, n, e=0.948)
    s.loft(
        [
            (96, 87, 103),
            (100, 118, 136),
            (105, 119, 138),
            (123, 119, 136),
            (136, 115, 131),
            (136, 106, 124),
        ],
        GUN,
        n,
        e=0.947,
    )
    for y, r, d in [(102, 118, 137), (127, 118, 133), (137, 114, 130)]:
        u = angles(n)
        s.rope(
            xyz(np.sin(u) * r, y, np.cos(u) * d),
            3.4 if y == 102 else 2.14,
            BRASS,
            n=6,
            guide=Y,
            loop=True,
        )
    for k, u in enumerate(angles(8)[:-1]):
        spoke = np.array([[r * np.sin(u), y, z * np.cos(u)] for y, r, z in rows[2:-1]])
        s.rope(spoke, 7.1, BLUED, 8, guide=(np.cos(u), 0, -np.sin(u)))
        s.rope(
            spoke + np.array([np.sin(u), 0.64, np.cos(u)]) * 4,
            3.15,
            BRASS if k % 2 == 0 else BRONZE,
            7,
            guide=(np.cos(u), 0, -np.sin(u)),
        )
        for p in spoke[[1, 3]]:
            s.blob(p + np.array([np.sin(u), 0.65, np.cos(u)]) * 7, 4.1, GOLD, 8)
    for a in angles(28)[:-1]:
        s.blob((120 * np.sin(a), 115, 137 * np.cos(a)), (4.3, 4.2, 4.3), GOLD, 7)
    # A shallow, swept brim. Its centre rises into the crest.
    a = angles(32, -1.48, 1.48)
    b = np.array([0, 0.55, 0.94, 1])[:, None]
    t = np.cos(a) ** 1.5
    brim = xyz(
        (110 + b * 28) * np.sin(a),
        114 - 9 * b + 9 * t * (1 - b) + 9 * b * np.cos(a * 2.9),
        (128 + 54 * t * b) * np.cos(a),
    )
    s.grid(brim, BLUED, flip=True)
    s.grid(brim - Y * 5, BLACK)
    s.rope(brim[-1] - Y * 2, 4.28, BRASS, 7, guide=Y)
    s.rope(brim[1], 1.88, GOLD, 5, guide=Y)
    for side in [-1, 1]:
        with s.at(ZERO, np.diag([side, 1, 1])):
            s.stud((112, 97, 12), 16, 16, GUN, X, 16)
            badge(s, (128, 97, 12), 26, X, 7, div=4)
            s.rope(
                [(115, 98, 47), (118, 133, 42), (92, 172, 62), (70, 196, 62)], 3, BRONZE, 6, guide=Z
            )
            # Five rising gold feathers on a blackened cheek of the crest.
            for i in range(5):
                line = curve(
                    [
                        (11, 137 + i * 5, 145),
                        (45, 138 + i * 8, 135),
                        (77 + i * 4, 145 + i * 11, 110),
                        (105 + i * 3, 152 + i * 15, 81 - i * 4),
                    ],
                    3,
                )
                c = np.linspace(0, np.pi, len(line))
                s.rope(
                    line, 1 + 7 * np.sin(c), BRONZE if i % 2 == 0 else BRASS, 6, guide=Y, ratio=1.25
                )
                s.rope(line + Z * 4, 0.73 + 1.81 * np.sin(c), GOLD, 5, guide=Y)
    badge(s, (0, 158, 134), 42, (0, 0.19, 1), 12, n=8)
    s.loft(
        [
            (232, 29),
            (237, 42),
            (243, 43),
            (248, 37),
            (250, 27),
            (254, 24),
            (259, 18),
            (275, 18),
            (278, 16),
        ],
        BRASS,
        25,
    )
    for y, r in [(245, 40), (256, 24), (271, 20)]:
        s.loft([(y - 2, r - 3), (y - 1, r), (y + 1, r), (y + 2, r - 3)], EDGE, 20)


def nape(s):
    n = 37 if s.fine else 24
    a = angles(n, 0.844, tau - 0.844)

    # Five overlapping rows splay over the neck. The front corners are shorter.
    def sheet(f):
        u = a[None, :]
        k = f[:, None]
        flare = np.power(k, 1.49)
        return xyz(
            (112 + 43 * flare) * np.sin(u),
            108 - k * (189 - 20 * np.cos(u * 2) + 14 * np.cos(u)),
            (129 + 54 * flare) * np.cos(u) - k * 28,
        )

    body = sheet(np.linspace(0.008, 1.03, 11))
    s.grid(body, SHADOW, flip=True)
    s.grid(body - xyz(np.sin(a), 0, np.cos(a)) * 9, LINING)
    for edge in [body[:, 0], body[:, -1]]:
        s.rope(edge, 5.56, HIDE, 7, guide=Z)
    s.rope(body[-1], 6.5, BLACK, 8, guide=Y)
    for i in range(5):
        f = (i + np.array([0.02, 0.08, 0.87, 1.03])) / 5
        p = sheet(f)
        p += xyz(np.sin(a), 0, np.cos(a)) * np.array([6, 10, 11, 10])[:, None, None]
        s.grid(p, BLUED if i % 2 == 0 else IRON, flip=True)
        s.rope(p[-1], 2.7, BRASS if i in (0, 4) else BRONZE, 6, guide=Y)
        for j in range(0, n, 2):
            pos = p[2, j] * 0.48 + p[1, j] * 0.52
            if j % 4 == 0:
                s.blob(pos, 3.91, GOLD, 7, 4)
            else:
                d = xyz(np.sin(a[j]), 0, np.cos(a[j]))
                line = np.stack([p[1, j] + d * 1.77, p[2, j] + 5 * d, p[3, j] + 3 * d])
                s.rope(line, 3.7, CORD, 5, guide=Z)
    for side in (-1, 1):
        braid(
            s,
            curve(
                [
                    (side * 110, 82, 68),
                    (side * 104, 27, 75),
                    (side * 81, -10, 92),
                    (side * 38, -44, 100),
                    (side * 0.1, -49, 100),
                ],
                3,
            ),
            6.8,
            HIDE,
            BRASS,
            guide=Z,
        )

    s.blob((0, -49, 100), (11, 9, 8), HIDE, 10)
    badge(s, (0, -49, 108), 10, div=3)


def plume(s):
    rng = np.random.default_rng(9104)
    s.stud((0, -10, 0), 17, 27, BRONZE, Y, 12)
    c = np.array(
        [
            [0, -6, 0],
            [0, 35, 1],
            [2, 62, -34],
            [9, 47, -104],
            [9, 19, -177],
            [12, -71, -253],
            [9, -171, -300],
        ]
    )
    m = curve(c, 4)
    u = np.linspace(0, 1, len(m))
    w = np.clip((u - 0.305) * 1.52, 0, 1)[:, None] ** 1.4
    r = 6 + 29 * np.sin(np.pi * u) ** 0.89 * (1.3 - 0.7 * u)
    s.rope(m, r * 0.74, shade(FLOSS, 0.37), 11, guide=X, weight=("plumeEnd", w))
    for j in range(69 if s.fine else 19):
        a = rng.uniform(0, tau) + (u - 0.5) * rng.normal(0, 0.93)
        p = m + xyz(np.cos(a), np.sin(a) * np.sin(np.pi * u), -np.sin(a) * np.cos(np.pi * u)) * r[
            :, None
        ] * rng.uniform(0.71, 1.15)
        p += rng.normal(size=3) * [18, 32, 28] * u[:, None] ** 2.3
        p += np.stack([np.sin(u * j * 0.38), np.cos(u * j * 0.27), np.sin(u * j * 0.36)], -1) * (
            u[:, None] ** 0.8 * 2.7
        )
        s.rope(
            p,
            0.15 + 5.65 * np.sin(u * np.pi) ** 0.51 * (1.38 - u),
            shade(FLOSS, rng.uniform(0.41, 0.946)),
            4,
            guide=X,
            weight=("plumeEnd", w),
        )


def helm(s):
    s.bone("head")
    mask(s)
    nape(s)
    cap(s)
    s.bone("plume")
    plume(s)
