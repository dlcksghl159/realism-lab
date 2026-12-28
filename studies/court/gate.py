"""A higher doorway between two low tiled bays. Widths in mm."""

import numpy as np
from loom import X, Y, Z, ZERO, xyz, rot, shade, tau, material
from joinery import (
    BASE,
    SLATE,
    WARM,
    WHITE,
    OAK,
    BLACK,
    TEAL,
    AQUA,
    INDIGO,
    CREAM,
    DARK,
    GILT,
    RED,
    PILLAR,
    GUTTER,
    SHINGLE,
    LIGHT,
    BRONZE,
    Part,
    socket,
    box,
    beam,
    ring,
)
from belfry import pendant, lotus

IRON = material("333b39", 4, 0.448, 0.889)
PLASTER = material("dbbf89", 3, 0.781)
REDWOOD = material("82201b", 1, 0.515, accent=1)


def roof(s, half, deep, h, rise, plain=False):
    """Two continuous tile beds. Pull the outermost courses up at the gable."""
    rng = np.random.default_rng(385)
    count = round(half * 2 / 228)
    slope = rise / deep
    a = np.linspace(-1, 1, count * 6 + 1)
    t = np.linspace(0.0, 1.0, 9)[:, None]
    height = h + rise * t * (0.52 + 0.48 * t) + np.abs(a) ** 4 * rise * 0.146
    bed = xyz(a * half, height, deep * (1 - t))
    ridge = (0.936 + np.cos(np.arange(len(a)) * tau / 6)) * 27.7
    sheet = bed + Y * ridge[None, :, None]
    span = np.linspace(-half, half, 23)
    over = rise * 0.146 * np.abs(span / half) ** 4 + h + rise
    for sign in [-1, 1]:
        with s.at(basis=np.diag([1.0, 1.0, sign])):
            cols = np.repeat(rng.uniform(0.738, 1.153, count + 1), 6)[: len(a)]
            s.grid(sheet, SHINGLE, color=cols[:, None] * [56, 63, 70])
            s.grid(bed[:, ::3] - Y * 71, TEAL, flip=True)
            s.grid(np.stack((sheet[0], bed[0] - Y * 76)), GUTTER, flip=True)
            for y, r, m in [(-57, 36, WHITE), (-95, 41, TEAL), (-181, 34, RED)]:
                s.rope(bed[0, ::3] + Y * y - Z * max(0, (-y - 75) * 1.8), r, m, 6, guide=Y)
            for i, p in enumerate(bed[0, ::6]):
                s.stud(p + Y * 12, 67, 25, LIGHT, Z, n=8)
                s.stud(p + Y * 12 + Z * 22, 48, 15, GUTTER, Z, n=7)
                beam(
                    s,
                    p - Y * 146,
                    p + [0, slope * deep * 0.53 - 147, -deep * 0.788],
                    [99, 136],
                    shade(AQUA, 0.702 + 0.26 * (i % 2)),
                )
            for x in [-1, 1]:
                q = bed[:, -1] * [x, 1, 1]
                for dy, w, m in [(12, 69, WHITE), (92, 62, GUTTER)]:
                    s.rope(q + Y * dy, w, m, 7, guide=X)
                a0 = q - X * 183 * x - Y * 88
                b0 = a0.copy()
                b0[:, 1] = h - 251
                s.grid(np.stack((a0, b0)), OAK, flip=x == 1)
                s.rope(q - X * 123 * x - Y * 199, 82, INDIGO, 7, guide=X)
                s.rope(q - X * 119 * x - Y * 225, 35, RED, 7, guide=X)
    for y0, r, m in [(79, 115, SHINGLE), (169, 92, WHITE), (252, 92, GUTTER)]:
        s.rope(xyz(span, over + y0, 0), r, m, 9)
    for k in [-1, 1]:
        with s.at((k * half, over[-1] + 105, 0), np.diag([k, 1.0, 1.0])):
            s.rope(
                [[-181, 77, 0], [48, 122, 0], [162, 256, 0], [157, 361, 0]],
                [96, 105, 87, 45],
                SHINGLE,
                8,
                guide=Z,
            )
            s.blob([157, 357, 0], 48, LIGHT, 8)
    for y, n, m in [
        (h - 447, 98, DARK),
        (h - 332, 171, TEAL),
        (h - 222, 52, RED),
        (h - 147, 96, AQUA),
    ]:
        box(s, [0, y, 0], [1.79 * half, n, deep * 1.41], m)
    if plain:
        return
    for i in range(-7, 8):
        with s.at([i * 232, h - 289, deep * 0.733]):
            box(s, [0, 0, -112], [165, 184, 231], DARK)
            box(s, [0, 0, 0], [139, 156, 48], AQUA)
            s.stud(ZERO, 61, 31, CREAM, Z, 8)
            s.stud(Z * 13, 39, 29, RED, Z, 8)


def small_post(s, h):
    box(s, [0, 132, 0], [415, 261, 413], BASE, 26)
    s.loft([(242, 173), (512, 172), (h - 376, 145), (h - 209, 151)], PILLAR, n=16)
    for y, r, high, m in [
        (286, 181, 64, IRON),
        (335, 176, 28, BRONZE),
        (h - 712, 151, 71, CREAM),
        (h - 628, 164, 118, TEAL),
        (h - 554, 175, 65, AQUA),
    ]:
        socket(s, [0, y, 0], r, high, m, 14)
    box(s, [0, h - 432, 0], [434, 189, 439], INDIGO, 18)
    box(s, [0, h - 298, 0], [536, 119, 562], TEAL, 15)
    box(s, [0, h - 193, 0], [701, 93, 656], AQUA, 12)
    for j in range(2):
        box(s, [0, h - 321 + j * 98, 300], [238, 98, 820 + j * 260], TEAL)
    s.stud([0, h - 239, 827], 92, 33, DARK, Z, n=12)
    s.stud([0, h - 239, 859], 63, 16, CREAM, Z, n=10)
    s.stud([0, h - 239, 873], 39, 18, RED, Z, n=8)


def front_leaf(s):
    """One half of a pair of doors, with straps, domed studs and a pull."""
    rng = np.random.default_rng(61)
    box(s, [706, 1527, 0], [1401, 3012, 193], BLACK)
    for i in range(7):
        box(
            s,
            [103 + i * 203, 1527, 63],
            [201, 3012, 139],
            shade(REDWOOD, rng.uniform(0.912, 1.098)),
            11,
        )
    for y in [233, 918, 2002, 2691]:
        box(s, [708, y, 123], [1403, 147, 51], OAK)
        for x in [124, 905, 1365]:
            box(s, [x, y, 154], [91, 206, 35], IRON)
        for k in range(7):
            s.stud([95 + k * 206, y, 171], 34, 31, BRONZE, Z, n=7)
    for x in [48, 1367]:
        box(s, [x, 1513, 126], [89, 3016, 95], RED)
    s.stud([284, 1532, 128], 182, 48, IRON, Z, n=16)
    s.stud([284, 1532, 161], 124, 24, BRONZE, Z, n=12)
    s.stud([284, 1532, 181], 57, 79, IRON, Z, n=10)
    ring(s, [284, 1416, 226], 121, 21, BRONZE, 17, Z)
    for k in range(5):
        box(s, [1295, k * 494 + 507, 183], [356, 94, 66], IRON)
        s.stud([1145, k * 494 + 507, 207], 62, 23, IRON, Z, n=8)
        s.stud([1145, k * 494 + 507, 227], 15, 16, GILT, Z, n=7)


def gate(s):
    """The player approaches from +Z."""
    roof(s, 2291, 1683, 3448, 1121)
    lamp = Part(pendant, True, False)
    door = Part(front_leaf)
    box(s, [0, 3010, 0], [3346, 361, 426], TEAL)
    box(s, [0, 2785, 0], [3387, 128, 372], RED)
    box(s, [0, 73, 0], [3419, 141, 353], BASE, 23)
    for k in [-1, 1]:
        with s.at(basis=np.diag([k, 1.0, 1.0])):
            door.put(s)
            for z in [-717, 773]:
                with s.at([1618, 0, z]):
                    small_post(s, 3393)
            box(s, [1604, 1486, 0], [218, 3161, 1411], PILLAR)
            box(s, [1483, 1533, 0], [179, 2876, 481], RED)
            box(s, [1494, 1479, 274], [191, 2891, 67], TEAL)
            lamp.put(s, [1231, 3062, 1216])
            with s.at([3792, 0, -73]):
                roof(s, 2107, 1258, 2520, 758, True)
                for x in [-1466, 29, 1538]:
                    box(s, [x, 1087, 0], [193, 2178, 1689], RED)
                box(s, [0, 291, 0], [3616, 622, 1711], OAK)
                box(s, [0, 1235, 0], [3523, 1649, 1599], PLASTER)
                for i in range(-8, 9):
                    box(s, [i * 194, 1641, 823], [29, 1047, 39], DARK)
                for y in [1091, 1187, 1613, 1931, 2017]:
                    box(s, [0, y, 851], [3294, 43, 45], OAK)
                for x in [-1680, 37, 1680]:
                    with s.at([x, 0, 828]):
                        small_post(s, 2520)
            # Low wall continues into the hillside.
            with s.at([8452, -144, -216]):
                roof(s, 2716, 487, 1924, 483, plain=True)
                box(s, [0, 771, 0], [5433, 1598, 568], PLASTER)
                box(s, [0, 235, 0], [5488, 573, 679], SLATE, 37)
                for x in [-2608, 0, 2598]:
                    box(s, [x, 813, 0], [192, 1816, 715], OAK)
    box(s, [0, 2466, 364], [1257, 519, 132], INDIGO, 26)
    box(s, [0, 2466, 425], [1158, 436, 39], BRONZE)
    box(s, [0, 2466, 448], [1118, 396, 19], DARK)
    for i in [-1, 0, 1]:
        with s.at([322 * i, 2466, 461]):
            lotus(s, 142 if i == 0 else 94, BRONZE, TEAL, fine=False)
    box(s, [0, -4796, 0], [22216, 9264, 2958], SLATE, 92)
    box(s, [0, -183, 0], [22511, 338, 3326], BASE, 62)
    box(s, [0, -3318, 829], [12341, 6384, 4938], SLATE, 83)
    box(s, [0, -153, 522], [12738, 265, 5785], BASE, 38)


def approach(s, post, rail):
    with s.at([0, 1000, -18453]):
        gate(s)
    for i in range(5):
        box(s, [0, -164, -9604 - i * 884], [3701, 322, 882], WARM, 12)
    for j in [-1, 1]:
        box(s, [1387 * j, -506, -11249], [367, 471, 4508], SLATE)
        box(s, [1387 * j, -2599, -12491], [693, 4760, 822], SLATE)
    for i in range(6):
        y = (i + 1) * 1000 / 6
        box(s, [0, y - 211, -13561 - i * 339], [3715, 386, 467], BASE, 12)
        for k in [-1, 1]:
            box(s, [k * 1685, y - 222, -13561 - i * 339], [348, 479, 413], WARM, 18)
    for j in [-1, 1]:
        last = None
        for z, y in [(9130, 0), (10635, 0), (12016, 0), (13356, 0), (14404, 500), (15425, 1000)]:
            p = np.array([j * 1697, y, -z])
            if z > 9200:
                post.put(s, p, rot(Y, tau / 4))
            if last is not None:
                rail(s, p, last)
                beam(s, p + Y * 51, last + Y * 51, [206, 277], BASE)
            last = p
