"""A slightly swept one-handed sabre. The grip is the rig pivot."""

import numpy as np
from loom import X, Y, ZERO, rot, angles, tau, xyz, curve, shade
from finishes import (
    BRASS,
    GOLD,
    BRONZE,
    STEEL,
    BLUED,
    BLACK,
    HIDE,
    BLADE,
    IRON,
    CORD,
    ENAMEL,
    INLAY,
    tuft,
    braid,
)


def blade(s):
    # A separate edge bevel and polished planes. The spine turns last at the tip.
    t = np.r_[np.linspace(0, 0.898, 18), 0.936, 0.963, 0.978, 0.99, 0.996, 1.0]
    z = 122 + 804 * t
    high = 21.6 - 5.25 * t
    mid = -8 * t + 51 * t * t
    tip = np.clip((t - 0.904) / 0.096, 0, 1)
    low = mid - high + (high * 2 - 0.8) * tip**1.45
    top = mid + high
    half = 4.12 - 1.51 * t - 2.36 * tip**2
    for sign in (-1, 1):
        with s.at(ZERO, np.diag([sign, 1, 1])):

            def row(x, y):
                return xyz(x * half, low + (top - low) * y, z)

            profile = [
                (0, 0),
                (0.607, 0.182),
                (0.953, 0.676),
                (1, 0.744),
                (0.963, 0.941),
                (0.862, 1),
                (0, 1),
            ]
            for j, m in enumerate([STEEL, BLADE, shade(STEEL, 1.21), IRON, STEEL, BLUED]):
                p = np.stack([row(*a) for a in profile[j : j + 2]])
                s.grid(p, m, flip=True)
            # Inlaid brass at the heel. A slim bright cutting line runs right round the curve.
            s.rope(row(0.059, 0.018), 0.53, STEEL, 5, guide=X)
            for y in (0.736, 0.805):
                s.rope(row(1.042, y)[:8], 0.69, BRASS, 5, guide=X)
            for z0 in np.arange(178, 239, 11):
                s.rope([(4.12, -3, z0), (4.3, 6, z0 + 4)], 1.03, BRONZE, 5, guide=X)


def handle(s):
    with s.at(ZERO, rot(X, tau / 4)):
        n = 24
        s.loft(
            [
                (-123, 14, 17),
                (-111, 18, 21),
                (-104, 17, 18),
                (-84, 16, 20),
                (-22, 15, 19),
                (18, 15, 19),
                (76, 16, 21),
                (82, 17, 20),
                (84, 16, 16),
            ],
            BLACK,
            n,
            e=0.79,
        )
        a = angles(194, 0, tau * 12)
        for sign in (-1, 1):
            s.rope(
                xyz(16 * np.sin(a * sign), np.linspace(-101, 81, len(a)), 19 * np.cos(a)),
                3.81,
                HIDE if sign > 0 else ENAMEL,
                6,
                guide=Y,
            )
        for y in (-118, -95, 76):
            s.loft([(y - 7, 15, 18), (y - 6, 20, 23), (y + 6, 20, 23), (y + 8, 14, 17)], BRASS, n)

        def wave(p, u):
            v = 0.906 + 0.094 * np.cos(u * 8)
            p[:, :, 0] *= v
            p[:, :, 2] *= v
            return p

        s.loft(
            [(81, 17), (86, 36), (88, 52), (90, 57), (98, 57), (100, 52), (103, 28), (106, 16)],
            BRASS,
            48,
            fn=wave,
        )
        a = angles(64)
        r = 50 * (0.918 + 0.094 * np.cos(a * 8))
        for y in [89, 99]:
            s.rope(xyz(np.sin(a) * r, y, np.cos(a) * r), 2.38, GOLD, 6, guide=Y, loop=True)
            for j in range(8):
                d = tau * j / 8
                s.blob(
                    (39 * np.sin(d), y, 39 * np.cos(d)),
                    (8, 3.8, 8),
                    INLAY if j % 2 == 0 else BLUED,
                    8,
                    4,
                )
        s.loft(
            [(102, 14, 23), (108, 16, 25), (117, 14, 25), (141, 7, 24), (146, 6, 23), (147, 3, 16)],
            BRONZE,
            n,
            e=0.75,
        )
        for y, r in [(108, 16), (134, 9), (141, 7)]:
            s.loft([(y - 1, r, 24), (y, r + 1, 25), (y + 2, r, 24)], GOLD, n, e=0.8)
        s.loft(
            [(-153, 1, 1), (-149, 14, 18), (-139, 22, 24), (-120, 23, 26), (-115, 20, 24)], BRASS, n
        )
        s.loft([(-143, 18, 22), (-140, 22, 24), (-130, 23, 26), (-127, 22, 23)], IRON, n)
    a = angles(18)
    s.rope(xyz(0, 13 * np.cos(a), -154 + 13 * np.sin(a)), 4.3, GOLD, 7, guide=X, loop=True)


def sabre(s):
    s.bone("sword")
    handle(s)
    blade(s)
    s.bone("knot")
    s.blend = ("knotEnd", 756, 578)
    braid(
        s,
        curve([(0, 0, 0), (0, -15, 7), (3, -66, -9), (0, -106, 3)], 4),
        6.59,
        CORD,
        HIDE,
        period=26,
    )
    tuft(s, np.array((0, -104, 2)), np.array((11, -199, -17)), 11, mat=CORD)
