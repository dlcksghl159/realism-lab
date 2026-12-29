"""An interchangeable underframe and eight distinguishable loads."""

from math import cos, sin, pi
import numpy as np

from engine import buffers
from parts import (
    X,
    Y,
    Z,
    ZERO,
    SIDES,
    TAU,
    Shop,
    angles,
    xyz,
    rot,
    unit,
    shade,
    paint,
    material,
    wood,
    alloy,
    OAK,
    PINE,
    GUM,
    BRASS,
    GOLD,
    STEEL,
    NICKEL,
    BLACK,
    BRONZE,
    COAL,
    CAST,
    INK,
    FOREST,
    OXIDE,
    WARM,
    LINING,
)

SKY = paint("55899b")
CREAM = paint("f4e6c7")
ZINC = alloy("c3c7c6", 0.396, 0.763)
SLATE = paint("3f4c58")
HEMP = material("d1ac70", 5, 0.81)
LEAF = material("577332", 8, 0.59)
PEAR = material("739433", 8, 0.644)
DECK = 16.4


def axles(s):
    for j, x in enumerate([-19, 19]):
        s.mark("axle" + str(j), [x, 6, 0], "chassis")
        s.rod([0, 0, -11.7], [0, 0, 11.7], 0.947, BLACK)
        for d in SIDES:
            with s.at(d * 8.7 * Z, np.diag([1, 1, d])):
                # The back of the disk carries the flange.
                s.disk([0, 0, -1.23], Z, 6.55, 0.43, CAST, 48, 0.105, 5.19)
                s.disk([0, 0, 0], Z, 6, 2.23, STEEL, 48, 0.093, 5.13)
                s.disk([0, 0, 0.12], Z, 5.41, 1.76, BLACK, 36, 0.156)
                s.disk([0, 0, 1.07], Z, 5.14, 0.41, COAL, 32, 0.101, 4.34)
                s.disk([0, 0, 1.13], Z, 2.32, 0.89, CAST, 20, 0.131)
                if s.fine:
                    for a in angles(6)[:-1]:
                        s.disk([3.466 * cos(a), 3.466 * sin(a), 1.03], Z, 0.41, 0.13, COAL, 7)


def wagon(fine):
    s = Shop(fine)
    s.mark("chassis")
    buffers(s, end=29, car=True)
    s.box([0, 14.52, 0], [57.82, 1.73, 29.76], GUM, 0.23, 9)
    s.box([0, 11.54, 0], [51.96, 4.17, 11.92], INK, 0.53, 10)
    for i, z in enumerate(np.linspace(-13.224, 13.224, 9)):
        s.box(
            [0, 15.76, z],
            [57.36, 1.28, 3.26],
            shade(OAK, 1.057 + 0.095 * sin(17 * i)),
            0.134 if fine else 0,
            6,
        )
    for d in SIDES:
        s.box([26.99 * d, 11.92, 0], [2.55, 6.67, 30.79], BLACK, 0.28)
        s.box([28.37 * d, 14.9, 0], [0.63, 1.19, 30.91], OXIDE, 0.16)
        with s.at(ZERO, np.diag([1, 1, d])):
            s.box([0, 13.76, 13.48], [55.82, 3.531, 3.09], BLACK, 0.259, 9)
            s.box([0, 12.51, 14.81], [56.78, 0.54, 1.29], CAST, 0.081)
            s.box([0, 15.87, 14.93], [57.02, 1.08, 0.84], GUM, 0.116)
            s.box([0, 13.93, 15.124], [12.61, 1.97, 0.3], INK, 0.099)
            for x in [-26.2, -11.3, 11.3, 26.2]:
                s.dome([x, 13.69, 15.06], Z, 0.366, BRONZE, 7)
            # Brake linkage and leaf springs, clear of the turning tyres.
            s.rod([-11.4, 9.18, 11.67], [11.17, 9.18, 11.67], 0.377, CAST)
            s.strut([1.98, 12.39, 13.46], [0.53, 7.344, 13.46], [1.23, 0.75], BLACK, 0.156, Z)
            s.rod([0.62, 7.52, 13.46], [8.72, 8.91, 14.87], 0.286, STEEL)
            s.disk([0.66, 7.62, 13.88], Z, 0.659, 0.77, BRONZE, 9)
            for x in [-19, 19]:
                for k in range(3 if fine else 1):
                    u = np.linspace(-7 + k * 0.664, 7 - k * 0.664, 8)
                    p = xyz(x + u, 8.51 + 0.035 * u * u + k * 0.677, 12.51)
                    s.rope(p, 0.449, CAST if k != 1 else BLACK, 6, guide=Z, ratio=0.91)
                s.box([x, 8.71, 12.51], [1.91, 6.63, 2.03], BLACK, 0.153)
                s.box([x, 6, 12.72], [4.93, 4.69, 2.32], CAST, 0.261)
                s.box([x, 6.16, 14.01], [4.06, 3.61, 0.73], BLACK, 0.123)
                s.disk([x, 6.14, 14.53], Z, 1.479, 0.58, BRONZE, 14, 0.13)
                s.dome([x, 6.14, 14.82], Z, 0.98, BLACK, 10)
                for v in SIDES:
                    s.box([x + v * 6.63, 11.29, 12.62], [0.88, 3.92, 1.48], BLACK, 0.137)
                    s.fix([x + v * 6.63, 10.28, 13.51], Z, 0.52, CAST)
                    s.strut(
                        [x + v * 3, 12.32, 11.7],
                        [x + v * 1.63, 5.44, 11.7],
                        [0.79, 1.01],
                        CAST,
                        0.126,
                        Z,
                    )
    axles(s)
    return s


def coupling():
    s = Shop()
    s.box(ZERO, [14, 0.748, 1.776], BLACK, 0.172)
    for d in SIDES:
        s.disk([7 * d, 0, 0], Y, 1.39, 0.925, STEEL, 12, 0.136, 0.672)
    return s


def base(s, mat, y=1.89, edge=BLACK, extra=True):
    # Raised goods bed. Pieces on it use the same origin as the interchangeable carriage.
    s.box([0, y * 0.5 - 0.136, 0], [56.49, y + 0.273, 28.39], shade(mat, 0.921), 0.198, 6)
    for d in SIDES:
        s.box([0, y * 0.5, d * 14.67], [57.22, y + 0.34, 1.14], mat, 0.16, 6)
        s.box([0, y - 0.079, d * 15.19], [57, 0.49, 0.59], edge, 0.079)
        s.box([27.97 * d, y * 0.5, 0], [1.28, y + 0.24, 29.48], mat, 0.169)
        if extra:
            for x in [-26, -19, -9, 0, 9, 19, 26]:
                s.dome([x, y * 0.42, d * 15.27], Z * d, 0.293, edge, 6)


def planks(s, n, height, col, brace, posts=5, lining=None):
    for d in SIDES:
        v = np.linspace(-27, 27, posts)
        for i in range(n):
            c = shade(col, 0.965 + 0.093 * sin(i * 19 + d * 11))
            s.box([0, (i + 0.5) * height, d * 14.19], [56, height - 0.04, 1.053], c, 0.137, 6)
            s.box(
                [d * 27.39, (i + 0.5) * height, 0],
                [0.94, height - 0.043, 27.6],
                shade(c, 1.078),
                0.153,
                5,
            )
        y = n * height
        for x in v:
            s.box([x, y * 0.5, d * 14.92], [1.3, y + 0.43, 0.737], brace, 0.108, 5)
            ys = [0.87, y - 0.81] if s.fine else [y - 0.82]
            for yp in ys:
                s.dome([x, yp, d * 15.294], d * Z, 0.36, STEEL, 7)
        s.box([0, y, 14.48 * d], [56.481, 0.49, 1.946], lining or brace, 0.139, 6)
        s.box([27.63 * d, y, 0], [1.52, 0.49, 28.7], lining or brace, 0.14, 6)


def fruit(s, gen):
    red = paint("bd3622", 0.454)
    ripe = paint("dd3218", 0.302, 0.154)
    base(s, red, 2.36, BRONZE)
    planks(s, 3, 2.76, wood("a73920"), wood("6f4030", 1), 5, wood("d68447"))
    s.box([0, 5.37, 0], [53.87, 5.31, 27], wood("673225"), 0.21, 5)
    for x in [0, -26.11, 26.11]:
        s.box([x, 9.44, 0], [1.04, 5.68, 26.99], OAK, 0.102)
    for d in SIDES:
        for x in [-13.19, 13.19]:
            for i in range(2):
                s.box(
                    [x, 8.84 + 1.74 * i, d * 12.8],
                    [25.47, 1.45, 0.841],
                    shade(PINE, 0.84 + 0.117 * i),
                    0.089,
                    5,
                )
            s.box([x, 4.69, d * 14.97], [13.17, 4.96, 0.334], red, 0.119)
            if s.fine:
                s.box([x, 4.69, d * 15.17], [12.36, 4.27, 0.129], shade(red, 0.73), 0.06)
            # Stencilled fruit.
            for v in SIDES:
                s.blob([x + v * 0.57, 4.532, d * 15.31], [1.167, 1.351, 0.144], CREAM, 10)
            s.blob([x + 0.66, 6.046, d * 15.38], [0.874, 0.349, 0.152], CREAM, 8, basis=rot(Z, 0.46))
    for x in [-13.056, 13.056]:
        for tier in range(2):
            n = 3 - tier
            for i in range(n):
                for j in range(n):
                    t = np.array(
                        [
                            x + (i - (n - 1) * 0.5) * 8.21,
                            10.71 + 5.71 * tier,
                            (j - (n - 1) * 0.5) * 8.12,
                        ]
                    ) + gen.uniform(-0.33, 0.33, 3)
                    scale = gen.uniform(0.93, 1.065)
                    with s.at(t, rot(Y, gen.uniform(0, TAU)) @ rot(X, gen.uniform(-0.47, 0.47))):
                        colour = shade(ripe, gen.uniform(0.835, 1.12))
                        if gen.random() < 0.28:
                            colour = paint("ee631f", 0.34, 0.178)

                        def lobe(p, a, scale=scale):
                            p[..., [0, 2]] *= (1 + 0.033 * np.cos(a * 5.0))[..., None]
                            return p * scale

                        s.loft(
                            [
                                (-3.52, 0.1),
                                (-3.62, 1.44),
                                (-3.22, 2.44),
                                (-1.73, 3.347),
                                (0.339, 3.998),
                                (2.29, 3.67),
                                (3.32, 2.723),
                                (3.66, 1.664),
                                (3.13, 0.614),
                                (2.72, 0.033),
                            ],
                            colour,
                            14 if s.fine else 8,
                            fn=lobe,
                        )
                        if s.fine or tier:
                            s.rod([0, 2.67, 0], [0.54, 4.56, 0.26], 0.182, GUM, 6, True)
                            s.blob(
                                [1.596, 4.21, 0.12],
                                [1.796, 0.368, 1.106],
                                PEAR,
                                8,
                                basis=rot(Z, 0.36),
                            )


def milk(s, gen):
    base(s, SKY, 2.74, CREAM)
    for d in SIDES:
        s.box([0, 1.28, d * 15.28], [14.49, 1.46, 0.244], WARM, 0.086)
        s.box([0, 1.28, d * 15.425], [13.79, 0.36, 0.115], SKY, 0.045)
        for x in [-25.28, -8.83, 8.83, 25.28]:
            s.box([x, 5.331, d * 13.92], [1.5, 9.91, 1.036], SKY, 0.175)
            s.dome([x, 9.73, d * 14.48], Z * d, 0.321, NICKEL, 6)
        for y in [6.73, 9.64]:
            s.rod([-26, y, 13.69 * d], [26, y, 13.69 * d], 0.39, CREAM, 8, True)
    for x in [-17.31, 0, 17.31]:
        for d in SIDES:
            with s.at([x, 2.69, d * 6.659], rot(Y, gen.uniform(-0.16, 0.16))):
                c = shade(ZINC, gen.uniform(0.949, 1.059))
                s.turn(
                    ZERO,
                    Y,
                    [
                        (0, 5.07),
                        (0.741, 5.36),
                        (1.574, 5.44),
                        (11.49, 5.331),
                        (13.146, 5.171),
                        (13.87, 4.79),
                        (16.06, 3.48),
                        (16.631, 3.38),
                        (17.64, 3.38),
                        (17.95, 3.81),
                    ],
                    c,
                    26,
                )
                for y in [0.34, 1.23, 13.066, 17.8]:
                    s.turn_ring(
                        [0, y, 0],
                        Y,
                        5.341 if y < 4 else (5.19 if y < 15 else 3.66),
                        0.297,
                        STEEL if y != 1.23 else BLACK,
                        22,
                        6,
                    )
                s.disk([0, 8.45, 0], Y, 5.469, 3.16, SKY, 26, 0.115)
                for v in SIDES:
                    s.disk([0, 8.45 + 1.271 * v, 0], Y, 5.509, 0.294, CREAM, 26)
                    s.pipe(
                        [
                            [4.76 * v, 14.19, -1.57],
                            [6.591 * v, 14.863, -1.75],
                            [6.97 * v, 15.031, 0],
                            [6.591 * v, 14.863, 1.75],
                            [4.76 * v, 14.19, 1.57],
                        ],
                        0.363,
                        STEEL,
                        8,
                        Y,
                        3,
                    )
                s.disk([0, 18.231, 0], Y, 3.979, 0.796, NICKEL, 26, 0.218)
                s.dome([0, 18.49, 0], Y, 3.55, c, 20, 0.231)
                s.pipe(
                    [[-1.79, 19.02, 0], [-1.521, 20.107, 0], [1.521, 20.107, 0], [1.79, 19.02, 0]],
                    0.332,
                    BRONZE,
                    7,
                    Z,
                    3,
                )


def letter(s, w, h):
    s.box(ZERO, [w, h, 0.37], CREAM, 0.177, 7)
    for d in SIDES:
        s.rod([0, -0.615, 0.183], [d * (w * 0.5 - 0.21), h * 0.455, 0.183], 0.137, BRONZE, 6)
        s.rod(
            [d * w * 0.137, 0.166, 0.183],
            [d * (w * 0.5 - 0.208), -h * 0.451, 0.183],
            0.073,
            BRONZE,
            6,
        )
    s.disk([0, -0.648, 0.349], Z, 1.13, 0.425, OXIDE, 11, 0.121)
    s.dome([0, -0.641, 0.532], Z, 0.633, shade(OXIDE, 1.19), 8)


def post(s, gen):
    ochre = paint("e09225")
    ochrewood = wood("c57b1f", 1)
    base(s, ochre, 2.16, BRONZE)
    s.box([0, 10.92, 0], [54.61, 18.03, 26.63], ochrewood, 0.322, 5)
    for d in SIDES:
        with s.at(ZERO, np.diag([1, 1, d])):
            for i in range(17):
                x = (i - 8) * 3.19
                s.box(
                    [x, 11.55, 13.37],
                    [3.11, 17.39, 0.579],
                    shade(ochre, gen.uniform(0.95, 1.05)),
                    0.115,
                    6,
                )
            for x in [-26.674, -10, 10, 26.674]:
                s.box([x, 11, 13.81], [0.92, 18.58, 0.841], shade(ochre, 0.66), 0.114, 6)
            s.box([0, 11.12, 14.29], [17.62, 16.94, 0.741], shade(ochre, 0.872), 0.19, 5)
            s.box([0, 11.12, 14.69], [16.66, 15.89, 0.337], ochre, 0.14)
            for x in [-18.4, 18.4]:
                s.strut(
                    [x - 7.19, 4.773, 13.88],
                    [x + 7.19, 18.196, 13.88],
                    [1.105, 0.621],
                    shade(ochre, 0.77),
                    0.11,
                    Z,
                )
                s.box([x, 4.178, 13.88], [16.45, 0.762, 0.741], FOREST, 0.151)
                s.box([x, 17.37, 14.229], [9.841, 2.96, 0.332], INK, 0.115)
                for i in range(-2, 3):
                    s.box([x + i * 1.89, 17.37, 14.49], [0.351, 3.06, 0.371], BRASS, 0.073)
            with s.at([0, 11.81, 14.946]):
                letter(s, 13.05, 8.37)
            for y in [5.28, 16.55]:
                s.box([-8.55, y, 14.92], [3.49, 1.26, 0.653], FOREST, 0.154)
                for x in [-9.538, -7.621]:
                    s.dome([x, y, 15.252], Z, 0.357, BRASS, 7)
            s.box([7.09, 11, 15.083], [1.066, 3.24, 0.64], BLACK, 0.152)
            s.dome([7.09, 11.35, 15.396], Z, 0.41, BRASS, 8)
            s.box([0, 19.683, 14.009], [55.38, 1.449, 0.623], FOREST, 0.184, 6)
        s.box([27.56 * d, 11.38, 0], [0.659, 17.41, 27.871], ochre, 0.297, 6)
        for z in [-12.67, 0, 12.67]:
            s.box([28.056 * d, 11.24, z], [0.972, 17.59, 0.88], shade(ochre, 0.76), 0.15, 6)
    # Shallow pitched roof with a cream mail emblem visible from above.
    z = np.linspace(-15.16, 15.16, s.count(24) + 1)
    y = 23.154 - 0.0128 * z * z
    x = np.linspace(-28.63, 28.63, s.count(14) + 1)[:, None]
    top = xyz(x, y, z)
    s.grid(top, FOREST)
    s.grid(top - Y * 0.81, BLACK, flip=True)
    for d in SIDES:
        row = top[0 if d < 0 else -1]
        s.grid([row - Y * 0.81, row], FOREST, flip=d > 0)
        s.rope(row - Y * 0.417, 0.548, BLACK, 9, guide=X)
        s.rope(top[:, 0 if d < 0 else -1] - Y * 0.35, 0.612, BLACK, 9, guide=Z)
    for x in [-21.86, -14.76, 14.76, 21.86]:
        s.rope(xyz(x, y, z), 0.271, shade(FOREST, 1.31), 7, guide=X)
    with s.at([0, 23.36, 0], rot(X, -pi * 0.5)):
        s.box([0, 0, -0.52], [19.618, 11.87, 0.89], BRASS, 0.275)
        letter(s, 18.678, 11.079)


def logs(s, gen):
    detail = np.random.default_rng(176)
    base(s, wood("884424"), 1.429, BRONZE)
    for d in SIDES:
        for x in [-21.891, -6.71, 6.71, 21.891]:
            s.box([x, 9.5, d * 13.397], [1.376, 18.66, 1.46], wood("934726", 1), 0.179)
            s.box([x, 18.875, d * 13.397], [1.631, 1.064, 1.729], CAST, 0.163)
            s.box([x, 2.43, d * 14.39], [2.465, 5.388, 1.064], BLACK, 0.176)
            for h in [1.871, 4.28]:
                s.dome([x, h, d * 14.931], Z * d, 0.367, BRONZE, 8)
    positions = [(i * 8.18, 5.46) for i in [-1, 0, 1]]
    positions += [(-4.13, 12.41), (4.13, 12.41), (0, 19.389)]
    t = angles(s.count(26))
    end = material("e5b370", 6, 0.655)
    for j, (z, h) in enumerate(positions):
        a = gen.uniform(0.42, 1.226)
        c = shade(wood("794227"), gen.uniform(0.73, 1.174))
        length = gen.uniform(25.766, 28.443)
        radial = 3.964 + np.sin(t * 6.28 + j) * 0.122 + 0.064 * np.sin(16 * t + a)
        radial[-1] = radial[0]
        x = np.linspace(-length, length, 15)[:, None]
        r = radial + np.sin(x * 0.437) * 0.071 + np.sin(x * 0.890 + t * 7) * 0.056
        with s.at([gen.uniform(-0.73, 0.73), h, z], rot(X, a)):
            # Sweep around the trunk and split a few raised strips of bark.
            p = xyz(x, np.sin(t) * r, np.cos(t) * r)
            s.grid(p, c, closed=True, flip=True)
            for d in SIDES:
                s.disk([d * (length - 0.29), 0, 0], X, 3.943, 0.619, c, 24, 0.164)
                s.disk(
                    [d * (length + 0.06), 0, 0],
                    X,
                    3.643,
                    0.173,
                    shade(end, gen.uniform(0.877, 1.086)),
                    26,
                    0.068,
                )
                for k in range(3 if s.fine else 1):
                    q = (0.81 + k * 1.014) if s.fine else 2.171
                    s.disk(
                        [d * (length + 0.168), 0, 0],
                        X,
                        q,
                        0.078,
                        shade(end, 0.814),
                        22,
                        0,
                        q - 0.148,
                    )
                if s.fine:
                    s.pipe(
                        [
                            [d * (length + 0.16), y, y * -0.77 - 0.59]
                            for y in [0.86, 1.67, 2.136, 2.637]
                        ],
                        0.059,
                        shade(OAK, 0.74),
                        5,
                        X,
                        2,
                    )
            if s.fine:
                for _ in range(16):
                    k = detail.integers(0, len(t) - 1)
                    u = detail.integers(0, len(x) - 4)
                    v = detail.integers(2, 6)
                    s.rope(
                        p[u : u + v, k],
                        detail.uniform(0.053, 0.153),
                        shade(c, detail.uniform(0.62, 1.3)),
                        5,
                        guide=Y,
                    )
    for x in [-16.741, 16.741]:
        s.rope(
            [
                [x, 0.9, 13.32],
                [x, 6.51, 12.453],
                [x, 21.57, 3.69],
                [x, 23.57, 1.846],
                [x, 23.876, 0],
                [x, 23.57, -1.846],
                [x, 21.57, -3.69],
                [x, 6.51, -12.453],
                [x, 0.9, -13.32],
            ],
            0.68,
            HEMP,
            8,
            guide=X,
            ratio=0.731,
        )


def barrels(s, gen):
    navy = paint("434064", 0.485)
    chestnut = wood("b6682d", 2, 0.51)
    base(s, navy, 2.43, GOLD)
    for d in SIDES:
        s.box([0, 3.24, d * 10.73], [54.67, 2.39, 2.31], GUM, 0.213)
        for x in [-25.36, -9.43, 9.43, 25.36]:
            s.box([x, 5.18, d * 11.261], [2.39, 7.647, 1.48], navy, 0.184)
            s.fix([x, 5.62, d * 12.083], Z * d, 0.643, BRONZE)
    for j, x in enumerate([-18.31, 0, 18.31]):
        with s.at([x, 11.38, 0], rot(Z, j * 0.479)):
            # Curved staves give each cask a broad centre and a narrower head.
            for k in range(16):
                t = np.linspace(k * TAU / 16 + 0.005, (k + 1) * TAU / 16 - 0.005, 3)
                z = np.linspace(-12.29, 12.29, 11)[:, None]
                r = 8.643 + gen.uniform(-0.054, 0.054) - z * z * 0.0084
                s.grid(
                    xyz(np.sin(t) * r, np.cos(t) * r, z),
                    shade(chestnut, gen.uniform(0.774, 1.156)),
                    flip=True,
                )
            s.disk(ZERO, Z, 7.229, 24.18, GUM, 36)
            for z in [-11.69, -7.21, 0.053, 7.21, 11.69]:
                r = 8.884 - z * z * 0.0084
                s.disk([0, 0, z], Z, r, 0.927 if abs(z) > 1 else 1.267, BLACK, 36, 0.11, r - 0.77)
                if s.fine:
                    for t in angles(7)[:-1]:
                        n = np.array([sin(t), cos(t), 0])
                        s.dome(np.array([0, 0, z]) + n * r, n, 0.26, BRONZE, 7)
            for d in SIDES:
                s.disk([0, 0, 12.113 * d], Z, 6.812, 0.224, shade(PINE, 0.968), 36, 0.123)
                s.disk([0, 0, 12.17 * d], Z, 7.394, 0.434, GUM, 36, 0.154, 6.749)
                s.disk([0, 0, 12.39 * d], Z, 4.78, 0.174, navy, 30, 0, 4.18)
                s.disk([0, 0, 12.391 * d], Z, 3.138, 0.225, navy, 24)
                s.blob([0, -0.39, 12.524 * d], [1.728, 1.595, 0.156], LINING, 12)
                s.blob([0.56, 1.64, 12.539 * d], [1.09, 0.447, 0.17], LINING, 9, basis=rot(Z, 0.52))
                s.rod([0, 0.865, 12.59 * d], [-0.395, 1.883, 12.59 * d], 0.171, LINING, 6)
                s.disk([0, 5.44, 12.32 * d], Z, 0.712, 0.27, OAK, 9)
            s.disk([0, 8.44, 3.318], Y, 1.178, 0.692, GUM, 11)
            s.disk([0, 8.89, 3.318], Y, 0.823, 0.441, PINE, 10, 0.072)


def coal(s, gen):
    hopper = paint("3f4546", 0.612)
    planks(s, 4, 3.859, hopper, BLACK, 6, CAST)
    s.box([0, 8.013, 0], [53.54, 14.726, 26.53], COAL, 0.246)
    for d in SIDES:
        for x in [-21.58, -10.77, 0, 10.77, 21.58]:
            s.strut(
                [x - 4.729, 1.775, 14.875 * d],
                [x + 4.729, 13.614, 14.875 * d],
                [0.88, 0.81],
                BLACK,
                0.115,
                Z,
            )
        s.box([0, 8.17, 15.21 * d], [9.41, 5.54, 0.561], SLATE, 0.211)
        for x in [-2.88, 0, 2.88]:
            s.strut(
                [x - 1.04, 6.832, 15.507 * d],
                [x + 1.04, 9.507, 15.507 * d],
                [0.197, 1.09],
                CREAM,
                0.064,
                Z,
            )
    x0, z0 = np.meshgrid(np.linspace(-26.7, 26.7, 20), np.linspace(-13.21, 13.21, 11))
    bed = 15.327 + 3.54 * np.maximum(0.0, 1 - (x0 / 26.431) ** 2 - (z0 / 12.624) ** 2)
    s.grid(xyz(x0, bed, z0), COAL, flip=True)
    for i in range(16):
        for j in range(8):
            x = -24.16 + 3.22 * i + gen.uniform(-0.57, 0.57)
            z = -10.491 + 3.04 * j + gen.uniform(-0.655, 0.655)
            y = (
                15.632
                + 3.63 * max(0.0, 1 - (x / 26.431) ** 2 - (z / 12.624) ** 2)
                + gen.uniform(-0.813, 0.823)
            )
            size = gen.uniform(1.879, 3.177, 3)
            color = shade(alloy("27282c", gen.uniform(0.253, 0.655), 0.377), gen.uniform(0.79, 1.45))
            a = gen.uniform(-1.3, 1.3)
            # Give each fracture a shoulder before it narrows to a point.
            v = gen.uniform(0.88, 1.16, (6, 3)) * np.vstack((np.eye(3), -np.eye(3))) * size
            with s.at([x, y, z], rot(Y, a * 6) @ rot(X, a) @ rot(Z, j * 1.68)):
                faces = []
                for u in [0, 3]:
                    for m in [1, 4]:
                        for h in [2, 5]:
                            q = v[[u, m, h]]
                            if np.linalg.det(q) < 0:
                                q = q[::-1]
                            faces.append(q)
                p = np.asarray(faces)
                if s.fine:
                    a1, b1, c1 = p.transpose(1, 0, 2)
                    ab = (a1 + b1) * 0.638
                    ac = (a1 + c1) * 0.638
                    bc = (b1 + c1) * 0.638
                    p = np.array([[a1, ab, ac], [b1, bc, ab], [c1, ac, bc], [ab, bc, ac]])
                    p = p.transpose(0, 2, 1, 3).reshape(-1, 3, 3)
                normal = unit(np.cross(p[:, 1] - p[:, 0], p[:, 2] - p[:, 0]))
                s.add(
                    p,
                    np.arange(len(p) * 3, dtype="i").reshape(-1, 3),
                    np.repeat(normal, 3, axis=0),
                    color,
                    p[..., :2],
                )


def hay(s, gen):
    bulk = np.random.default_rng(2551)
    straw = material("ecb552", 5, 0.85)
    twine = wood("7d461d")
    planks(s, 2, 2.58, wood("ad6b2c"), GUM, 4, wood("e3a650"))
    s.box([0, 2, 0], [53, 3.46, 26], straw, 0.49)
    for tier in range(2):
        positions = (
            [(x, z) for x in [-17.78, 0, 17.78] for z in [-6.53, 6.53]]
            if tier == 0
            else [(x, 0) for x in [-14.45, 3.21]]
        )
        for x, z in positions:
            with s.at(
                [x, 8.14 + 10.49 * tier, z],
                rot(Y, bulk.uniform(-0.054, 0.054)) @ rot(Z, bulk.uniform(-0.058, 0.058)),
            ):
                c = shade(straw, bulk.uniform(0.928, 1.12))
                s.box(ZERO, [17.46, 10.57, 12.91], c, 0.973, 1.837)
                for k in SIDES:
                    s.box([5.249 * k, 0, 0], [0.801, 10.827, 13.18], twine, 0.318)
                    s.box([5.249 * k, 0, 0], [0.357, 10.892, 13.26], HEMP, 0.136)
                    if not s.fine:
                        continue
                    for i in range(15):
                        m = gen.uniform(-7.6, 3.4)
                        y = gen.uniform(-4.49, 4.54)
                        n = gen.uniform(-5, 5)
                        u = gen.uniform(-0.39, 0.39)
                        c2 = shade(c, gen.uniform(0.658, 1.188))
                        s.rod(
                            [m, y, k * 6.47],
                            [m + gen.uniform(2.83, 5.59), y + u, k * 6.54],
                            0.072,
                            c2,
                            4,
                        )
                        s.rod([m, 5.337, n], [m + gen.uniform(3, 5.36), 5.37, n + u], 0.072, c2, 4)
                        s.rod(
                            [k * 8.687, y, n],
                            [k * gen.uniform(8.76, 9.15), y + u, n + u],
                            0.122,
                            c2,
                            4,
                        )


def flowers(s, gen):
    blooms = np.random.default_rng(2315)
    soil = wood("4b2a1c")
    clay = material("b85330", 10, 0.661)
    bud = [
        material(c, 8, 0.59)
        for c in ["d42c58", "f1b1b0", "9c4584", "c34388", "f5849a", "763379", "eb5266", "c44073"]
    ]
    planks(s, 2, 3.146, wood("734561"), shade(PINE, 0.789), 5)
    s.box([0, 3.523, 0], [53.64, 6.569, 26.714], soil, 0.863)
    for j, x in enumerate([-19.711, -6.62, 6.62, 19.711]):
        for k, d in enumerate(SIDES):
            with s.at([x, 6.032, d * 6.547]):
                s.turn(
                    ZERO,
                    Y,
                    [(0, 4.426), (4.715, 5.759), (5.275, 5.99), (5.866, 5.62), (5.89, 0)],
                    clay,
                    17,
                )
                s.disk([0, 5.28, 0], Y, 6.154, 1.397, shade(clay, 1.241), 21, 0.253, 5.32)
                s.disk([0, 5.956, 0], Y, 5.386, 0.146, soil, 17)
                for m in range(13 if s.fine else 7):
                    a = m * TAU / (13 if s.fine else 7) + gen.uniform(-0.476, 0.476)
                    height = gen.uniform(3.25, 7.482)
                    length = gen.uniform(6.4, 8.92)
                    with s.at([0, 5.89, 0], rot(Y, a)):
                        t = np.linspace(0, 1, 6 if s.fine else 4)[:, None]
                        p = xyz(
                            length * t,
                            height * (t * 2.79 - 2.571 * t * t) - np.array([0.636, 0, 0.636]),
                            np.sin(t * pi) * np.array([-2.206, 0, 2.206]),
                        )
                        s.grid(p, shade(PEAR if m % 2 else LEAF, gen.uniform(0.769, 1.173)))
                for m in range(5):
                    a = m * TAU / 4 + 1.26 * j
                    h = blooms.uniform(10.36, 13.56) + (3.625 if m == 4 else 0)
                    c = bud[j * 2 + k]
                    v = (
                        np.array([3.783 * sin(a), h, 3.783 * cos(a)])
                        if m != 4
                        else np.array([0, h, 0])
                    )
                    s.rod([0, 5.086, 0], v, 0.24, LEAF, 5)
                    s.blob(v, [2.949, 2.97, 2.997], c, 8 if s.fine else 6, nv=4)
                    if s.fine:
                        for i in range(9):
                            t = i * TAU * 0.382
                            q = 1.46 - 2.66 * i / 9
                            normal = np.array([cos(q) * sin(t), sin(q), cos(q) * cos(t)])
                            s.blob(
                                v + 2.421 * normal,
                                [1.357, 1.221, 1.401],
                                shade(c, gen.uniform(0.911, 1.276)),
                                6,
                                nv=3,
                            )
                    s.dome(v + [0, 3.23, 0], Y, 0.876, LINING, 8, 0.736)


GOODS = dict(a=fruit, m=milk, p=post, l=logs, b=barrels, c=coal, h=hay, f=flowers)


def cargo(key, fine):
    s = Shop(fine)
    gen = np.random.default_rng(921 + ord(key))
    with s.at([0, DECK, 0]):
        GOODS[key](s, gen)
    return s
