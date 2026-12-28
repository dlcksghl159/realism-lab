"""Cut stone, two approaches and a parapet. Local +Z points out of the ring."""

import argparse
from gate import approach
import numpy as np
from loom import Loom, Y, Z, angles, xyz, rot, tau, material, shade
from joinery import Part, BASE, WARM, BRONZE, PATINA, box, beam, socket, rod

AXIS = 1.967
N = 32
R = 9260
ICE = material("9c9a90", 3, 0.679)
GREY = material("777a74", 3, 0.725)
COLD = material("636966", 3, 0.8)
SHALE = material("454644", 3, 0.761)
MOSS = material("6e6f54", 3, 0.737)
CAST = material("423d2e", 4, 0.43, 0.67)
EMBER = material("ff812e", 5, 0.521)


def petals(s, y0, y1, radius, n, m):
    # A repeated, faceted lotus form cut into the bed below each neck.
    a = angles(5 * n)
    shape = (np.cos(n * a) + 1.0) * 0.5
    y = y0 + (y1 - y0) * np.array([0, 0.254, 0.802, 1])[:, None]
    y = y + shape * (y1 - y0) * np.array([0, 0.02, 0.15, 0.26])[:, None]
    r = radius * (np.array([0.629, 0.952, 0.963, 0.649])[:, None] + 0.148 * shape)
    s.grid(xyz(r * np.sin(a), y, r * np.cos(a)), m, closed=True, flip=y0 > y1)


def standard(s):
    with s.at(basis=rot(Y, tau / 16)):
        s.loft([(-14, 331), (19, 339), (105, 328), (147, 282), (151, 225)], COLD, 8)
        s.loft(
            [
                (124, 278),
                (165, 268),
                (258, 139),
                (307, 123),
                (347, 139),
                (363, 99),
                (604, 99),
                (623, 139),
                (774, 168),
            ],
            BASE,
            8,
        )
        s.loft([(758, 188), (827, 286), (875, 282), (891, 266), (891, 3)], ICE, 8)
        s.loft([(874, 289), (901, 279), (942, 251), (942, 16)], GREY, 8)
        petals(s, 159, 247, 234, 8, WARM)
        petals(s, 823, 709, 245, 8, WARM)
        socket(s, [0, 664, 0], 158, 99, GREY, 8)
        socket(s, [0, 469, 0], 118, 32, PATINA, 8)
        s.loft([(942, 241), (984, 224), (1012, 221)], WARM, 8)
        s.loft([(1286, 221), (1308, 238), (1362, 243), (1362, 14)], WARM, 8)
    for i in range(4):
        with s.at(basis=rot(Y, (i + 0.5) * tau / 4)):
            box(s, [0, 1148, 151], [128, 361, 85], WARM, 16)
            for k in [-1, 1]:
                box(s, [k * 52, 1138, 169], [34, 356, 76], BASE)
            s.stud((0, 1142, 191), 57, 18, GREY, Z, n=8)
            s.stud((0, 1142, 204), 32, 12, BRONZE, Z, n=8)
    s.loft([(961, 67), (1007, 135), (1246, 133), (1307, 68)], EMBER, 16)

    # Keep a break between the roof and housing. Lift each of the eight tips.
    def flare(p, a):
        p[:, :, 1] += ((1 + np.cos(a * 8)) * 0.5) ** 4 * np.array(
            [0, 7, 31, 56, 80, 38, 24, 9, 0, 0]
        )[:, None]
        return p

    with s.at(basis=rot(Y, tau / 16)):
        s.loft(
            [
                (1331, 218),
                (1349, 281),
                (1378, 379),
                (1399, 417),
                (1436, 419),
                (1457, 364),
                (1511, 244),
                (1573, 162),
                (1602, 127),
                (1602, 61),
            ],
            COLD,
            32,
            fn=flare,
        )
    s.loft([(1584, 119), (1615, 132), (1647, 97), (1665, 74), (1719, 69), (1726, 23)], ICE, 8)
    s.loft([(1665, 89), (1726, 67), (1771, 97), (1834, 68), (1877, 37), (1944, 4)], CAST, 12)
    socket(s, [0, 1681, 0], 101, 36, BRONZE, 8)


def post(s):
    box(s, (0, 173, 0), (282, 201, 282), GREY, 19)
    box(s, (0, 448, 0), (192, 452, 192), BASE, 18)
    box(s, (0, 674, 0), (224, 72, 224), WARM, 13)
    box(s, (0, 733, 0), (251, 64, 251), BASE, 11)
    s.loft([(756, 94), (789, 88), (827, 104), (877, 96), (930, 34), (941, 4)], GREY, 8)
    socket(s, (0, 768, 0), 105, 25, BRONZE, 8)
    for k in [-1, 1]:
        s.stud([0, 429, 96 * k], 62, 16, GREY, Z * k, n=8)
        s.stud([0, 429, 111 * k], 29, 14, BRONZE, Z * k, n=8)


def rail(s, a, b, tall=False):
    a, b = np.array(a), np.array(b)
    center = 0.5 * (a + b)
    rod(s, a + Y * 587, b + Y * 587, 85, ICE, 8)
    rod(s, a + Y * 307, b + Y * 307, 43, GREY, 8)
    with s.at(center):
        with s.at(basis=rot(Y, tau / 16)):
            s.loft(
                [
                    (106, 177),
                    (172, 142),
                    (212, 104),
                    (262, 61),
                    (382, 68),
                    (471, 124),
                    (503, 112),
                    (539, 88),
                ],
                GREY,
                8,
            )
        if tall:
            petals(s, 465, 402, 114, 6, BASE)
        socket(s, [0, 219, 0], 96, 54, WARM, 8)


def panel(s):
    """One section of the rim, including the outside wall and inset slab faces."""
    angles0 = np.linspace(-tau / N * 0.5, tau / N * 0.5, 9)
    for profile, m in [
        ([(-5893, 8771), (-786, 8993), (-693, 9210)], SHALE),
        ([(-731, 9221), (-638, 9449), (-499, 9449), (-330, 9305), (-219, 9439)], COLD),
        (
            [
                (-334, 9336),
                (-203, 9624),
                (-117, 9672),
                (-26, 9672),
                (-6, 9513),
                (-6, 9304),
                (-6, 8997),
                (-80, 8984),
            ],
            BASE,
        ),
    ]:
        y, r = np.array(profile).T[:, :, None]
        pts = xyz(r * np.sin(angles0), y, r * np.cos(angles0))
        s.grid(pts, m)
    # The parapet stands above the narrow dark gasket round the pavement.
    box(s, (0, 81, 9256), (1857, 186, 461), COLD, 26)
    box(s, (0, 166, 9256), (1824, 59, 477), BASE, 21)
    for i in range(2):
        box(s, [(i - 0.5) * 901, -1252, 8981], [889, 965, 219], GREY, 43)
    a = tau / N * 0.5
    rail(s, [R * np.sin(a), 0, R * np.cos(a)], [-R * np.sin(a), 0, R * np.cos(a)], True)


def bridge(s):
    """Ten shallow risers down from the ring to a flat span and a landing."""
    rng = np.random.default_rng(4096)
    start = 9140
    low = -1690
    for i in range(10):
        h = low * (i + 1) / 10
        z = start + 401 * i
        box(s, [0, h - 146, z + 132], [3540, 292, 597], shade(WARM, rng.uniform(0.91, 1.043)), 21)
        for k in [-1, 1]:
            box(s, [1708 * k, h - 176, z + 146], [347, 626, 576], BASE, 28)
    for k in [-1, 1]:
        beam(s, [k * 1321, -692, start - 150], [k * 1321, low - 558, 13108], [568, 319], COLD)
    for i in range(7):
        box(
            s,
            [0, low - 152, 13391 + i * 799],
            [3541, 304, 793],
            shade(WARM, rng.uniform(0.937, 1.08)),
            19,
        )
    # Granite stringers, cap stones and pairs of piers reach down to the terrain.
    for z in [13065, 15994, 18575]:
        box(s, [0, low - 747, z], [3751, 423, 720], COLD, 44)
        for x in [-1046, 1046]:
            box(s, [x, -5799, z], [698, 6933, 693], COLD, 53)
            box(s, [x, low - 994, z], [904, 265, 875], WARM, 39)
    for k in [-1, 1]:
        x = k * 1689
        box(s, [k * 1344, low - 421, 15896], [441, 371, 5715], COLD)
        with s.at([x, 0, 0], rot(Y, tau / 4 * k)):
            pre = None
            for z, y0 in [
                (9391, -62),
                (11180, -873),
                (13019, low),
                (14868, low),
                (16717, low),
                (18559, low),
            ]:
                p = np.array([-k * z, y0, 0])
                if z > 9400:
                    with s.at(p):
                        post(s)
                if pre is not None:
                    rail(s, pre, p)
                    beam(s, pre + Y * 51, p + Y * 51, [215, 321], GREY)
                pre = p
    # Extend the bell house plinth through the valley floor.
    box(s, [0, -8030, 23080], [7934, 9680, 5152], COLD, 92)
    box(s, [0, -3591, 23080], [8445, 556, 5813], BASE, 65)
    box(s, [0, -2516, 20119], [4136, 1635, 2826], WARM, 39)


def build(samples):
    s = Loom()
    shaft = Part(post)
    lamp = Part(standard)
    block = Part(panel)
    rng = np.random.default_rng(817)
    # Leave two spans clear at each approach.
    for i in range(N):
        with s.at(basis=rot(Y, tau * i / N)):
            if i % 16 != 0:
                if i % 8 == 4:
                    with s.at([0, 0, R]):
                        box(s, [0, 78, 0], [725, 189, 699], BASE, 27)
                    lamp.put(s, [0, 155, R])
                else:
                    shaft.put(s, [0, 0, R])
            if i % 16 not in (0, 15):
                block.put(s, basis=rot(Y, tau / (2 * N)), tint=rng.uniform(0.883, 1.04))
    with s.at(basis=rot(Y, tau / (N * 8))):
        s.loft(
            [(-7412, 9187), (-1655, 9187), (-786, 9155), (-166, 9217), (-123, 9157), (-58, 16)],
            SHALE,
            128,
        )
    bridge(s)
    approach(s, shaft, rail)
    s.save("terrace", ao=samples, pitch=1, reach=0.562, bias=0.003, meta={"yaw": AXIS})


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("--samples", type=int, default=36)
    build(p.parse_args().samples)
