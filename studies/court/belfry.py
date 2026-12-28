"""Cast bronze, a suspended striker and hanging lanterns. All shapes are original."""

import numpy as np
from loom import X, Y, Z, ZERO, angles, xyz, tau, rot, curve, material
from joinery import Part, GILT, GOLD, BRONZE, PATINA, OAK, BLACK, CREAM, FIRE, RED, rod, socket, ring

JADE = material("407465", 4, 0.48, 0.63)
SAND = material("756343", 4, 0.38, 0.86)
SHELL = material("506958", 4, 0.44, 0.76)
OXIDE = material("26413c", 4, 0.543, 0.59)
BRASS = material("ad8244", 4, 0.398, 0.91)
WICK = material("ff7216", 5, 0.48)
HEMP = material("9a754a", 1, 0.88)


def lotus(s, r, outer, inner, n=8, fine=1):
    """Two tiers of overlapping petals around a boss, along +Z."""
    s.stud(ZERO, r, 10, outer, n=24)
    for w, m, z, phase in [(1.0, inner, 11, 0), (0.68, outer, 19, 0.5)]:
        a = angles(n * 6 if fine else 4 * n)
        contour = np.cos(phase * tau + a * n) * 0.182 + 0.784
        radius = contour[None, :] * np.array([0.014, 0.54, 0.876, 1, 1.0])[:, None] * r * w
        height = np.array([0.11, 0.103, 0.126, 0.077, -0.05])[:, None] * r * w + z
        s.grid(xyz(radius * np.sin(a), radius * np.cos(a), height), m, closed=True)
    s.stud([0, 0, 23], r * 0.242, r * 0.149, GILT, n=12)


def pendant(s, alt=False, fine=True):
    """Hang from a beam, with 16 ribs, painted end collars and a knotted tail."""
    s.rope([[0, 0, 0], [0, -156, 0], [0, -232, 0]], 9, BLACK, 5)
    ring(s, [0, -153, 0], 34, 8, BRONZE, 10, Z)
    color = WICK if alt else FIRE
    section = [
        (-627, 55),
        (-606, 113),
        (-553, 156),
        (-479, 172),
        (-349, 172),
        (-272, 153),
        (-234, 112),
        (-218, 49),
    ]

    def scallop(p, a):
        return p * (1.0 - 0.038 * np.cos(a * 16.0) ** 3)[None, :, None] * [1, 0, 1] + p * [0, 1, 0]

    s.loft(section, color, 64 if fine else 32, fn=scallop)
    bars = np.array(section)
    for a in angles(16 if fine else 8)[:-1]:
        s.rope(xyz(bars[:, 1] * np.sin(a), bars[:, 0], bars[:, 1] * np.cos(a)), 4, RED, 4)
    for y in [-623, -220]:
        socket(s, [0, y, 0], 106, 62, BLACK)
        socket(s, [0, y - 3, 0], 108, 25, GOLD)
    for y in [-566, -248]:
        ring(s, [0, y, 0], 151 if y < -500 else 136, 10, RED, 16)
    s.blob([0, -678, 0], [43, 57, 43], BRONZE, 8)
    s.loft([(-981, 13), (-948, 45), (-845, 31), (-724, 21), (-703, 12)], RED, 10)
    socket(s, [0, -749, 0], 34, 36, GOLD)
    if fine:
        for i in range(4):
            with s.at(basis=rot(Y, (i + 0.5) * tau / 4)):
                s.stud((0, -409, 170), 48, 5, RED, Z, n=12)
                s.stud((0, -409, 175), 29, 4, CREAM, Z, n=6)


def knob(s):
    s.stud(ZERO, 47, 14, SAND, Z, n=9)
    s.stud((0, 0, 9), 32, 37, BRASS, Z, n=10)
    s.blob([0, 0, 43], 15, GOLD, 7)


def bell(s):
    """Lip at y = 0. Boss panels follow the changing radius of the shoulder."""
    profile = [
        (1354, 22),
        (1305, 301),
        (1222, 363),
        (923, 426),
        (445, 499),
        (97, 553),
        (21, 564),
        (3, 579),
        (3, 632),
        (13, 656),
        (41, 658),
        (63, 648),
        (245, 621),
        (557, 597),
        (755, 566),
        (938, 544),
        (1170, 492),
        (1300, 465),
        (1345, 442),
        (1397, 353),
        (1407, 124),
        (1406, 11),
    ]
    # The inner wall faces the bore. The same lathe continues around the lip.
    s.loft(profile, SHELL, n=64)
    for h, r, d, m in [
        (42, 659, 17, BRONZE),
        (77, 650, 9, OXIDE),
        (191, 634, 21, BRASS),
        (221, 627, 9, SAND),
        (795, 567, 9, OXIDE),
        (1185, 496, 10, SAND),
        (1207, 495, 13, BRASS),
        (1312, 475, 13, SAND),
        (1349, 445, 24, BRONZE),
        (1394, 351, 11, GOLD),
    ]:
        ring(s, [0, h, 0], r, d, m, 56)
    for h, r, q in [(135, 648, 56), (1266, 486, 44)]:
        a = angles(96)
        p = xyz(r * np.sin(a), h + q * 0.644 * np.sin(a * 24), r * np.cos(a))
        s.rope(p, 12, BRONZE, 5, loop=True, guide=Y)
    button = Part(knob)
    seal = Part(lotus, 176, BRONZE, JADE)

    def body(y):
        return np.interp(y, *np.array(profile[11:]).T)

    for i in range(4):
        with s.at(basis=rot(Y, tau * i / 4)):
            for x in [-0.404, 0.404]:
                a = np.linspace(777.0, 1176.0, 7)
                b = body(a) + 3
                s.rope(xyz(b * np.sin(x), a, b * np.cos(x)), 13, SAND, 5)
            for y in [779, 1158]:
                a = np.linspace(-0.409, 0.409, 11)
                b = body(y) + 4
                s.rope(xyz(b * np.sin(a), y, b * np.cos(a)), 13, BRONZE, 5)
            for y in [851, 967, 1084]:
                for x in [-0.248, 0, 0.248]:
                    p = rot(Y, x)
                    button.put(s, p @ np.array([0, y, body(y) - 5]), p @ rot(X, -0.19))
            if i % 2:
                seal.put(s, [0, 483, 598], rot(X, -0.112))
            else:
                for sign in [-1, 1]:
                    with s.at((0, 0, 0), np.diag([sign, 1, 1])):
                        line = curve(
                            [
                                [0, 302, 624],
                                [125, 463, 595],
                                [201, 537, 560],
                                [99, 648, 577],
                                [39, 546, 592],
                                [102, 513, 591],
                            ],
                            4,
                        )
                        s.rope(line, 15, BRONZE, 6, guide=Z)
                seal.put(s, [0, 496, 598], rot(X, -0.12) * 0.48)
    # Abstract curl of the dragon handle and the five cuffs of the sound tube.
    p = curve(
        [
            [-200, 1365, 0],
            [-166, 1567, 0],
            [-61, 1659, 0],
            [68, 1657, 0],
            [134, 1578, 0],
            [185, 1489, 0],
            [233, 1371, 0],
        ],
        4,
    )
    s.rope(p, 53, SAND, 12, guide=Z)
    s.rope(p + Y * 43, 21, BRONZE, 8, guide=Z)
    s.blob([172, 1476, 0], [121, 96, 93], SAND, 12)
    for j in [-1, 1]:
        s.blob([215, 1516, 74 * j], 25, GILT, 8)
        s.rope([[123, 1501, 42 * j], [118, 1550, 107 * j], [84, 1614, 167 * j]], [27, 23, 6], BRONZE)
    rod(s, [0, 1358, -208], [0, 1671, -208], 86, PATINA)
    for h in np.linspace(1391, 1678, 5):
        socket(s, [0, h, -208], 109, 27, BRONZE)
    ring(s, [0, 1721, 0], 164, 33, OXIDE, 16, X)
    rod(s, [0, 1854, 0], [0, 2362, 0], 43, OXIDE)


def striker(s):
    """Striking post, with the business end aimed at the central rosette."""
    for x in [1250, 2030]:
        for j in [1, -1]:
            s.rope(
                [[x, 932, 125 * j], [x, 1090, 117 * j], [x + (x - 1630) * 0.146, 2866, 92 * j]],
                16,
                HEMP,
            )
    with s.at([699, 942, 0], rot(Z, -tau / 4)):
        s.loft([(0, 24), (3, 121), (31, 143), (1651, 143), (1691, 115), (1692, 18)], OAK)
        for d in [81, 160, 1490, 1571]:
            socket(s, [0, d, 0], 151, 43, OXIDE)
            ring(s, [0, d, 0], 151, 13, BRONZE, 16)
        for d in [551, 1331]:
            for k in range(5):
                ring(s, [0, d + 27 * (k - 2), 0], 153, 15, HEMP, 18)
        ring(s, [0, 1667, 0], 129, 16, SAND, 16)
