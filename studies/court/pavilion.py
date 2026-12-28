"""An imaginary bell house for the courtyard, based on open Korean pavilions."""

import argparse
import numpy as np
from loom import Loom, X, Y, Z, xyz, rot, angles, tau, shade
from joinery import (
    AQUA,
    TEAL,
    GILT,
    GOLD,
    SLATE,
    WARM,
    OAK,
    RED,
    PILLAR,
    INDIGO,
    CREAM,
    DARK,
    BLACK,
    BASE,
    Part,
    box,
    socket,
    beam,
)
from eaves import canopy
from belfry import bell, striker, lotus, pendant


def column(s):
    s.loft(
        [(-7, 333), (29, 337), (57, 307), (168, 282), (202, 255), (224, 227), (226, 37)], BASE, n=12
    )
    s.loft(
        [(216, 224), (354, 228), (798, 218), (1877, 202), (2404, 196), (2717, 199), (2864, 203)],
        PILLAR,
        n=24,
    )
    for y, r, h, m in [
        (250, 232, 71, BLACK),
        (289, 231, 11, GOLD),
        (304, 228, 14, TEAL),
        (2254, 201, 12, CREAM),
        (2307, 204, 96, TEAL),
        (2500, 203, 294, DARK),
        (2650, 226, 27, RED),
        (2699, 239, 77, TEAL),
    ]:
        socket(s, [0, y, 0], r, h, m, 24)
    a = angles(36)
    for j in [0, 1, 2]:
        y = 2364 + j * 25 + 64 * np.cos(6 * a)
        s.rope(
            xyz(206 * np.sin(a), y, 206 * np.cos(a)),
            11,
            [AQUA, CREAM, RED][j],
            5,
            loop=True,
            guide=Y,
        )
    box(s, [0, 2758, 0], [516, 122, 516], DARK, 17)
    box(s, [0, 2837, 0], [624, 99, 616], TEAL, 16)


def arm(s):
    """A tiered bracket extends out beneath both tiers of rafters."""
    for j in range(3):
        y = 128 * j
        z = 586 + j * 329
        base = j * 149
        box(s, [0, y, 0.5 * (z + base)], [178, 137, z - base], TEAL)
        # The lower profile of the tongue lifts before the tip.
        for dx in [-1, 1]:
            path = np.array(
                [
                    [-10, 0],
                    [58, -17],
                    [100, 24],
                    [138, 9],
                    [167, -32],
                    [219, -45],
                    [261, -28],
                    [321, 49],
                    [354, 96],
                ]
            )
            u, h = path.T
            p = xyz(dx * 71, h + y + 8, z - 194 + u)
            s.rope(p, 35, [AQUA, TEAL, AQUA][j], 5, guide=X)
            s.rope(p + [dx * 26, 26, 0], 13, CREAM, 4, guide=X)
        beam(s, [0, y + 2, z - 57], [0, y + 71, z + 164], [113, 154], RED)
        box(s, [0, y + 41, z - 184], [759 + j * 159, 117, 127], TEAL)
        for side in [-1, 1]:
            p = side * (314 + j * 77)
            box(s, [p, y + 55, z - 185], [145, 122, 143], AQUA)
            box(s, [p, y + 140, z - 183], [195, 67, 171], INDIGO)
            box(s, [p, y + 181, z - 184], [204, 29, 192], CREAM)
        s.stud([0, y + 66, z + 166], 58, 12, AQUA, Z, 9)
        s.stud([0, y + 66, z + 178], 27, 11, CREAM, Z, 8)
    box(s, [0, 362, 820], [242, 131, 1472], DARK)
    box(s, [0, 376, 1436], [204, 92, 297], TEAL)
    s.stud([0, 383, 1593], 77, 15, CREAM, Z, 10)
    s.stud([0, 383, 1607], 54, 23, RED, Z, 9)


def cornice(s, w):
    # Local X is along the beam, Z faces out of the hall.
    box(s, [0, 2739, 0], [w, 312, 247], TEAL)
    box(s, [0, 2988, 0], [w, 226, 247], RED)
    for y, z, h, mat in [
        (2567, 0, 58, RED),
        (2603, 108, 23, CREAM),
        (2640, 118, 40, DARK),
        (2835, 115, 36, INDIGO),
        (2870, 111, 19, GOLD),
        (3062, 0, 93, AQUA),
        (3152, 0, 126, DARK),
        (3220, 0, 33, CREAM),
    ]:
        box(s, [0, y, z], [w, h, 288 if z == 0 else 58], mat)
    n = int(w / 259) // 2 * 2
    length = w / n
    for k in range(n):
        x = (k + 0.5) * length - w * 0.5
        for sign in [-1.0, 1.0]:
            y0, y1 = (2692, 2793) if sign == 1 else (2793, 2692)
            a = [x - length * 0.5, y0, 134]
            b = [x + length * 0.5, y1, 134]
            beam(s, a, b, [31, 24], INDIGO)
            beam(s, np.array(a) + Z * 14, np.array(b) + Z * 14, [13, 12], CREAM)
        if k % 2:
            s.stud([x, 2744, 167], 67, 18, RED, Z, 9)
            s.stud([x, 2744, 183], 30, 10, GILT, Z, 6)
    for w0, y, z, h, d, m in [
        (w + 1453, 3215, 793, 119, 211, DARK),
        (w + 1689, 3246, 923, 84, 292, RED),
        (w + 1921, 3316, 1227, 123, 236, TEAL),
        (w + 2248, 3361, 1245, 82, 241, AQUA),
    ]:
        box(s, [0, y, z], [w0, h, d], m)


def timber_frame(s):
    post = Part(column)
    tip = Part(arm)
    flower = Part(lotus, 113, RED, AQUA)
    lamp = Part(pendant)
    # Two inner columns and two corners leave a wider bay for the bell.
    for face in range(4):
        front = face % 2 == 0
        w = 6120 if front else 3740
        d = 1870 if front else 3060
        with s.at(basis=rot(Y, tau * face / 4)):
            places = [-3060, -1480, 1480, 3060] if front else [-1870, 0, 1870]
            if front:
                lamp.put(s, [-2227, 3241, d + 1062])
                lamp.put(s, [2227, 3241, d + 1062])
            for x in places:
                if front or x == 0:
                    post.put(s, [x, 0, d])
                    flower.put(s, [x, 2517, d + 187])
                tip.put(s, [x, 2864, d])
            if front:
                with s.at([0, 0, d]):
                    cornice(s, w + 586)
            else:
                with s.at([0, 0, d]):
                    cornice(s, w + 84)
            # The one diagonal at each corner supports the ends of both eaves.
            tip.put(s, [w * 0.5, 2855, d], rot(Y, tau / 8) @ np.diag([1.0, 1.0, 1.41]))
            for u in [0, 1, 2]:
                beam(
                    s,
                    [w * 0.5, 3148 + u * 64, d],
                    [w * 0.5 + 1550, 3493 + u * 73, d + 1402],
                    [83, 224],
                    [TEAL, CREAM, RED][u],
                )
            if front:
                for x in [-2515, 2515]:
                    beam(s, [x, 2954, d], [x, 3984, 0], [238, 242], TEAL)
                    box(s, [x, 3445, 0], [246, 278, 4706], RED)
            else:
                for z in [-1621, 0, 1621]:
                    box(s, [0, 3153, z], [4000, 232, 180], TEAL)
    for z in range(-3, 4):
        box(s, [0, 3620, z * 499], [6421, 177, 499], shade(OAK, 0.76 + z * 0.034))
        box(s, [0, 3510, z * 499 - 238], [6484, 95, 106], TEAL)
    box(s, [0, 2948, 0], [6811, 312, 372], TEAL, 19)
    for x in [-382, 382, 2358, 1651, 1291]:
        box(s, [x, 2948, 0], [132, 326, 395], RED)
        box(s, [x, 2948, 0], [33, 329, 401], GOLD)
    for x in [-1480, 1480]:
        box(s, [x, 3561, 0], [337, 1017, 285], PILLAR)


def masonry(s):
    rng = np.random.default_rng(1412)
    box(s, [0, -1422, 0], [7693, 2497, 5038], SLATE)
    box(s, [0, -2681, 0], [8081, 218, 5336], BASE, 46)
    box(s, [0, -219, 0], [8071, 167, 5420], SLATE, 38)
    for i in range(9):
        for j in range(6):
            m = shade(WARM, rng.uniform(0.91, 1.09))
            box(s, [(i - 4) * 919, -77, (j - 2.5) * 941], [918, 151, 939], m, 12)
    for k in range(4):
        with s.at(basis=rot(Y, k * tau / 4)):
            d = 2520 if k % 2 == 0 else 3847
            w = 7732 if k % 2 == 0 else 5150
            for j in range(-1, 2):
                x = j * (w - 686) / 3.0
                box(s, [x, -1142, d], [w * 0.32, 1347, 149], SLATE, 36)
                box(s, [x, -1142, d + 47], [w * 0.275, 1095, 132], BASE, 44)
            box(s, [0, -1962, d], [w, 188, 381], SLATE, 37)
            box(s, [0, -1868, d], [w, 103, 317], WARM, 27)
    for i in range(5):
        box(s, [0, -121 - i * 159, 3073 + i * 378], [2846, 191, 606], BASE, 17)
        for j in [-1, 1]:
            box(s, [1463 * j, -66 - i * 159, 3038 + i * 378], [217, 310, 511], WARM, 31)


def build(samples):
    s = Loom()
    canopy(s, 10320, 7320, 3610, 2690)
    timber_frame(s)
    masonry(s)
    with s.at([0, 452, 0]):
        bell(s)
    striker(s)
    s.save("pavilion", ao=samples, pitch=4, reach=0.89, bias=0.0018)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--samples", type=int, default=40)
    build(parser.parse_args().samples)
