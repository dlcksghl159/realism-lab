"""Two uses for water, one visible off-load bay. Positions in model millimetres."""

from math import sin, cos
import numpy as np
from parts import (
    Shop,
    ZERO,
    X,
    Y,
    Z,
    TAU,
    SIDES,
    CAST,
    BRASS,
    BLACK,
    BRONZE,
    OAK,
    GUM,
    angles,
    rot,
    shade,
    material,
    wood,
    paint,
    alloy,
)
from joinery import (
    LIME,
    STONE,
    BRICK,
    TERRA,
    BOND,
    GRIT,
    BATTEN,
    BEAM,
    OXBLOOD,
    IVORY,
    GREEN,
    masonry,
    doors,
    fronts,
    sash,
    roof,
    flue,
    downpipe,
    cask,
    harvest,
)

WHEEL = np.array([-373.426, 7.55, -144.23])
MILL = np.array([-286.121, 0.0, -155.207])
AQUA = alloy("3e7d75", 0.497, 0.443)
BOARD = wood("99502c", 0, 0.84)
SOAK = wood("744126", 0, 0.609)
HOOP = alloy("342b29", 0.549, 0.685)
ROPE = material("bea374", 5, 0.85)


def afloat(fine=True):
    # The wheel and axle turn together. The two bearings belong to the static mill.
    s = Shop(fine)
    s.mark("paddle", WHEEL)
    s.disk([5.094, 0, 0], X, 1.458, 57.14, HOOP, 20, 0.183)
    s.disk(ZERO, X, 4.951, 20.34, SOAK, 20, 0.275)
    for side in SIDES:
        with s.at(X * 10.44 * side):
            s.disk(ZERO, X, 5.147, 1.354, HOOP, 24, 0.158)
            s.disk(0.784 * side * X, X, 3.769, 1.049, BRONZE, 12, 0.176)
            for a in angles(6)[:-1]:
                s.fix(
                    Y * 3.761 * cos(a) + Z * 3.761 * sin(a) + X * side * 0.734, side * X, 0.466, CAST
                )
        x = 7.841 * side
        s.disk(X * x, X, 23.982, 1.871, BOARD, 64, 0.133, 20.73)
        s.disk(X * x + side * X * 0.912, X, 23.732, 0.354, HOOP, 64, 0.04, 22.526)
        for i in range(10):
            with s.at(X * x, rot(X, TAU * i / 10)):
                s.box([0, 12.35, 0], [1.571, 19.68, 1.841], SOAK, 0.13, 4.721)
                s.box([0, 12.93, 0], [1.732, 16.44, 0.644], BOARD, 0.1, 4.17)
                s.fix(X * side * 0.984 + Y * 21.749, side * X, 0.521, BRASS)
                if fine:
                    s.strut([0, 14.61, 0], [0, 20.82, 4.531], [0.733, 0.926], SOAK, 0.084, guide=X)
    for i in range(20):
        with s.at(ZERO, rot(X, TAU * i / 20)):
            s.box(
                [0, 24.826, 0],
                [17.316, 5.271, 0.834],
                shade(BOARD, 0.902 + 0.113 * ((i * 0.61) % 1)),
                0.127,
                4.13,
            )
            s.box([0, 27.176, 0], [17.341, 0.611, 0.981], GUM, 0.07, 6.358)
            s.box([0, 23.076, 0.79], [16.03, 1.475, 1.415], SOAK, 0.117, 5.651)
            for sign in SIDES:
                s.box([sign * 7.658, 23.568, -0.543], [0.788, 3.763, 0.426], HOOP, 0.043)
                if fine:
                    s.dome([sign * 8.89, 23.287, 0], sign * X, 0.407, BRONZE, 7)
    return s


def race(s, gen):
    with s.at(WHEEL):
        for i in [-18.321, 21.55]:
            # Leave the open shaft free in the two pillow blocks.
            with s.at(X * i):
                masonry(s, gen, 10.0, 22.0, -31.0, 7, 3.72, 6.9, GRIT)
                s.box([0, -4.261, 0], [11.21, 1.865, 22.85], STONE, 0.19, 4)
                for d in SIDES:
                    s.strut(
                        [0, -4.087, 9.042 * d],
                        [0, -1.262, 2.646 * d],
                        [3.216, 1.324],
                        BATTEN,
                        0.125,
                        guide=X,
                    )
                    s.box([0, -2.416, 3.212 * d], [5.681, 2.27, 1.919], HOOP, 0.08)
                    s.fix(Y * -1.283 + Z * 3.261 * d, Y, 0.527, BRASS)
                s.disk(ZERO, X, 3.138, 5.563, HOOP, 22, 0.105, 1.788)
                for d in SIDES:
                    s.disk(X * 2.807 * d, X, 2.626, 0.674, BRONZE, 22, 0.077, 1.726)
                s.box([0, 3.02, 0], [4.039, 0.768, 2.286], HOOP, 0.131)
                s.disk([0, 3.861, 0], Y, 0.631, 0.902, BRASS, 10, 0.087)
        s.disk(X * 32.662, X, 3.711, 3.124, HOOP, 23, 0.167, 1.726)
        s.disk(X * 31.328, X, 2.924, 1.14, BRONZE, 21, 0.147, 1.65)
        # Vertical oak cheeks upstream. The right channel wall stops before the bearing.
        for d in SIDES:
            x = 11.495 * d
            for i in range(4):
                s.box([x, -(24.714 - i * 1.976), -38.236], [1.316, 1.842, 51.24], SOAK, 0.06, 8.16)
            for z in [-61.382, -43.438, -28.97, -13.411]:
                s.box([x + 1.055 * d, -23.548, z], [1.825, 15.343, 2.367], BATTEN, 0.069, 6)
                s.box([x + 1.055 * d, -16.273, z], [2.116, 0.927, 2.467], BLACK, 0.08)


def timber(s, gen, w, d, loft, h):
    for j, width in fronts(s, w, d):
        front = j == 0
        # Tall upper posts, half-timbered gables, clay reveals and a rain pipe.
        grid = 4 if j % 2 == 0 else 3
        u = width / grid
        for k in range(grid + 1):
            x = (k - grid / 2) * u
            s.box([x, (h + loft) / 2, 0.612], [1.756, h - loft + 0.964, 1.695], BATTEN, 0.107, 6.79)
            if k == grid:
                continue
            if front and k == 1:
                continue
            if j == 1 or j == 3:
                if k != 1:
                    s.strut(
                        [x + 0.318, loft + 0.39, 0.584],
                        [x + u - 0.354, h - 0.61, 0.584],
                        [1.121, 1.616],
                        BEAM,
                        0.077,
                        guide=X,
                        step=5.649,
                    )
                    continue
            with s.at([x + u * 0.5, loft + 4.416, 0]):
                sash(s, 9.422, 12.258, IVORY, n=2, brow=False, stamp=k + j)
            for side in SIDES:
                xx = x + (u * 0.5) + side * (u / 2 - 1)
                s.strut(
                    [xx, loft + 0.39, 0.695],
                    [xx - 5.667 * side, loft + 7.334, 0.695],
                    [1.057, 1.079],
                    BATTEN,
                    0.046,
                    guide=X,
                )
        for y in [loft, h - 0.21]:
            s.box([0, y, 0.744], [width + 2.413, 1.973, 1.957], BEAM, 0.142, 6.561)
        if j != 3:
            downpipe(s, -width * 0.5 + 1.692, h - 4.117, base=-2.76)
        if j % 2 == 1:
            for x in [-19.076, 21.019]:
                with s.at([x, 7.167, 0]):
                    sash(s, 9.473, 13.536, GREEN, n=2, stamp=j)
            continue
        for x in [-39.86, 13.249, 39.73] + ([-13.356] if not front else []):
            with s.at([x, 6.469, 0]):
                sash(s, 11.62, 14.69, IVORY, stamp=j + round(x), warm=front and x > 35)
                if front:
                    for side in SIDES:
                        s.box([side * 7.978, 7.342, 0.743], [3.571, 14.629, 1.073], GREEN, 0.19, 4)
                        for yi in [1.886, 12.388]:
                            s.box(
                                [side * 7.97, yi, 1.309], [3.495, 0.793, 0.371], shade(GREEN, 1.221)
                            )
                        if s.fine:
                            for i in range(10):
                                s.box(
                                    [side * 7.97, 3.348 + i * 0.883, 1.27],
                                    [2.957, 0.237, 0.463],
                                    shade(GREEN, 0.687),
                                )
            if front and x > 37:
                s.box([x, 5.579, 2.342], [14.818, 2.122, 3.769], shade(BEAM, 1.447), 0.21)
                for i in range(18):
                    p = np.array(
                        [
                            x - 6.74 + i * 0.759,
                            7.023 + gen.uniform(-0.658, 1.031),
                            gen.uniform(2.537, 3.927),
                        ]
                    )
                    s.blob(
                        p,
                        [0.786, 0.957, 0.843],
                        paint(gen.choice(["517a27", "478137", "7b9b3c"])),
                        5,
                        nv=3,
                    )
                    s.dome(
                        p + 0.793 * Y,
                        Y,
                        0.616,
                        paint(gen.choice(["ffbbdb", "f9451e", "ffe5bc"])),
                        6,
                        0.591,
                    )


def hoist(s):
    # Front wall at Z = 0. A beam projects above the first-floor loading doors.
    with s.at([-13.241, 0, 0]):
        with s.at(Y * 2.318):
            doors(s, 20.17, 21.714, OXBLOOD, band=True)
        with s.at(Y * 29.362):
            doors(s, 15.456, 16.147, OXBLOOD, band=True)
        for y, w in [(1.647, 25.838), (28.898, 17.981)]:
            s.box([0, y, 1.94], [w, 1.1, 4.973], OAK, 0.123, 4.551)
        s.box([0, 51.947, 7.08], [2.441, 2.383, 19.981], BEAM, 0.156, 5.27)
        s.strut([0, 47.914, 0.468], [0, 51.36, 8.934], [1.623, 1.471], BATTEN, 0.133, guide=X)
        for z in [10.17, 15.657]:
            s.box([0, 51.95, z], [2.776, 2.667, 0.964], BLACK, 0.179)
        for sign in SIDES:
            s.box([sign * 1.047, 49.731, 14.398], [0.392, 4.144, 1.617], HOOP, 0.089)
            s.fix([sign * 1.365, 48.97, 14.376], sign * X, 0.451, BRONZE)
        s.disk([0, 48.97, 14.376], X, 1.755, 1.637, BRONZE, 17, 0.173)
        s.turn_ring([0, 48.974, 14.376], X, 1.867, 0.194, ROPE, 21, 7)
        for z, y in [(16.224, 29.567), (12.538, 12.041)]:
            s.rod([0, y, z], [0, 48.884, z], 0.193, ROPE, 6)
        s.pipe(
            [
                [0, 29.712, 16.224],
                [0, 28.664, 16.224],
                [0.793, 27.449, 16.224],
                [-0.47, 26.451, 16.224],
                [-1.217, 27.371, 16.224],
            ],
            0.293,
            CAST,
        )
        s.pipe([[0, 12.11, 12.531], [-10.326, 9.749, 5.325], [-13.271, 9.321, 2.838]], 0.197, ROPE)
        for j in range(4):
            s.turn_ring([-13.57, 8.319 + j * 0.301, 2.146], Z, 1.063, 0.133, ROPE, 13, 6)


def mill(fine):
    s = Shop(fine)
    gen = np.random.default_rng(1602)
    race(s, gen)
    w, d, h, loft = 106.4, 62.436, 53.39, 27.38
    with s.at(MILL):
        masonry(s, gen, w + 1.398, d + 1.398, -10.342, 4, 2.856, 7.993, GRIT)
        s.box([0, (loft + 0.371) / 2, 0], [w, loft - 0.08, d], BRICK, 0.277, 4.677)
        s.box([0, (h + loft) / 2, 0], [w, h - loft, d], LIME, 0.337, 4.746)
        timber(s, gen, w, d, loft, h)
        roof(s, gen, w, d, h, 22.842, TERRA, LIME, BEAM, 4.476)
        with s.at([0, 0, d / 2]):
            hoist(s)
        with s.at([31.511, 0, -13.925]):
            flue(s, 7.943, 28.71, 61.36, BOND)
        with s.at([-42.372, 0, -9.316]):
            flue(s, 6.211, 20.47, 63.73, BOND)
        # Timber loading apron with the barrel store kept clear of the hoist.
        with s.at([-5.612, 0, d / 2]):
            for i in range(10):
                s.box(
                    [0, 0.913, 2.038 + i * 2.229],
                    [66.639, 1.246, 2.143],
                    shade(OAK, gen.uniform(0.84, 1.18)),
                    0.102,
                    6.76,
                )
            for x in [-30, -14, 0, 16, 30]:
                s.box([x, -0.528, 11.193], [2.08, 1.852, 22.168], BEAM, 0.165, 5)
                s.box([x, -3.716, 20.624], [2.507, 7.371, 2.518], BATTEN, 0.182)
            for i in range(3):
                s.box(
                    [-7.421, -0.22 - 1.807 * i, 24.414 + 3.187 * i],
                    [23.691, 1.84, 3.193],
                    STONE,
                    0.198,
                    5,
                )
            for i, p in enumerate([(13.684, 8.317), (25.682, 9.431), (23.913, 18.124)]):
                with s.at([p[0], 1.532, p[1]]):
                    cask(s, 4.587 if i < 2 else 2.897)
            for x, y, z, angle in [
                (-24.843, 1.512, 6.245, -0.06),
                (-23.473, 1.532, 16.673, 0.09),
                (-24.823, 7.761, 6.467, 0.075),
            ]:
                harvest(s, gen, x, y, z, angle, show=y > 3 or z > 14)
    return s
