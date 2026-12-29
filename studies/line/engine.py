"""No. 27. An original tank engine, with rolled boiler bands and outside motion."""

from math import cos, pi, sin

import numpy as np
from parts import (
    BLACK,
    BRASS,
    BRONZE,
    CAST,
    COAL,
    COPPER,
    FOREST,
    GOLD,
    GUM,
    INK,
    JADE,
    LAMP,
    LEAD,
    LINING,
    NICKEL,
    OIL,
    OXIDE,
    RUBY,
    SIDES,
    STEEL,
    TAU,
    WARM,
    ZERO,
    Shop,
    X,
    Y,
    Z,
    angles,
    arc,
    frame,
    rot,
    shade,
    wood,
    xyz,
)


def buffers(s, end=40, level=11.85, car=False):
    for d in SIDES:
        with s.at([end * d, level, 0], np.diag([d, 1, 1])):
            for v in SIDES:
                with s.at([0, 0, v * 10.3]):
                    s.box([-0.63, 0.19, 0], [0.64, 4.65, 4.8], BLACK, 0.21)
                    s.turn(
                        ZERO,
                        X,
                        [
                            (-0.46, 2.0),
                            (-0.18, 2.08),
                            (0.16, 1.84),
                            (0.96, 1.71),
                            (1.16, 1.4),
                            (1.17, 1.07),
                            (1.21, 0.93),
                        ],
                        CAST,
                        16,
                    )
                    s.rod([1, 0, 0], [2.46, 0, 0], 0.94, STEEL)
                    s.disk([2.48, 0, 0], X, 2.55 if car else 2.82, 0.7, BLACK, 20, 0.13)
                    s.shell(ZERO, X, [(2.81, 2.45), (2.9, 1.84), (2.99, 0)], CAST, 20)
                    if s.fine:
                        for z in SIDES:
                            s.dome([-0.30, 1.98, 1.97 * z], X, 0.25, STEEL, 6)
            s.box([-0.48, 0.36, 0], [1.35, 4.76, 4.18], INK, 0.11)
            for y in [-1, 1]:
                s.box([-0.43, y * 0.99, 0], [3, 0.55, 3.21], CAST, 0.15)
            s.disk([0, 0, 0], Y, 0.64, 2.93, BRONZE, 8)
            s.dome([0, 1.42, 0], Y, 0.91, STEEL, 10)
            if not car:
                s.box([-0.5, 3.7, 0], [1.16, 2.95, 31.86], OXIDE, 0.16, 4)
                for z in [-14.87, -6.3, -3, 3, 6.3, 14.87]:
                    s.dome([0.08, 3.64, z], X, 0.46, BLACK)
                    if s.fine:
                        s.dome([-0.34, -0.26, z], X, 0.325, COAL)


def driver(s, sign):
    # Build an axle end at the origin. Positive local z faces the viewer.
    # Local x points toward the crank. The opposite side is quartered at run time.
    with s.at(ZERO, np.diag([1, 1, sign])):
        # A 2.4 mm tyre and an inside flange. Radius 10.5 on the tread.
        s.disk([0, 0, -1.24], Z, 11.05, 0.47, CAST, 72, 0.105, 9.64)
        s.disk([0, 0, 0], Z, 10.5, 2.4, STEEL, 72, 0.087, 9.6)
        s.disk([0, 0, 0.05], Z, 9.73, 2.12, RUBY, 64, 0.205, 8.64)
        s.disk([0, 0, 1.12], Z, 9.66, 0.19, OXIDE, 64, 0.065, 8.78)
        s.disk([0, 0, 1.18], Z, 10.31, 0.09, NICKEL, 72, 0.023, 9.84)
        for i in range(12):
            with s.at(ZERO, rot(Z, i * TAU / 12)):
                s.strut([1.8, 0, 0.19], [8.89, 0, 0.08], [0.73, 1.32], RUBY, 0.16, Y, 1.32)
                if s.fine:
                    s.strut([2.14, 0, 0.85], [8.81, 0, 0.71], [0.531, 0.355], OXIDE, 0.097, Y, 1.32)
        # The cast balance weight is fixed to the wheel opposite the crank.
        t = np.linspace(-0.78, 0.78, s.count(16))
        x = -np.cos(t) * 8.92
        y = np.sin(t) * 8.92
        front = xyz(x, y, 1.49)
        line = xyz(-5.54, y, 1.49)
        s.grid([front, line], RUBY, flip=True)
        s.grid([front - Z * 1.89, front], RUBY, flip=True)
        s.grid([line, line - Z * 1.89], RUBY, flip=True)
        for a in [-0.48, 0, 0.48]:
            s.dome([-7.59 * cos(a), 7.59 * sin(a), 1.475], Z, 0.34, OXIDE, 8)
        s.disk([0, 0, 0.34], Z, 2.51, 2.28, RUBY, 24, 0.27)
        s.box([2.5, 0, 1.04], [4.72, 3.21, 1.06], OXIDE, 0.46)
        s.disk([4.15, 0, 1], Z, 1.67, 1.77, OXIDE, 16, 0.26)
        s.disk([4.15, 0, 2.47], Z, 0.94, 2.53, STEEL, 14, 0.09)
        s.disk([0, 0, 1.54], Z, 1.74, 0.56, BLACK, 16, 0.115)
        s.disk([0, 0, 1.91], Z, 1.13, 0.57, STEEL, 10, 0.09)
        s.dome([0, 0, 2.19], Z, 0.52, OIL, 8)


def rods(s):
    for sign, side in zip(SIDES, ["f", "n"]):
        mirror = np.diag([1, 1, sign])
        for j, x in enumerate([-20.5, 20.5]):
            s.mark("tyre" + side + str(j), [x, 10.5, 8.7 * sign], "frame")
            driver(s, sign)
        # These bodies are modelled at zero crank phase. Their runtime transforms
        # are specified by the pin centres rather than by a baked animation.
        s.mark("twin" + side, [4.15, 10.5, 12.58 * sign], "frame")
        with s.at(ZERO, mirror):
            s.box(ZERO, [41, 1.59, 1.11], STEEL, 0.21)
            s.box([0, 0, 0.535], [34.95, 0.68, 0.084], CAST, 0.041)
            for d in SIDES:
                s.disk([d * 20.5, 0, 0], Z, 1.95, 1.43, STEEL, 20, 0.14)
                s.disk([d * 20.5, 0, 0.76], Z, 1.36, 0.27, BRONZE, 16, 0.055)
                s.disk([d * 20.5, 0, 1.04], Z, 1.04, 0.53, NICKEL, 6, 0.08)
            s.disk([20.5, 0, 1.457], Z, 0.83, 2.977, BLACK, 12)
        s.mark("slide" + side, [-23.85, 10.5, 14.41 * sign], "frame")
        with s.at(ZERO, mirror):
            s.box([0.06, 0, 0], [2.55, 3.46, 0.83], CAST, 0.19)
            for d in SIDES:
                s.box([0, d * 1.69, 0], [2.81, 0.5, 0.802], STEEL, 0.11)
            s.disk([0, 0, 0.479], Z, 0.747, 0.818, BRONZE, 12)
        s.mark("shaft" + side, [-34.25, 10.5, 14.41 * sign], "frame")
        s.rod(ZERO, X, 0.36, NICKEL, 12)
        s.mark("main" + side, [0.4, 10.5, 15.54 * sign], "frame")
        with s.at(ZERO, mirror):
            s.box([0, 0, 0], [48.5, 1.96, 0.98], STEEL, 0.23, 8)
            s.box([0, 0, 0.477], [38.92, 0.86, 0.06], BLACK, 0.03)
            s.box([0, -0.16, 0.524], [37.85, 0.25, 0.057], BRONZE, 0.026)
            for d in SIDES:
                x = 24.25 * d
                s.disk([x, 0, 0], Z, 1.37 if d < 0 else 1.96, 1.29, NICKEL, 18, 0.13)
                s.disk([x, 0, 0.63], Z, 1.04 if d < 0 else 1.35, 0.31, BRONZE, 16, 0.05)
                s.disk([x, 0, 1.01], Z, 0.87 if d < 0 else 1.07, 0.53, STEEL, 6, 0.07)
                s.disk([x, 0, 1.30], Z, 0.28, 0.105, OIL, 8)


def underframe(s):
    buffers(s)
    s.box([0, 17.41, 0], [73.23, 6.08, 10.01], COAL, 0.46, 6)
    for d in SIDES:
        s.box([38.14 * d, 13.34, 0], [2.2, 8.21, 31.51], OXIDE, 0.28, 3.14)
        s.box([37.93 * d, 17.44, 0], [3.24, 0.94, 31.8], INK, 0.11)
        s.box([34 * d, 19.81, 0], [7.76, 4.92, 24], BLACK, 0.37)
        s.rod([20.5 * d, 10.5, -8.4], [20.5 * d, 10.5, 8.4], 1.64, BLACK, 12)
    for d in SIDES:
        with s.at(ZERO, np.diag([1, 1, d])):
            s.box([0, 14.03, 5.64], [71.8, 14.81, 1.69], BLACK, 0.35, 7)
            s.box([0, 7.35, 5.65], [73.5, 1, 2.15], OXIDE, 0.16)
            for x in [-20.5, 20.5]:
                s.box([x, 10.8, 5.92], [5.49, 8.35, 2.18], COAL, 0.23)
            s.disk([0.48, 13.9, 6.44], Z, 3.6, 0.74, COAL, 20, 0.16)
            s.disk([0.48, 13.9, 6.8], Z, 2.94, 0.26, OIL, 18)
            s.box([0, 17.8, 6.7], [17.3, 2, 1.3], RUBY, 0.17)
            for x in [-8.28, -4.3, 4.3, 8.28]:
                s.fix([x, 17.83, 7.39], Z, 0.54, CAST)
            s.box([-2.64, 19.35, 8.87], [13.41, 5.86, 4.56], INK, 0.36, 4)
            s.disk([2.13, 19.5, 11.13], Z, 1.71, 0.44, LEAD, 16, 0.08)
            s.fix([2.13, 19.5, 11.43], Z, 0.79, BRASS)
            # Outside cylinder, oil cup and crosshead guides.
            s.box([-36.21, 14.14, 12.76], [3.52, 10.5, 4.45], FOREST, 0.66)
            s.disk([-36.68, 10.5, 13.35], X, 3.36, 4.91, JADE, 28, 0.23)
            for x in [-38.55, -34.64]:
                s.disk([x, 10.5, 13.35], X, 3.42, 0.63, BRASS, 28, 0.1)
                if s.fine:
                    for t in angles(8)[:-1]:
                        s.dome(
                            [x - 0.63, 10.5 + cos(t) * 2.61, 13.35 + sin(t) * 2.61], -X, 0.23, BRONZE
                        )
            for j in SIDES:
                s.box([-27.4, 10.5 + j * 2.284, 14.41], [13.77, 0.55, 0.82], STEEL, 0.116)
            s.disk([-34.13, 10.5, 14.41], X, 1.073, 0.836, CAST, 14, 0.15)
            s.rod([-35.44, 13.48, 15.23], [-35.44, 18.53, 15.23], 0.54, BRONZE)
            s.disk([-35.44, 18.09, 15.23], Y, 1, 1.58, BRASS, 12, 0.19)
            s.pipe(
                [[-35.26, 14, 14.47], [-34.3, 18.9, 13.26], [-30, 20, 12], [-27, 22.8, 10.55]],
                0.78,
                COPPER,
                9,
                Z,
            )
            # Back step, handrails and the suspended sand box.
            for x in [27.74, 34.47]:
                s.box([x, 15.23, 14.78], [0.62, 14.35, 1], CAST, 0.11)
            for y in [8.41, 13.39, 18.39]:
                s.box([31.05, y, 14.69], [7.68, 0.52, 4.08], LEAD, 0.12)
                s.box([31.05, y, 16.68], [7.31, 0.46, 0.16], BRASS, 0.069)
            s.box([7.11, 18.94, 11.24], [4.7, 5.81, 4.38], FOREST, 0.51)
            s.pipe(
                [[7, 17, 11.3], [7, 14, 10.66], [7.39, 5.46, 9.4], [8.75, 3.05, 8.9]],
                0.44,
                BRONZE,
                7,
                Z,
            )
    s.box([0, 22.67, 0], [76.86, 1.06, 30.91], INK, 0.28, 4)
    for d in SIDES:
        s.box([0, 22.51, d * 15.43], [76.88, 1.6, 0.74], FOREST, 0.115)
        s.box([0, 22.74, d * 15.81], [76.5, 0.31, 0.119], GOLD, 0.033)
        for x in np.linspace(-37, 37, 14):
            s.dome([x, 22.15, d * 15.85], d * Z, 0.177, BRONZE, 6)
        s.box([d * 37.72, 22.59, 0], [1.43, 1.53, 31.24], LEAD, 0.13)
        for v in SIDES:
            s.strut(
                [d * 36, 16, v * 11.7], [d * 32.25, 22.45, v * 11.7], [2.74, 1.71], BLACK, 0.2, Z
            )


def lamp(s, point, normal):
    with s.at(point, frame(normal)):
        s.disk([0, -1, 0], Y, 2.46, 3.38, INK, 22, 0.24)
        s.disk([0, 0.81, 0], Y, 2.23, 0.74, BRASS, 22, 0.13)
        s.disk([0, 1.18, 0], Y, 1.91, 0.24, BLACK, 22)
        s.dome([0, 1.285, 0], Y, 1.68, LAMP, 22, 0.29)
        s.turn_ring([0, 1.25, 0], Y, 1.86, 0.117, GOLD, 22, 6)


def face(s):
    # The smoke box door is built facing the end of the headshunt.
    with s.at([-31.06, 32.67, 0], frame(-X, Z)):
        s.disk(ZERO, Y, 9.39, 1.85, BLACK, 52, 0.32)
        s.disk([0, 1.01, 0], Y, 8.56, 0.59, INK, 48, 0.17)
        s.turn_ring([0, 0.86, 0], Y, 8.67, 0.19, CAST, 48)
        s.turn(
            ZERO,
            Y,
            [
                (1.19, 7.93),
                (1.58, 7.89),
                (2.04, 7.24),
                (2.44, 5.93),
                (2.76, 4.12),
                (2.94, 2.04),
                (3.01, 0),
            ],
            LEAD,
            52,
        )
        s.turn_ring([0, 1.54, 0], Y, 7.86, 0.21, BLACK, 52)
        for i, t in enumerate(angles(28)[:-1]):
            s.dome([8.98 * sin(t), 0.925, 8.98 * cos(t)], Y, 0.262, CAST, 7)
            if i % 4 == 0:
                with s.at([8 * sin(t), 1.52, 8 * cos(t)], rot(Y, t)):
                    s.box([0, 0.22, -0.58], [0.81, 0.72, 2.34], CAST, 0.16)
                    s.fix([0, 0.65, 0.26], Y, 0.41, STEEL)
        s.disk([0, 3, 0], Y, 1.39, 0.76, BLACK, 16, 0.19)
        s.disk([0, 3.52, 0], Y, 0.85, 1.01, BRASS, 10, 0.09)
        for i, t in enumerate([0.23, 2.71]):
            with s.at([0, 3.72 + i * 0.36, 0], rot(Y, t)):
                s.rod(ZERO, [0, 0, 3.68], 0.268, STEEL)
                s.blob([0, 0, 3.67], [0.45, 0.42, 0.72], GOLD, 9)
        for v in SIDES:
            s.box([-4.28, 2.51, 3.11 * v], [5.75, 0.66, 1.06], BLACK, 0.24)
            s.disk([-7.32, 2.12, 3.11 * v], Z, 0.79, 2.55, CAST, 12, 0.156)
            s.dome([-7.32, 2.12, 3.11 * v + 1.27], Z, 0.54, BRONZE)
    s.box([-36.1, 24.49, 0], [2.53, 3.77, 2.85], BLACK, 0.23)
    lamp(s, [-36.63, 27.54, 0], -X)
    s.disk([-35.9, 30.33, 0], Y, 1.19, 0.85, BRASS, 12, 0.13)
    s.pipe(
        [[-36.12, 30, -0.91], [-36.12, 31.65, -0.79], [-36.12, 31.95, 0.39], [-36.12, 30, 0.91]],
        0.18,
        BLACK,
        6,
        X,
    )


def boiler(s):
    s.disk([-5.94, 32.67, 0], X, 8.89, 39.05, JADE, 60, 0.31)
    for p in [-17.55, -10.33, -2.91, 4.38, 10.2]:
        s.disk([p, 32.67, 0], X, 9.0, 0.606, BRASS, 52, 0.086)
        if s.fine:
            s.disk([p + 0.49, 32.67, 0], X, 8.962, 0.1, LINING, 52)
    s.disk([-25.42, 32.67, 0], X, 9.14, 10.87, LEAD, 60, 0.23)
    s.disk([-19.82, 32.67, 0], X, 9.18, 0.92, BLACK, 48, 0.16)
    s.box([-25.4, 24.69, 0], [10.16, 3.41, 11.12], INK, 0.77)
    for d in SIDES:
        for x in [-30.1, -28.86, -21.8]:
            for h in np.arange(-1.04, 1.27, 0.25):
                s.dome(
                    [x, 32.67 + 9.12 * sin(h), d * 9.12 * cos(h)],
                    [0, sin(h), d * cos(h)],
                    0.23,
                    CAST,
                    6,
                )
        s.box([-25.51, 24.43, d * 8.27], [6.38, 2.86, 5.49], BLACK, 0.34)
        s.box([-25.51, 25.99, d * 8.27], [6.68, 0.56, 5.83], INK, 0.16)
        for i in range(3):
            s.box([-27.65 + 2.1 * i, 26.31, d * 8.27], [0.49, 0.16, 5.75], CAST, 0.055)
        s.rod([-31, 34.39, d * 10.27], [-19.51, 34.39, d * 10.27], 0.243, BRASS)
        for x in [-29.93, -21.66]:
            s.disk([x, 34.39, d * 9.75], Z, 0.315, 1.67, BRONZE, 10)
            s.blob([x, 34.39, d * 10.27], [0.441, 0.434, 0.434], GOLD, 9)
        s.pipe(
            [
                [-20.51, 26.46, 8.92 * d],
                [-24.8, 28.15, 9.65 * d],
                [-29.65, 27.89, 10 * d],
                [-30.04, 23.2, 12 * d],
            ],
            0.358,
            COPPER,
            9,
            Z,
        )
    # Chimney. Leave the bore open so the rim survives a grazing view.
    with s.at([-25.52, 40.33, 0]):
        s.turn(
            ZERO,
            Y,
            [
                (0, 5.27),
                (1, 5.08),
                (1.42, 4.7),
                (1.76, 3.88),
                (2.59, 3.06),
                (3.9, 2.83),
                (8.3, 3.21),
                (9.48, 3.65),
                (10.35, 4.2),
            ],
            INK,
            44,
        )
        s.turn(
            ZERO,
            Y,
            [
                (8.73, 3.47),
                (9.82, 4.12),
                (10.21, 4.58),
                (10.84, 4.62),
                (11.17, 4.44),
                (11.2, 4.18),
                (11.23, 3.76),
                (11.11, 3.61),
            ],
            COPPER,
            44,
        )
        s.turn(ZERO, Y, [(11.15, 3.72), (10.63, 3.41), (8.56, 2.64), (3, 2.34), (2.6, 0)], COAL, 36)
        s.turn_ring([0, 11.14, 0], Y, 4.12, 0.19, BRASS, 44)
        s.turn_ring([0, 2.12, 0], Y, 3.54, 0.224, CAST, 40)
        s.turn_ring([0, 8.79, 0], Y, 3.51, 0.143, BRONZE, 40)
    with s.at([-6.46, 40.12, 0]):
        s.turn(
            ZERO,
            Y,
            [
                (0, 5.92),
                (0.91, 5.83),
                (1.53, 5.01),
                (2.27, 4.72),
                (5.13, 4.72),
                (6.35, 4.44),
                (7.15, 3.64),
                (7.81, 2.11),
                (8, 0),
            ],
            BRASS,
            40,
        )
        s.turn_ring([0, 1.56, 0], Y, 5.17, 0.267, BRONZE, 40)
        s.disk([0, 7.96, 0], Y, 0.997, 0.75, GOLD, 16, 0.14)
    for d in SIDES:
        s.rod([-18.55, 40.13, 3.84 * d], [9.44, 40.13, 3.84 * d], 0.319, COPPER, 10)
        for x in [3.95, -14.43, -1.64]:
            s.disk([x, 40.12, 3.84 * d], X, 0.57, 0.48, BRASS, 10, 0.075)
    for x in [4.12, 6.98]:
        s.turn(
            [x, 41.1, 0],
            Y,
            [
                (0, 1.24),
                (0.74, 1.46),
                (1.88, 1.2),
                (2.01, 0.66),
                (2.42, 0.6),
                (2.96, 1.28),
                (3.52, 1.32),
                (3.88, 1),
                (3.91, 0),
            ],
            BRASS,
            16,
        )
    s.box([5.66, 44.77, 0], [6.73, 0.49, 0.9], BLACK, 0.154)
    s.pipe([[6.72, 44.78, 0], [8.11, 45.42, 0], [10, 44.04, 0], [10, 39.9, 0]], 0.239, STEEL, 7, Z)
    s.disk([-14.69, 41.4, 0], Y, 1.34, 0.96, FOREST, 18, 0.15)
    s.rod([-14.69, 41.5, 0], [-14.69, 45, 0], 0.59, BRONZE)
    s.disk([-14.69, 44.73, 0], Y, 0.904, 2.29, GOLD, 16, 0.15)


def outline(s, c, w, h, r, t, col):
    # Curved corners on a lining strip laid against a flat side.
    p = []
    for u, v, i in ((1, 1, 0), (-1, 1, 1), (-1, -1, 2), (1, -1, 3)):
        p.extend(
            arc([(w * 0.5 - r) * u, (h * 0.5 - r) * v, 0], r, i * pi * 0.5, (i + 1) * pi * 0.5, 4)
        )
    s.rope(np.array(p + [p[0]]) + c, t, col, 6, loop=True, guide=Z, ratio=1)


def insignia(s):
    # A little pear on the water tank. The same crest appears on the waybill.
    s.disk(ZERO, Z, 2.99, 0.17, BRASS, 36, 0.054)
    s.disk([0, 0, 0.098], Z, 2.73, 0.127, FOREST, 36)
    s.turn_ring([0, 0, 0.174], Z, 2.5, 0.081, GOLD, 32, 6)
    s.turn(
        [0, -1.62, 0.149],
        Y,
        [
            (0, 0.19, 0.025),
            (0.13, 0.85, 0.056),
            (0.57, 1.2, 0.084),
            (1, 1.26, 0.095),
            (1.52, 1.09, 0.086),
            (2.12, 0.71, 0.07),
            (2.46, 0.61, 0.062),
            (2.63, 0.04, 0.02),
        ],
        GOLD,
        18,
    )
    s.pipe([[0, 0.87, 0.18], [0.127, 1.49, 0.18], [0.51, 1.91, 0.18]], 0.094, BRASS, 6, Z)
    s.blob([-0.59, 1.42, 0.19], [0.705, 0.289, 0.098], GOLD, 10, basis=rot(Z, -0.49))
    for d in SIDES:
        s.dome([2.096 * d, 0, 0.174], Z, 0.146, GOLD, 7)


def tanks(s):
    for d in SIDES:
        with s.at([-4.81, 29.57, d * 14.51], np.diag([1, 1, d])):
            s.box([0, 0, -4.66], [29.59, 12.21, 9.32], JADE, 0.733, 0.94 if s.fine else 2.16)
            s.box([0, 6.12, -4.66], [29.82, 0.56, 9.75], FOREST, 0.21, 4)
            s.box([0, -5.77, 0.12], [29.08, 0.74, 0.51], FOREST, 0.094)
            for x in [-14.1, 14.1]:
                for y in np.linspace(-5, 5.1, 7):
                    s.dome([x, y, 0.019], Z, 0.201, shade(JADE, 1.12), 6)
            outline(s, [0, 0, 0.027], 26.56, 9.19, 1.56, 0.146, BRASS)
            if s.fine:
                outline(s, [0, 0, 0.019], 25.46, 8.08, 1.07, 0.058, LINING)
            insignia(s)
            for v in SIDES:
                # Mirror the decorative spear on either side of the insignia.
                with s.at([4 * v, 0, 0.069], np.diag([v, 1, 1])):
                    s.blob([3.26, 0, 0], [3.21, 0.146, 0.094], BRASS, 12)
                    s.blob([6.89, 0, 0], [0.49, 0.23, 0.109], BRASS, 9)
                    if s.fine:
                        for sign in SIDES:
                            s.pipe(
                                [
                                    [-0.78, 2.06 * sign, 0],
                                    [0.02, 1.42 * sign, 0],
                                    [2, 0.86 * sign, 0],
                                    [4.6, 0.82 * sign, 0],
                                ],
                                0.074,
                                BRASS,
                                6,
                                Z,
                            )
            s.disk([-8.14, 6.61, -3.39], Y, 2.21, 0.61, BLACK, 20, 0.12)
            s.disk([-8.14, 7.04, -3.39], Y, 1.94, 0.49, BRASS, 20, 0.112)
            s.pipe(
                [
                    [-8.84, 7.17, -3.39],
                    [-8.62, 7.79, -3.39],
                    [-7.64, 7.79, -3.39],
                    [-7.44, 7.17, -3.39],
                ],
                0.13,
                CAST,
                6,
                Z,
            )
            s.rod([-13.34, 7.76, -1.05], [13.34, 7.76, -1.05], 0.218, BRASS)
            for x in [-13.34, -2.71, 5.53, 13.34]:
                s.rod([x, 6.09, -1.05], [x, 7.76, -1.05], 0.246, FOREST)
                s.blob([x, 7.76, -1.05], [0.456, 0.369, 0.368], GOLD, 8)
            s.pipe(
                [
                    [-14.34, 3.46, -6.5],
                    [-15.7, 3.46, -6.5],
                    [-16.19, 3.36, -2.11],
                    [-16.32, 2.7, -1.06],
                    [-16.4, -3.03, -1.03],
                    [-15.6, -6.34, -1.45],
                ],
                0.31,
                BRASS,
                8,
                X,
            )


def number(s):
    s.box(ZERO, [10.85, 6.12, 0.44], BRASS, 0.199)
    s.box([0, 0, 0.208], [10.19, 5.36, 0.191], INK, 0.092)
    for v in SIDES:
        for d in SIDES:
            s.dome([v * 4.54, d * 1.93, 0.31], Z, 0.186, GOLD, 7)
    two = [
        [-3.47, 1.01],
        [-3.3, 1.43],
        [-2.81, 1.81],
        [-1.94, 1.93],
        [-1.19, 1.74],
        [-0.76, 1.19],
        [-0.72, 0.69],
        [-1.11, 0.17],
        [-2.31, -0.671],
        [-3.09, -1.38],
        [-3.44, -1.86],
    ]
    s.pipe([[x, y, 0.384] for x, y in two], 0.249, GOLD, 8, Z, 2)
    s.blob([-3.39, 1.04, 0.37], [0.352, 0.366, 0.238], GOLD, 10)
    s.box([-2.11, -1.85, 0.389], [3.21, 0.54, 0.265], GOLD, 0.079)
    s.box([-0.694, -1.544, 0.364], [0.34, 0.87, 0.21], GOLD, 0.069)
    s.box([1.93, 1.81, 0.374], [3.29, 0.54, 0.268], GOLD, 0.079)
    s.box([0.45, 1.54, 0.35], [0.36, 1.02, 0.24], GOLD, 0.069)
    s.pipe(
        [
            [3.343, 1.85, 0.391],
            [2.414, 0.524, 0.391],
            [1.584, -0.961, 0.391],
            [1.347, -1.864, 0.391],
        ],
        0.287,
        GOLD,
        8,
        Z,
    )
    s.box([1.35, -1.91, 0.389], [1.21, 0.43, 0.284], GOLD, 0.092)


def wall(s):
    # Pair of circular ports punched through a real double-sided sheet.
    s.box([0, -4.98, -0.406], [28, 1.91, 0.856], JADE, 0.138)
    s.box([0, 5.239, -0.406], [28, 1.614, 0.856], FOREST, 0.138)
    s.box([0, 0.177, -0.412], [9.78, 8.56, 0.856], JADE, 0.119)
    s.box([0, 6.641, -0.406], [22.99, 1.92, 0.856], FOREST, 0.184)
    for d in SIDES:
        x = d * 9.39
        s.box([d * 13.655, 0.177, -0.412], [0.69, 8.56, 0.856], JADE, 0.078)
        t = angles(s.count(40), pi * 0.25, pi * 2.25)
        inner = xyz(np.cos(t), np.sin(t), 0)
        outer = inner / np.max(abs(inner), axis=1)[:, None]
        c = np.array([x, 0.161, 0])
        for h, col in ((0, JADE), (-0.818, WARM)):
            ring = inner * 3.34
            s.grid(
                [outer * [4.55, 4.34, 1] + c + Z * h, ring + c + Z * h], col, closed=True, flip=h < 0
            )
        s.disk(c - Z * 0.3, Z, 3.65, 1.143, BRASS, 40, 0.14, 3.04)
        s.turn_ring(c + Z * 0.22, Z, 3.363, 0.194, GOLD, 40)
        s.turn_ring(c - Z * 0.73, Z, 3.39, 0.218, BRONZE, 32)


def inside(s):
    for i in range(10):
        s.box(
            [11.83 + i * 2.01, 23.62, 0],
            [1.93, 0.83, 27.64],
            shade(GUM, 1.24 + 0.115 * cos(i * 3)),
            0.12,
        )
    s.box([12.2, 29.41, 0], [5.88, 12.82, 17.72], BLACK, 0.88)
    s.disk([14, 32.26, 0], X, 6.92, 2.9, COAL, 36, 0.57)
    s.disk([15, 27.78, 0], X, 2.72, 1.44, CAST, 20, 0.23)
    s.rod([15.89, 27.92, 0], [16.5, 27.92, 4.4], 0.268, BLACK, 8)
    for i, z in enumerate([-3.14, 1.53, 5.2]):
        y = 38.96 - i * 1.71
        s.pipe([[14.82, 30, z], [15.56, 34, z], [14.77, y, z]], 0.218, COPPER, 9, Z)
        s.disk([15.05, y, z], X, 1.69, 0.94, BRASS, 16, 0.13)
        s.disk([15.54, y, z], X, 1.42, 0.093, WARM, 18)
        s.rod([15.69, y, z], [15.69, y + 0.836, z + cos(i) * 0.763], 0.111, INK, 6)
        s.dome([15.72, y, z], X, 0.214, BLACK)
        s.rod([14.98, 31.74, z], [17.46, 31.74, z], 0.32, BRASS)
        s.turn_ring([17.26, 31.74, z], X, 1.213, 0.214, OXIDE, 16, 6)
        for a in angles(3)[:-1]:
            s.rod(
                [17.26, 31.74, z], [17.26, 31.74 + 1.19 * cos(a), z + 1.19 * sin(a)], 0.13, OXIDE, 6
            )
    s.rod([19.46, 23.63, -9.34], [19, 33.89, -10.3], 0.533, BRASS)
    s.box([18.88, 34.02, -10.23], [4.03, 0.44, 1.15], GUM, 0.133)
    s.box([29.61, 27.09, 0], [2.42, 7.47, 27], wood("593121"), 0.271)
    s.box([28.36, 30.72, 0], [4.78, 0.939, 27.87], wood("935526"), 0.226)


def cab(s):
    inside(s)
    for x, d in ((9.68, -1), (31.21, 1)):
        with s.at([x, 39.59, 0], np.column_stack((-Z * d, Y, X * d))):
            wall(s)
            s.box([0, -11.43, -0.359], [28.43, 10.87, 0.87], FOREST, 0.19, 3)
    for d in SIDES:
        with s.at([0, 0, d * 14.33], np.diag([1, 1, d])):
            s.box([16.58, 28.48, -0.43], [14.32, 10.21, 0.95], JADE, 0.33, 2)
            s.box([17.05, 33.19, -0.31], [15.02, 0.774, 1.46], BRASS, 0.123)
            s.box([16.58, 23.93, -0.03], [14.43, 0.89, 0.724], FOREST, 0.17)
            for x in [10.01, 23.2]:
                s.box([x, 39.32, -0.297], [1.59, 12.29, 1.183], FOREST, 0.225)
                s.rod([x, 33.66, 0.591], [x, 44.66, 0.591], 0.176, BRASS)
                for y in [25, 26.72, 28.44, 30.15, 31.89]:
                    s.dome([x, y, 0.047], Z, 0.231, shade(JADE, 1.17), 6)
            s.box([30.11, 34.52, -0.392], [2.37, 21.95, 1.02], FOREST, 0.23)
            s.box([20.21, 44.26, -0.41], [21.02, 2.3, 1.13], JADE, 0.22)
            s.box([20.21, 44.72, 0.13], [21.02, 0.446, 0.34], BRASS, 0.089)
            s.box([16.63, 34.31, -0.52], [12.14, 1.77, 0.71], FOREST, 0.17)
            outline(s, [16.63, 39.23, 0.034], 11.63, 8.68, 1.259, 0.189, BRASS)
            for v in SIDES:
                with s.at([16.63 + 5.77 * v, 42.91, 0], np.diag([-v, 1, 1])):
                    s.strut([0, -1.2, -0.39], [1.56, 0.43, -0.39], [0.848, 0.62], FOREST, 0.17, Z)
            s.rod([16.65, 34.92, -0.23], [16.65, 43.27, -0.23], 0.209, FOREST)
            for x in [24.62, 28.55]:
                s.pipe(
                    [
                        [x - 0.22, 22.36, 0.373],
                        [x, 23.49, 1.04],
                        [x, 34.79, 1.04],
                        [x, 35.82, 0.826],
                        [x - 0.21, 36.33, -0.27],
                    ],
                    0.21,
                    BRASS,
                    8,
                    X,
                )
                s.dome([x, 23.57, 0.96], Z, 0.344, GOLD, 8)
            with s.at([16.61, 28.48, 0.13], np.diag([d, 1, 1])):
                number(s)
    # Arched folded roof and its rolled rain gutters.
    z = np.linspace(-16.281, 16.281, s.count(26) + 1)
    y = 49.48 - 0.0169 * z * z
    x = np.linspace(6.76, 34.07, s.count(10) + 1)[:, None]
    top = xyz(x, y, z)
    s.grid(top, LEAD)
    s.grid(top - Y * 0.82, WARM, flip=True)
    for d in SIDES:
        row = top[0 if d < 0 else -1]
        s.grid([row - Y * 0.84, row], INK, flip=d > 0)
        s.rope(row - Y * 0.49, 0.482, INK, 9, guide=X)
        eave = top[:, 0 if d < 0 else -1]
        s.rope(eave - Y * 0.37, 0.654, INK, 10, guide=Z)
        s.rope(eave - Y * 0.69 + Z * (0.471 * d), 0.12, BRONZE, 7, guide=Z)
    for x in [8, 13.23, 27.43, 32.88]:
        s.rope(xyz(x, y, z), 0.181, BLACK, 7, guide=X)
    s.box([20.35, 49.61, 0], [9.06, 0.97, 8.89], INK, 0.24)
    s.box([20.35, 50.18, 0], [9.57, 0.58, 9.65], BLACK, 0.222)
    for x in np.linspace(17, 23.6, 6):
        s.box([x, 50.44, 0], [0.592, 0.391, 7.644], CAST, 0.114)
    if s.fine:
        for v in SIDES:
            for x1 in np.linspace(8.91, 31.72, 11):
                s.dome(
                    [x1, 49.48 - 0.0169 * 15.46**2, 15.46 * v], [0, 0.89, 0.46 * v], 0.183, CAST, 7
                )
            s.rod([-25.62, 23.14, v * 13.42], [-25.62, 25.91, v * 13.42], 0.322, BLACK, 9)
            s.disk([-25.62, 25.47, v * 13.42], Y, 0.82, 0.861, BRASS, 12, 0.11)
            s.dome([-25.62, 25.95, v * 13.42], Y, 0.524, BRONZE, 8)
    # Rear coal bunker.
    s.box([34.7, 27.23, 0], [6.72, 8.27, 27.33], FOREST, 0.472, 3)
    s.box([34.7, 31.17, 0], [6.99, 0.84, 28.02], JADE, 0.171)
    s.box([34.7, 31.71, 0], [6.65, 0.49, 27.54], BRASS, 0.114)
    s.box([34.7, 31.92, 0], [5.69, 0.62, 25.46], COAL, 0.142)
    gen = np.random.default_rng(247)
    for _ in range(42):
        x = gen.uniform(32.37, 36.97)
        z = gen.uniform(-12.43, 12.43)
        s.blob(
            [x, 32.01, z],
            gen.uniform(0.82, 1.87, 3),
            shade(COAL, gen.uniform(0.75, 1.44)),
            6,
            nv=3,
            basis=rot(X, gen.uniform(-1, 1)),
            e=0.66,
        )
    lamp(s, [39.04, 27.65, 0], X)


def engine(fine=True):
    s = Shop(fine)
    s.mark("frame")
    underframe(s)
    boiler(s)
    face(s)
    tanks(s)
    cab(s)
    rods(s)
    return s
