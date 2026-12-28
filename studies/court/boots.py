"""Trousers over the knee, bound greaves and a curved, layered sole."""

import numpy as np
from loom import X, Y, Z, ZERO, angles, xyz, curve
from finishes import (
    BRASS,
    BRONZE,
    BLACK,
    HIDE,
    GOLD,
    ENAMEL,
    UNDER,
    BLUED,
    SHADOW,
    LINING,
    SHOE,
    badge,
)


def trousers(s):
    s.blob((0, -19, 0), (102, 136, 102), UNDER, 16)

    def fold(p, a):
        y = p[:, :, 1]
        phase = 0.016 * y
        flat = np.sin(7 * a + 0.97 * np.sin(phase) + 1.29 * np.sin(0.24 * phase))
        bulge = (
            8.78 * flat + 6.98 * np.sin(11 * a - 0.49 * phase) + 4.17 * np.sin(19 * a + 0.34 * phase)
        )
        bulge += 8.62 * np.sin(y * 0.089 + 2 * np.sin(a * 3))
        p[:, :, 0] += bulge * np.sin(a)
        p[:, :, 2] += bulge * np.cos(a)
        p[:, :, 1] += 8 * np.sin(a * 3 + 1.25 * np.sin(a * 4 + phase)) + 9 * np.sin(
            a * 2 - 1.34 * np.sin(phase)
        )
        return p

    rows = [
        (-473, 48, 49),
        (-445, 68, 72),
        (-411, 75, 91),
        (-386, 84, 105),
        (-363, 91, 107),
        (-351, 88, 107),
        (-328, 84, 102),
        (-297, 88, 117),
        (-271, 90, 115),
        (-248, 92, 118),
        (-218, 93, 116),
        (-198, 98, 115),
        (-148, 97, 118),
        (-116, 96, 110),
        (-74, 92, 110),
        (-37, 95, 109),
        (3, 95, 105),
        (29, 86, 95),
        (64, 50, 48),
    ]
    s.loft(rows, UNDER, 29 if s.fine else 19, e=0.823, fn=fold)


def shin(s):
    s.blob((0, -8, 0), (71, 86, 74), LINING, 16, e=0.82)
    s.loft(
        [
            (-431, 42, 43),
            (-405, 55, 62),
            (-341, 55, 60),
            (-302, 62, 61),
            (-255, 60, 65),
            (-188, 68, 72),
            (-144, 70, 77),
            (-85, 77, 83),
            (-51, 77, 78),
            (-6, 65, 74),
            (19, 60, 64),
        ],
        SHOE,
        22,
    )
    for i, (y, r) in enumerate([(-349, 56), (-294, 63), (-262, 66), (-152, 72), (-94, 77)]):
        s.loft(
            [
                (y - 15, r - 6, r - 2),
                (y - 13, r + 6, r + 10),
                (y + 8, r + 7, r + 12),
                (y + 14, r, r),
            ],
            HIDE if i != 3 else SHADOW,
            18,
        )
        a = angles(24)
        s.rope(
            xyz((r + 6) * np.sin(a), y - 7 + 3 * np.sin(a * 2), (r + 11) * np.cos(a)),
            3.8,
            BRASS if i % 2 == 0 else BLACK,
            6,
            guide=Y,
            loop=True,
        )
    # Fluted protective face on the shin.
    u = angles(14, -1.143, 1.143)
    t = np.arange(6)[:, None] / 5
    y = -367 + 297 * t + 19 * (t - 0.6) * np.cos(u * 2.6)
    w = 66 + 31 * t
    p = xyz(np.sin(u) * w, y, (w + 9) * np.cos(u) + 6 + 3.6 * np.cos(u * 15))
    s.grid(p, ENAMEL)
    for i in [0, 7, 14]:
        s.rope(p[:, i], 5.4 if i == 7 else 3.75, BRASS, 7, guide=X)
    for i in [0, 5]:
        s.rope(p[i], 3.67, BRONZE, 6, guide=Y)
    for j in [2, 12]:
        for i in [1, 4]:
            s.blob(p[i, j], 5, GOLD, 6)
    # Articulated knee. A light rim helps read exactly when the foot lands.
    s.blob((0, -21, 57), (79, 82, 52), BLUED, 17, 10, e=0.81)
    a = angles(22)
    s.rope(
        xyz(66 * np.sin(a), -17 + 65 * np.cos(a), 90 - 7 * np.cos(2 * a)),
        4.8,
        BRASS,
        6,
        guide=Z,
        loop=True,
    )
    badge(s, (0, -14, 108), 37, div=5)


def boot(s):
    def form(p, a):
        y = p[:, :, 1]
        ratio = np.clip((-y - 28) / 75, 0, 1)
        toe = np.clip((p[:, :, 2] - 101) / 115, 0, 1)
        p[:, :, 0] *= (1.0 + 0.052 * np.cos(a) - 0.076 * np.sin(a * 2.0)) * (1.0 - 0.21 * toe)
        p[:, :, 1] += toe**2 * 39 * ratio
        p[:, :, 2] += toe**2 * 23
        return p

    # The contact plane is -104 mm in the ankle frame.
    s.loft(
        [
            (-104, 7, 8, 0, 42),
            (-104, 57, 117, 0, 55),
            (-103, 66, 134, 0, 59),
            (-99, 67, 138, 0, 59),
            (-82, 67, 138, 0, 59),
            (-77, 63, 133, 0, 59),
            (-77, 43, 80, 0, 54),
        ],
        BLACK,
        27,
        e=0.693,
        fn=form,
    )
    s.loft(
        [(-87, 65, 136, 0, 59), (-84, 68, 139, 0, 59), (-79, 68, 139, 0, 59), (-76, 64, 134, 0, 59)],
        HIDE,
        27,
        e=0.693,
        fn=form,
    )
    s.loft(
        [
            (-78, 64, 137, 0, 60),
            (-69, 67, 136, 0, 59),
            (-64, 66, 132, 0, 57),
            (-51, 64, 119, 0, 51),
            (-42, 61, 101, 0, 41),
            (-27, 58, 81, 0, 22),
            (2, 56, 69, 0, 9),
            (22, 55, 65, 0, -1),
            (68, 50, 60, 0, -4),
            (75, 38, 44, 0, -5),
        ],
        SHOE,
        27,
        e=0.729,
        fn=form,
    )
    for i in range(4):
        base = 5.5 * i
        bows = curve(
            [
                (-62, -64, 66 + base),
                (-34, -27 + base, 84 - 4 * base),
                (0, -15 + base * 1.34, 87 - 4 * base),
                (38, -28 + base, 76 - 4 * base),
                (60, -67, 63 + base),
            ],
            4,
        )
        s.rope(bows, 6.91, BLUED if i % 2 else HIDE, 7, guide=Z)
    # Leather toe patch, metal piping and tied cuff.
    u = angles(18, -1.391, 1.391)
    f = np.linspace(0, 1, 6)[:, None]
    p = xyz(
        (64 + 5 * f) * np.sin(u),
        -72 + 21 * f + 22 * np.cos(u) ** 4 + 9 * f * np.cos(u),
        101 + 115 * np.cos(u) - f * 70 * np.cos(u),
    )
    s.grid(p, BLACK)
    for row in (p[1], p[-1]):
        s.rope(row, 3.8, BRONZE, 6, guide=Y)
    for k in [0, 18]:
        s.rope(p[:, k], 3.8, BRASS, 5, guide=X)
    for j in range(3):
        a = angles(21)
        s.rope(
            xyz(58 * np.sin(a), 8 + 16 * j + 6 * np.sin(a * 3 + j), (67 - 1.9 * j) * np.cos(a)),
            10.15,
            HIDE if j != 1 else BRONZE,
            8,
            guide=Y,
            loop=True,
        )
    badge(s, (59, 26, -4), 19, X, h=6, n=5, div=4)


def boots(s):
    for side, sign in [("R", -1), ("L", 1)]:
        for k, f in [("thigh", trousers), ("shin", shin), ("foot", boot)]:
            s.bone(k + side)
            with s.at(ZERO, np.diag([sign, 1, 1])):
                f(s)
