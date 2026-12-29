"""A tea pot with a hollow turned spout, raised lid, lugs and a bound cane handle."""

from math import tau, sin, cos
from random import Random
from mathutils import Vector
import kiln as k
from kiln import core, M
from toolshed import path, hose, turn_frames, contour, surface

MOUTH = Vector((116.3, 0, 107))
HOLD = Vector((-145, 122, 0))
ANGLE = -0.165


def body():
    outer = [
        (0, 4.6),
        (31, 4.6),
        (37, 3.75),
        (40, 2.6),
        (41, 0.64),
        (41.5, 0),
        (46.9, 0),
        (47.2, 0.73),
        (47.1, 2.27),
        (46.92, 3.06),
        (47.2, 4.8),
        (48.8, 6.17),
        (52.7, 8.44),
        (56.54, 11.43),
        (60.84, 15.76),
        (64.9, 21.15),
        (67.87, 27.06),
        (70.34, 35.33),
        (71.04, 41.59),
        (70.69, 47.67),
        (69.1, 54.91),
        (66.43, 61.48),
        (62.59, 67.81),
        (57.45, 73.19),
        (50.51, 78.08),
        (45.32, 80.9),
        (42.35, 83.6),
        (41.28, 85.93),
        (41.25, 87.8),
        (42.72, 90.08),
        (44, 90.69),
        (44.37, 91.4),
        (44.2, 92.23),
        (43.42, 92.66),
        (40.98, 92.67),
        (40.35, 92.34),
        (40.12, 91.73),
        (40, 89.92),
        (37, 89.9),
        (36.8, 87.5),
    ]
    inner = [
        (36.69, 84.6),
        (37.91, 82.07),
        (40.19, 79.3),
        (48, 74.72),
        (56.4, 68.54),
        (61.2, 63.68),
        (64.97, 55.42),
        (66.44, 47.3),
        (66.63, 41.1),
        (65.78, 34.28),
        (62.19, 25.35),
        (57.9, 18.79),
        (53, 14.14),
        (45, 10.56),
        (39, 9.6),
        (31, 9.1),
        (0, 9),
    ]

    def lathe(a, r, z, i):
        return r + 0.12 * sin(5 * a + z * 0.032) + 0.09 * cos(3 * a) + 0.046 * cos(
            1.45 * z
        ), z

    def mat(j):
        if j in (5, 6):
            return 2
        if j in (9, 31):
            return 3
        if 10 <= j < 34:
            return 0
        return 1

    k.ring(
        "Gourd",
        outer + inner,
        ["bloom", "plain", "clay", "gold"],
        sides=228,
        segments=84,
        deform=lathe,
        uv=lambda x, y, z, u, j: (u, max(0.016, min(1, z / 94 + 0.019))),
        assign=mat,
    )
    lid = [
        (0, 100.53),
        (20, 98.25),
        (31, 93.95),
        (34.4, 91.87),
        (34.75, 85.4),
        (35.43, 84.91),
        (36.12, 85.07),
        (36.28, 86.23),
        (36.37, 90.34),
        (39.5, 90.54),
        (39.76, 91.16),
        (39.87, 92.3),
        (40.21, 92.89),
        (42.97, 92.94),
        (43.46, 93.46),
        (43.41, 94.4),
        (43, 94.92),
        (42.07, 95.4),
        (39.73, 95.71),
        (38.44, 96.27),
        (34.13, 98.41),
        (28.23, 100.45),
        (21.92, 102.29),
        (15.1, 103.52),
        (9.53, 104.11),
        (0, 104.3),
    ]
    k.ring(
        "Lid",
        lid,
        ["plain", "gold", "clay"],
        sides=166,
        segments=60,
        assign=lambda j: 1 if j == 16 else 2 if 4 <= j < 6 else 0,
        uv=lambda x, y, z, u, j: (u, (j + 3) / 34),
    )
    k.ring(
        "Button",
        [
            (0, 104.1),
            (8, 103.97),
            (10.74, 104.09),
            (11, 104.65),
            (10.5, 105.1),
            (8.21, 105.44),
            (6.52, 105.94),
            (5.67, 107.13),
            (5.26, 109),
            (5.48, 110.3),
            (8.12, 111.49),
            (9.39, 112.8),
            (9.45, 114.37),
            (8.91, 115.55),
            (7.86, 116.34),
            (6.19, 116.93),
            (3.02, 117.3),
            (0, 117.38),
        ],
        ["gold", "dark", "plain"],
        sides=92,
        segments=36,
        uv=lambda x, y, z, u, j: (u, (z - 102) / 16),
        assign=lambda j: 1 if j == 5 else 2 if j > 6 and j != 12 else 0,
    )
    k.sphere(
        "Vent",
        (-5.39, -22.21, 102.24),
        (1.49, 1.5, 0.42),
        "dark",
        (0.192, -0.06, 0.08),
        20,
    )
    contour(
        "Vent ring", (-5.39, -22.21, 102.26), 1.86, 0, 0.33, "gold", 42, 8
    ).rotation_euler = (0.192, -0.06, 0.08)


def spout():
    # Center, tangent and radius vary independently. The inner and outer paths join at the lip.
    anchors = [
        (49, 0, 33, 24.5),
        (61.5, 0, 36, 22.5),
        (72.4, 0, 41.6, 18.9),
        (79.2, 0, 47.8, 16.4),
        (85.78, 0, 58, 13.3),
        (90.74, 0, 70.4, 10.2),
        (94.87, 0, 82, 8.75),
        (100.38, 0, 91, 8.31),
        (107, 0, 96.47, 8.89),
        (113.56, 0, 99.59, 9.72),
        (116.3, 0, 101.3, 10.14),
    ]
    route = path(anchors, 3 if k.LIVE else 6)
    frames = turn_frames([Vector(p[:3]) for p in route], (0, 1, 0))
    rings = []
    levels = []
    count = 28 if k.LIVE else 76

    def add(f, r, t=0):
        p, a, b, d = frames[f]
        opening = min(1.0, max(0.0, (p.z - 78) / 23))
        row = []
        for j in range(count):
            u = tau * j / count
            cs, sn = cos(u), sin(u)
            tip = opening**6 * (max(0.0, -sn) ** 5 * 3.7)
            row.append(
                p
                + a * (cs * r * (1.0 - 0.075 * opening))
                + b * (sn * r)
                + d * (t + tip)
            )
        levels.append(0.04 + 0.91 * abs(f) / (len(route) - 1))
        rings.append(row)

    for i, row in enumerate(route):
        add(i, row.w)
    end = len(route) - 1
    add(end, 9.89, 0.67)
    add(end, 9.33, 0.97)
    add(end, 8.77, 0.74)
    add(end, 8.4, 0.21)
    for i in range(end, -1, -1):
        add(i, route[i].w - 1.88 - 2.6 * (1 - i / end) ** 2)
    surface(
        "Spout",
        rings,
        ["plain", "gold", "dark"],
        v=levels,
        index=lambda i, j: (
            1 if i in [end, end + 1, end + 2] else 2 if i > end * 1.45 else 0
        ),
    )
    # The point facing down when the vessel is tipped is the pouring lip.
    return rings[end + 2][3 * count // 4]


def handle():
    rng = Random(116)
    for i, c in enumerate(
        [
            (0.475, 0.232, 0.061),
            (0.327, 0.139, 0.040),
            (0.254, 0.083, 0.019),
            (0.532, 0.307, 0.114),
        ]
    ):
        M["cane" + str(i)] = core.matte("Cane " + str(i), c, 0.42)
    M["reed"] = core.matte("Rattan base", (0.128, 0.048, 0.012), 0.43)
    for sign in [-1, 1]:
        x = sign * 52
        loop = path(
            [
                (x * 1.06, 0, 66),
                (x * 1.16, 0, 75),
                (x * 1.14, 0, 82),
                (x, 0, 87),
                (x * 0.89, 0, 84),
                (x * 0.87, 0, 79),
                (x * 0.93, 0, 73),
            ],
            3 if k.LIVE else 7,
        )
        hose(
            "Lug",
            loop,
            3.63,
            "plain",
            sides=12 if k.LIVE else 25,
            v=(0.127, 0.724),
            width=1.43,
        )
        loop = path(
            [
                (x, -6, 89),
                (x, -5, 82),
                (x, 0, 79.6),
                (x, 5, 82),
                (x, 6, 89),
                (x, 3.03, 95.32),
                (x, 0, 97.02),
                (x, -4.9, 94),
                (x, -6, 89),
            ],
            3 if k.LIVE else 5,
        )
        hose("Ring", loop, 1.13, "gold", reference=(1, 0, 0), sides=8 if k.LIVE else 12)
    route = path(
        [
            (-52.5, 0, 91),
            (-58, 0, 111),
            (-58.38, 0, 132),
            (-52, 0, 151),
            (-37, 0, 166),
            (-20, 0, 172),
            (1, 0, 174),
            (21, 0, 171.5),
            (38, 0, 165),
            (52, 0, 150),
            (58, 0, 130),
            (57.7, 0, 110),
            (52.5, 0, 91),
        ],
        5 if k.LIVE else 10,
    )
    hose("Handle", route, 4.87, "reed", sides=12 if k.LIVE else 20, width=1.08)
    frames = turn_frames(route, (0, 1, 0))
    lengths = [0]
    for p, q in zip(route, route[1:]):
        lengths.append(lengths[-1] + (q - p).length)

    def at(t):
        import bisect

        i = max(0, min(len(route) - 2, bisect.bisect_right(lengths, t) - 1))
        f = (t - lengths[i]) / (lengths[i + 1] - lengths[i])
        return tuple(a.lerp(b, f) for a, b in zip(frames[i], frames[i + 1]))

    for j in range(6 if k.LIVE else 15):
        r = tau * j / (6 if k.LIVE else 15)
        curve = [p + 4.42 * (a * cos(r) * 1.08 + b * sin(r)) for p, a, b, d in frames]
        hose("Skein", curve, 1.08, "cane" + str(j % 3), sides=6 if k.LIVE else 10)
    # Raised helices above the longitudinal strands, bound tightly at both ends.
    pitch = 3.07 if k.LIVE else 1.71
    stops = (8, 28, lengths[-1] - 28, lengths[-1] - 8)
    for a, b in [(stops[0], stops[1]), (stops[1], stops[2]), (stops[2], stops[3])]:
        accent = a == stops[0] or b == stops[3]
        wraps = round((b - a) / (pitch * (0.67 if accent else 1)))
        ring_count = 10 if k.LIVE else 22
        rings = []
        for j in range(wraps * ring_count + 1):
            t = a + (b - a) * j / (ring_count * wraps)
            f = j / ring_count * tau
            c, w, u, d = at(t)
            side = w * cos(f) * 1.08 + u * sin(f)
            center = c + side * (5.3 + 0.13 * sin(f * 0.13))
            cross = 4 if k.LIVE else 8
            rings.append(
                [
                    center
                    + side * 0.49 * cos(tau * i / cross)
                    - d * (b - a) / wraps * 0.44 * sin(tau * i / cross)
                    for i in range(cross)
                ]
            )
        mats = ["reed", "cane2", "dark"] if accent else ["cane0", "cane1", "cane3"]
        order = [rng.choice([0, 0, 0, 1, 2]) for _ in range(wraps + 1)]
        surface("Binding", rings, mats, index=lambda j, i: order[j // ring_count])
    for i in [7.5, 27, 29, lengths[-1] - 29, lengths[-1] - 27, lengths[-1] - 7.5]:
        c, a, b, d = at(i)
        coil = [
            c + (a * cos(tau * j / 16) * 1.08 + b * sin(tau * j / 16)) * 5.48
            for j in range(17)
        ]
        hose("Ferrule", coil, 0.63, "gold", reference=d, sides=5 if k.LIVE else 9)


def kettle():
    parent = k.GROUP
    obj = k.group("Teapot", HOLD, ANGLE)
    k.GROUP = obj
    body()
    tip = spout()
    obj["lip_mm"] = tuple(tip)
    handle()
    k.GROUP = parent
    return obj
