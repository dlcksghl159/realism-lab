"""Two crossings at different heights. Copper rivets over the cut, rope near the orchard."""

import numpy as np

from parts import (
    Shop,
    Y,
    Z,
    ZERO,
    SIDES,
    rot,
    xyz,
    shade,
    paint,
    wood,
    material,
    CAST,
    BLACK,
    BRONZE,
    OAK,
    GUM,
)
from track import BRIDGE, SPAN
from field import creek

STONE = material("847464", 10, 0.727)
RUSTIC = paint("96422b", 0.56, 0.714)
RIM = paint("653026", 0.496, 0.73)
TEAL = paint("335657", 0.367, 0.617)
GREY = paint("363e3d", 0.441, 0.674)
ROPE = material("c2a16a", 5, 0.768)


def railway(s, gen):
    with s.at([BRIDGE, 0, 0]):
        for sign in SIDES:
            with s.at(ZERO, np.diag([sign, 1, 1])):
                # Stepped stone abutments project beyond the ironwork.
                s.box([52.08, -15.026, 0], [19.78, 17.365, 46.61], shade(STONE, 0.71), 0.571, 7)
                for j in range(4):
                    for k in range(6):
                        z = (k - 2.5) * 7.88 + (j % 2) * 1.233
                        s.box(
                            [42.113, -21.76 + j * 4.14, z],
                            [3.28, 4.11, 7.805],
                            shade(STONE, gen.uniform(0.754, 1.23)),
                            0.329,
                            4,
                        )
                s.box([48.198, -7.491, 0], [15.637, 3.513, 49.27], shade(STONE, 1.131), 0.515, 7)
                for side in SIDES:
                    s.box([48.411, -5.789, 18.934 * side], [9.19, 1.353, 5.559], CAST, 0.153)
                    s.box([51.773, -7.384, 22.466 * side], [7.97, 12.736, 6.05], STONE, 0.381)
                    s.box(
                        [51.773, -0.958, 22.466 * side],
                        [8.446, 0.937, 6.244],
                        shade(STONE, 1.333),
                        0.376,
                    )
                    s.box(
                        [51.773, -0.222, 22.466 * side],
                        [7.5, 0.712, 5.452],
                        shade(STONE, 1.122),
                        0.213,
                    )
                    s.box([55.434, -0.827, 22.466 * side], [0.518, 1.248, 4.462], RIM, 0.124)
        # The stone supports the deck. Parallel stringers sit below the ties.
        for z in [-13.521, -6.541, 6.541, 13.521]:
            s.box([0, -7.159, z], [SPAN, 2.736, 1.498], GREY, 0.237, 9)
        for x in np.linspace(-45.39, 45.39, 9):
            s.box([x, -8.486, 0], [1.721, 2.36, 40.461], GREY, 0.213)
        for d in SIDES:
            with s.at(ZERO, np.diag([1, 1, d])):
                s.box([0, -5.343, 17.44], [108, 3.68, 1.731], RIM, 0.163, 11)
                s.box([0, -7.941, 19.197], [99.18, 7.192, 0.978], RUSTIC, 0.177, 5)
                for y in [-11.47, -4.53]:
                    s.box([0, y, 19.197], [99.29, 0.895, 2.499], RIM, 0.129, 11)
                if s.fine:
                    for x in np.linspace(-48, 48, 19):
                        s.box([x, -7.903, 19.839], [0.863, 6.316, 0.669], shade(RIM, 1.094), 0.117)
                for x in np.linspace(-46.3, 46.3, 26):
                    s.box(
                        [x, -3.547, 17.65],
                        [3.642, 0.753, 5.442],
                        shade(GUM, gen.uniform(0.976, 1.451)),
                        0.086,
                    )
                # A low, cambered Warren truss. Check the moving buffers and rods.
                x = np.linspace(-47.2, 47.2, 9)
                y = 6.04 + 7.91 * (1 - (x / 47.2) ** 2)
                for step in range(8):
                    a, b = x[step : step + 2]
                    u, v = y[step : step + 2]
                    s.strut([a, u, 19.31], [b, v, 19.31], [1.72, 1.334], RUSTIC, 0.161, Z)
                    s.strut(
                        [a, u - 0.541, 19.31], [b, v - 0.541, 19.31], [2.332, 0.516], RIM, 0.116, Z
                    )
                    start = -3.527
                    if step % 2:
                        s.strut([a, u, 19.31], [b, start, 19.31], [0.921, 1.132], RUSTIC, 0.163, Z)
                    else:
                        s.strut([a, start, 19.31], [b, v, 19.31], [0.921, 1.132], RUSTIC, 0.163, Z)
                for i, (a, h) in enumerate(zip(x, y)):
                    s.strut(
                        [a, -4.71, 19.31],
                        [a, h, 19.31],
                        [1.299, 0.793 if i % 2 else 1.22],
                        RIM,
                        0.113,
                        Z,
                    )
                    for y0 in [h, -2.47]:
                        s.box([a, y0, 20.103], [2.792, 2.663, 0.459], RUSTIC, 0.098)
                        if s.fine:
                            for t in SIDES:
                                s.dome([a + t * 0.69, y0 + t * 0.55, 20.35], Z, 0.263, BRONZE, 7)
                        else:
                            s.dome([a, y0, 20.35], Z, 0.391, BRONZE, 7)


def footpath(s, gen):
    center = creek(166)
    with s.at([center, 0, 166]):

        def deck(x):
            return -0.312 - 4.967 * (abs(x) / 49.876) ** 2

        for d in SIDES:
            for z in SIDES:
                s.disk([d * 34, -14.918, z * 6.221], Y, 1.739, 23.42, GUM, 10, 0.222)
                s.disk([d * 34, -10.485, z * 6.221], Y, 1.836, 1.16, BLACK, 10)
            s.box([d * 34, -6.274, 0], [3.64, 2.341, 19.38], OAK, 0.237)
            s.box([d * 44.353, -10.75, 0], [9.976, 9.162, 19.715], STONE, 0.59)
            for z in SIDES:
                s.strut(
                    [d * 34, -11.96, z * 6.221],
                    [d * 17, -3.04, z * 6.221],
                    [2.366, 1.913],
                    GUM,
                    0.211,
                    Z,
                )
        for z in [-7.288, 7.288]:
            x = np.linspace(-49, 49, 16)
            for a, b in zip(x, x[1:]):
                s.strut(
                    [a, deck(a) - 1.644, z], [b, deck(b) - 1.644, z], [1.936, 2.1], GUM, 0.133, Z
                )
        for x in np.linspace(-49.67, 49.67, 27):
            with s.at([x, deck(x), 0], rot(Z, -x * 0.004)):
                s.box(
                    [0, 0, 0],
                    [3.696, 1.171, 18.347],
                    shade(wood("b99268", 2), gen.uniform(0.823, 1.137)),
                    0.131,
                    7,
                )
                if s.fine:
                    for d in SIDES:
                        s.dome([-0.218, 0.579, d * 7.233], Y, 0.263, BLACK, 7)
        for side in SIDES:
            x = np.linspace(-45.486, 45.486, 7)
            for a in x:
                s.box([a, deck(a) + 4, 8.61 * side], [1.811, 13.124, 1.896], OAK, 0.263)
                s.box([a, deck(a) + 10.462, 8.61 * side], [2.089, 0.731, 2.129], GUM, 0.172)
            for a, b in zip(x, x[1:]):
                for h in [4.76, 9.38]:
                    t = np.linspace(0, 1, 7)
                    k = 0.291 if h < 6 else 0.388
                    x0 = a + (b - a) * t
                    y = deck(x0) + h - 5.739 * t * (1 - t)
                    s.rope(xyz(x0, y, side * 8.614), k, ROPE, 6, guide=Z)


def crossings(fine):
    s = Shop(fine)
    gen = np.random.default_rng(4261)
    railway(s, gen)
    footpath(s, gen)
    return s
