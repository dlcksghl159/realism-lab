"""The armoured shoulder turns separately from the sleeve. Gloves curl around the grip."""

import numpy as np
from loom import X, Y, Z, ZERO, angles, tau, xyz, curve
from finishes import (
    BRASS,
    GOLD,
    BRONZE,
    BLUED,
    BLACK,
    HIDE,
    ENAMEL,
    SHADOW,
    UNDER,
    LINING,
    PURE,
    IRON,
    GUN,
    badge,
    braid,
)


def sleeve(s):
    def wrinkle(p, a):
        d = p[:, :, 1]
        q = a * 7 + np.sin(d * 0.036) * 0.86
        fold = np.sin(q) + 0.54 * np.sin(a * 18 + d * 0.082)
        crease = (0.65 + 0.35 * np.sin(0.043 * d - a * 2)) * np.sin((d + 11 * np.sin(2 * a)) * 0.168)
        c = 5.7 * fold + 6.1 * crease
        c *= np.clip((d + 318) / 87, 0, 1)
        p[:, :, 0] += np.sin(a) * c
        p[:, :, 2] += np.cos(a) * c
        p[:, :, 1] += 7 * np.cos(4 * a + d * 0.038)
        return p

    rows = [
        (-356, 22, 24),
        (-330, 65, 59),
        (-316, 75, 71),
        (-304, 75, 71),
        (-294, 78, 76),
        (-282, 75, 76),
        (-267, 77, 77),
        (-246, 82, 83),
        (-229, 91, 95),
        (-211, 88, 92),
        (-194, 95, 92),
        (-179, 87, 94),
        (-157, 88, 93),
        (-144, 96, 93),
        (-121, 95, 96),
        (-91, 94, 91),
        (-72, 91, 88),
        (-45, 89, 84),
        (-3, 86, 84),
        (32, 75, 81),
        (53, 66, 74),
        (76, 22),
    ]
    s.loft(rows, PURE, 27, fn=wrinkle)
    s.loft([(-310, 66), (-301, 86), (-298, 88), (-265, 89), (-260, 84), (-253, 75)], SHADOW, 20)
    for y in (-298, -265):
        s.loft([(y - 3, 86), (y - 2, 90), (y + 2, 90), (y + 3, 86)], BRONZE, 20)
    a = angles(23)
    s.rope(
        xyz(90 * np.sin(a), -277 + 7 * np.sin(a * 3), 90 * np.cos(a)),
        3,
        BRASS,
        5,
        guide=Y,
        loop=True,
    )


def cap(s):
    n = 25 if s.fine else 15
    s.loft(
        [
            (-131, 72, 69),
            (-69, 107, 110),
            (-33, 112, 119),
            (13, 112, 115),
            (52, 96, 102),
            (71, 75, 92),
            (84, 26, 50),
            (84, 1),
        ],
        ENAMEL,
        24,
    )
    # Lift the inner corners. The outer stack hangs over the upper arm.
    a = angles(n, -0.71, np.pi + 0.71)

    def plates(v, offset):
        t = np.array(v)[:, None]
        cover = 0.255 + 0.745 * np.sin(0.686 * (a + 0.71) + 0.022) ** 2
        height = 48 + 32 * (1 - cover) - t * (94 + 172 * cover)
        fall = 1 - np.maximum(0, t - 0.71) * 0.16
        rx = (103 + 19 * np.sqrt(np.maximum(0.001, t)) + offset) * fall
        rz = (102 + 22 * np.sqrt(np.maximum(0.001, t)) + offset) * fall
        return xyz(rx * np.sin(a), height, rz * np.cos(a))

    s.grid(plates(np.linspace(0, 1.01, 12), -7), LINING, flip=True)
    for j in range(4, -1, -1):
        k = j / 5
        grid = plates([k + 0.025, k + 0.07, k + 0.166, k + 0.233], 7 + (4 - j) * 1.5)
        s.grid(grid, [IRON, BLUED, ENAMEL, BLUED, ENAMEL][j], flip=True)
        s.rope(grid[-1], 4.98, BRASS if j in (0, 4) else BRONZE, 7, guide=Y)
        s.rope(grid[1], 1.81, IRON, 6, guide=Y)
        for p in [grid[:, 0], grid[:, -1]]:
            s.rope(p, 4, BLACK, 6, guide=X)
        for idx in range(3, n - 1, 4 if s.fine else 5):
            q = grid[2, idx]
            s.blob(q, 5.82, GOLD, 7, 5)
            if s.fine:
                right = xyz(np.sin(a[idx]), 0, np.cos(a[idx]))
                s.rope([grid[1, idx], q + right * 4, grid[3, idx]], 3.1, BLACK, 5, guide=X)
    u = angles(28)
    s.rope(
        xyz(np.sin(u) * 94, 63 + 13 * np.sin(u), np.cos(u) * 104), 7.8, BRONZE, 8, guide=Y, loop=True
    )
    s.stud((119, -19, 0), 57, 16, GUN, X, 20)
    badge(s, (133, -19, 0), 52, X, h=14, n=7, div=5)
    # Hemmed top seam with three scalloped fins.
    for j in range(3):
        p = curve(
            [
                (-67, 41, -11 - j * 26),
                (-33, 77, -7 - j * 25),
                (17, 82, -7 - j * 21),
                (76, 59, -18 - j * 24),
            ],
            3,
        )
        s.rope(p, 5.8, BRONZE, 7, guide=Z)
    for side in (-1, 1):
        s.blob((16, 28, side * 113), 9, GOLD, 9)


def vambrace(s):
    n = 24
    s.blob((0, -2, 0), (69, 75, 69), UNDER, 18)
    s.loft(
        [
            (-289, 25, 26),
            (-257, 45, 42),
            (-231, 48, 47),
            (-164, 56, 54),
            (-118, 62, 63),
            (-65, 68, 68),
            (-25, 67, 64),
            (0, 60, 62),
        ],
        BLACK,
        n,
        e=0.89,
    )
    s.loft(
        [(-231, 42), (-223, 56), (-194, 59), (-182, 58), (-96, 69), (-55, 74), (-43, 69), (-42, 61)],
        BLUED,
        n,
    )
    for y, r in [(-242, 51), (-198, 59), (-62, 75), (-24, 74)]:
        s.loft(
            [(y - 9, r - 8), (y - 7, r), (y + 7, r), (y + 11, r - 9)], HIDE if y == -24 else BRASS, n
        )
        s.loft([(y - 5, r - 1), (y - 3, r + 2), (y + 2, r + 2), (y + 4, r - 1)], BRONZE, n)
    # The raised channels stop below the elbow cup.
    for j in range(6):
        a = angles(4, 0.027 + j * tau / 6, (j + 1) * tau / 6 - 0.027)
        y = np.array([-190, -126, -72])[:, None]
        r = np.array([61, 68, 74])[:, None] + np.sin(np.linspace(0, np.pi, 5)) * 5
        p = xyz(np.sin(a) * r, y, np.cos(a) * r)
        s.grid(p, ENAMEL if j % 3 == 1 else IRON)
        s.rope(p[:, 0], 2.68, BRASS, 5, guide=X)
        for v in (0, 2):
            s.blob(p[v, 2], 4.5, GOLD, 7, 4)
    s.blob((46, 0, -21), (38, 66, 72), GUN, 14)
    badge(s, (79, 0, -21), 41, X, h=10, n=6, div=4)
    s.loft([(-272, 32), (-263, 51), (-251, 53), (-242, 42)], LINING, 18)


def glove(s, gripped):
    s.blob((0, 0, -1), (39, 46, 46), BLACK, 12, e=0.81)
    s.blob((18, -47, 0), (27, 58, 53), HIDE, 16, e=0.7)
    s.blob((34, -47, 0), (19, 53, 49), BLUED, 14, e=0.751)
    badge(s, (51, -44, 0), 23, X, h=5.4, div=4)
    for j in range(4):
        z = 38 - j * 23
        extent = 1 - 0.084 * abs(j - 1.35)
        if gripped:
            points = [(27, -77, z), (20, -104, z), (-7, -109, z), (-23, -100, z), (-24, -75, z)]
        else:
            points = [(26, -81, z), (12, -110, z), (-3, -128, z), (-25, -138, z), (-44, -129, z)]
        p = curve(points, 2)
        p[:, 1] *= extent + 0.04
        s.rope(p, 12.9, HIDE, 8, guide=Z, ratio=0.89)
        for frame in [0, 2, 4, 6]:
            center = p[frame] + X * max(0, 6 - frame) + Y * min(0, -2 * frame)
            s.blob(center, (12.88, 14.34, 11.44), GUN if frame else IRON, 9, 5, e=0.72)
        s.blob(p[-1], 11.2, BLACK, 8)
        s.blob(p[0] + X * 11, 3.15, GOLD, 6)
    thumb = curve([(2, -26, 26), (-27, -45, 54), (-32, -75, 46), (-27, -93, 29)], 3)
    s.rope(thumb, 17, HIDE, 8, guide=X)
    s.blob(thumb[4], 17.7, GUN, 11)
    s.blob(thumb[-1], 16.3, BLACK, 9)
    braid(s, [(28, -8, -35), (40, -7, 0), (30, -8, 33)], 4.6, HIDE, BRASS, guide=Y)


def sleeves(s):
    for sign, side in [(-1, "R"), (1, "L")]:
        for key, method in [
            ("upper", sleeve),
            ("armour", cap),
            ("lower", vambrace),
            ("hand", glove),
        ]:
            s.bone(key + side)
            with s.at(ZERO, np.diag([sign, 1, 1])):
                if method == glove:
                    glove(s, side == "R")
                else:
                    method(s)
