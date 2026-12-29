"""A scale gauge, ladder and coiled feed at the service end of the branch."""

from math import sin, cos, pi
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
    INK,
    BLACK,
    BRASS,
    BRONZE,
    GUM,
    OAK,
    alloy,
    rot,
    shade,
    angles,
    wood,
)
from joinery import STONE, LEAD, ZINC, IVORY, OXBLOOD, GREEN, BATTEN, GRIT
from millwork import AQUA

WET = wood("935739", 1, 0.58)
RUSTED = alloy("553426", 0.713, 0.521)


def staging(s, gen):
    for i in SIDES:
        for j in SIDES:
            x, z = i * 13.646, j * 13.646
            s.box([x, -3.433, z], [7.421, 5.831, 7.421], GRIT, 0.43)
            s.box([x, -0.399, z], [7.678, 0.917, 7.678], STONE, 0.14)
            s.box([x, 0.443, z], [6.37, 0.951, 6.37], LEAD, 0.184)
            s.strut(
                [x, 0.164, z],
                [x * 0.883, 39.994, z * 0.883],
                [3.421, 3.421],
                BATTEN,
                0.278,
                step=5.667,
            )
            for u in SIDES:
                for v in SIDES:
                    if s.fine:
                        s.fix([x + u * 2.32, 1.0, z + v * 2.32], Y, 0.467, BRONZE)
    for j in range(4):
        with s.at(ZERO, rot(Y, j * pi / 2)):
            for k in range(2):
                y = 1.42 + k * 18.696
                for d in SIDES:
                    w = 13.53 - k * 0.81
                    z = w + 1.77 + d * 0.534
                    s.strut(
                        [w * d, y, z],
                        [-d * (w - 0.831), y + 18.104, z - 0.81],
                        [1.813, 0.939],
                        BATTEN,
                        0.082,
                        guide=X,
                        step=4.781,
                    )
                    s.dome([w * d, y, 15.983 - k * 0.81], Z, 0.657, CAST, 8, 0.581)
            for y in [2, 19.77, 38.16]:
                z = 14.469 - 0.0383 * y
                s.box([0, y, z], [2 * z + 3.572, 2.136, 1.846], BATTEN, 0.086, 4.839)
                for d in SIDES:
                    s.box([13.17 * d, y, z + 1.282], [5.214, 2.478, 0.579], RUSTED, 0.082)
                    s.fix([13.17 * d, y, z + 1.594], Z, 0.557, ZINC)
    for z in [-16, -9, 0, 9, 16]:
        s.box([0, 40.78, z], [42.77, 2.457, 2.62], OAK, 0.164, 4.789)
    for k in range(17):
        s.box(
            [(k - 8) * 2.652, 42.763, 1.843],
            [2.557, 1.834, 47.766],
            shade(OAK, gen.uniform(0.761, 1.036)),
            0.074,
            6.42,
        )


def tank(s, gen):
    s.disk([0, 56.654, 0], Y, 19.921, 25.794, GUM, 40, 0.24)
    for k in range(40):
        a = TAU * k / 40
        with s.at([0, 56.62, 0], rot(Y, a)):
            s.box(
                [0, 0, 19.967], [3.026, 25.21, 0.88], shade(WET, gen.uniform(0.786, 1.173)), 0, 6.97
            )
    for i, y in enumerate([44.39, 48.78, 56.64, 64.351, 69.095]):
        s.disk([0, y, 0], Y, 20.972, 1.649 if i in (0, 4) else 0.913, LEAD, 48, 0.086, 19.641)
        if s.fine:
            for t in angles(19)[:-1]:
                axis = sin(t) * X + cos(t) * Z
                s.dome(axis * 21.016 + Y * y, axis, 0.291, ZINC, 7)
    # Fan roof seams. The vent cap floats above the flashed neck, on four feet.
    s.disk(Y * 70.027, Y, 23.346, 1.472, AQUA, 12, 0.214)
    s.turn(Y * 70.718, Y, [(0, 23.348), (9.907, 2.971)], AQUA, 12)
    for t in angles(12)[:-1]:
        axis = sin(t) * X + cos(t) * Z
        s.rod(axis * 23.332 + Y * 70.654, axis * 2.96 + Y * 80.724, 0.263, shade(AQUA, 1.225), 6)
    s.disk(Y * 80.718, Y, 3.92, 1.431, LEAD, 12, 0.173)
    s.disk(Y * 82.779, Y, 2.367, 3.451, INK, 12)
    for i in range(3):
        s.disk(Y * (81.931 + i * 0.841), Y, 3.434, 0.423, AQUA, 12, 0.067)
    s.turn(Y * 84.188, Y, [(0, 4.026), (0.371, 4.026), (2.223, 0.167)], AQUA, 12)
    s.disk(Y * 86.611, Y, 0.773, 1.627, BRASS, 11, 0.121)
    for i in SIDES:
        x = i * 3.252
        s.pipe(
            [
                [x, 1.812, 24.56],
                [x, 25, 24.581],
                [x, 41.126, 24.56],
                [x, 53.436, 24.56],
                [x, 67.825, 24.56],
                [x, 70.133, 23.972],
                [x, 71.168, 20.821],
            ],
            0.46,
            LEAD,
            9,
        )
        for y in [15.538, 33.81]:
            s.rod([x, y, 24.571], [x, y, 12.587], 0.337, LEAD, 7)
    for y in np.arange(1.875, 69.869, 3.146):
        s.rod([-3.476, y, 24.591], [3.476, y, 24.591], 0.313, ZINC, 8)
    with s.at(Y * 56.233, rot(Y, 0.788)):
        s.box([0, 0, 21.123], [3.021, 26.573, 1.374], IVORY, 0.089, 4.538)
        for i in range(18):
            s.box(
                [0.686 if i % 3 else 0, (i - 8.5) * 1.415, 21.926],
                [1.238 if i % 3 else 2.711, 0.237, 0.235],
                LEAD,
            )
        s.box([2.016, 3.7, 22.542], [0.313, 19.13, 0.279], BRASS)
        s.box([0.317, -5.871, 22.318], [4.491, 1.72, 0.764], OXBLOOD, 0.151)
        s.rod([1.973, 13.07, 22.567], [1.973, 13.07, 20.171], 0.377, BRONZE, 8)


def service(s):
    s.pipe(
        [
            [7.0, 44.721, 0],
            [7, 11.174, 0],
            [7, 4.0, 2.11],
            [8, 2.583, 13.42],
            [10, 2.583, 25.941],
            [18.59, 1.676, 40.186],
            [18.63, 1.676, 59.421],
        ],
        1.516,
        LEAD,
        13,
    )
    with s.at([18.63, 0, 59.418]):
        s.box([0, -4.0, 0], [11.642, 9.142, 10.41], STONE, 0.475, 4.471)
        s.turn(
            ZERO,
            Y,
            [
                (0.4, 4.101),
                (2.541, 4.101),
                (4.108, 2.814),
                (9.34, 2.479),
                (10.417, 1.776),
                (43.0, 1.636),
            ],
            GREEN,
            18,
        )
        for y, r in [(1.71, 4.364), (4.223, 3.017), (9.724, 2.767), (31.9, 1.961), (46.873, 2.237)]:
            s.disk(Y * y, Y, r, 1.017, BRONZE, 16, 0.103)
        s.disk(Y * 44.73, Y, 1.977, 14.814, LEAD, 17, 0.216)
        s.pipe(
            [
                [0, 48.526, 0],
                [0, 52.39, 0],
                [-2.844, 54.118, 0],
                [-9.26, 54.547, 0],
                [-25.316, 54.547, 0],
                [-29.923, 54.377, 0],
                [-32.833, 53.168, 0],
                [-33.112, 49.937, 0],
            ],
            1.441,
            GREEN,
            13,
        )
        s.rod([0, 48.0, 0], [0, 62.063, 0], 0.607, BRASS, 9)
        s.disk(Y * 61.17, Z, 1.964, 1.417, BRONZE, 14, 0.17)
        s.rod([-29.138, 55.418, 0], [0.287, 61.898, 0], 0.241, BLACK, 7)
        s.rod([0.287, 61.901, 0], [11.357, 52.517, 0], 0.241, BLACK, 7)
        s.rod([0, 51.653, 0], [11.554, 51.653, 0], 1.012, GREEN, 9, True)
        s.disk([11.313, 51.679, 0], X, 2.631, 4.977, BLACK, 14, 0.318)
        for x in [-8.831, -23.164, -28.814]:
            s.disk([x, 54.547, 0], X, 1.697, 0.625, BRONZE, 13, 0.061)
        s.disk([-33.14, 50.77, 0], Y, 1.728, 0.821, BRASS, 16, 0.076)
        s.turn(
            [-33.12, 50.324, 0],
            -Y,
            [
                (0, 1.604),
                (1.294, 1.671),
                (6.56, 1.923, 1.542, 0.536, 0.34),
                (10.632, 2.371, 1.224, 1.136, 0.889),
            ],
            RUSTED,
            17,
        )
        # Hand wheel and stem of the feed valve.
        s.rod([0, 10.67, 0], [0, 10.67, 4.348], 0.64, BRONZE, 9)
        s.turn_ring([0, 10.66, 4.459], Z, 2.866, 0.36, OXBLOOD, 22, 7)
        for i in range(5):
            with s.at([0, 10.66, 4.459], rot(Z, TAU * i / 5)):
                s.rod(ZERO, Y * 2.83, 0.249, OXBLOOD, 6)
        s.fix([0, 10.66, 4.434], Z, 0.621, BRASS)


def tower(fine):
    s = Shop(fine)
    gen = np.random.default_rng(6301)
    with s.at([-467, 0, -91]):
        staging(s, gen)
        tank(s, gen)
        service(s)
    return s
