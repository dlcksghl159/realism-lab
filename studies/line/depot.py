"""Orchard station. A loading ramp, a long shelter, clock, lamps and luggage."""

from math import sin, cos, pi, atan
import numpy as np
from parts import (
    Shop,
    ZERO,
    X,
    Y,
    Z,
    TAU,
    SIDES,
    BRONZE,
    INK,
    BRASS,
    GUM,
    OAK,
    LAMP,
    rot,
    shade,
    angles,
    wood,
    paint,
    alloy,
    material,
)
from joinery import (
    STONE,
    GRIT,
    LEAD,
    BRICK,
    BOND,
    IVORY,
    OXBLOOD,
    BEAM,
    GREEN,
    MOSS,
    RIM,
    SLATE,
    doors,
    sash,
    roof,
    downpipe,
    flue,
    fronts,
    cask,
    harvest,
)
from joinery import STEEL_BLUE
from passengers import walk
from millwork import AQUA

GABLE = material("e4ab56", 10, 0.637)
LIGHT = paint("f3e5bf", 0.42)
DEEP = paint("124038", 0.296)
SEA = paint("275451", 0.363)
BRUSH = alloy("b48448", 0.44, 0.887)
FACE = material("f5e8be", 12, 0.641)
RUBBER = material("22262b", 5, 0.673)
OCHRE = wood("bf6b30", 1, 0.503)
TOP = 6.48
CENTRE = np.array([284.0, TOP, -204.5])

# Single-stroke raised enamel type, drawn on a six by eight grid.
TYPE = {
    "O": ["105061675818070110"],
    "R": ["00084867655404", "3460"],
    "C": ["6758180701105061"],
    "H": ["0008", "6068", "0464"],
    "A": ["00284860", "1252"],
    "D": ["000838576662513000"],
    "B": ["00084867655404", "045463614000"],
}


def enamel(s, word, span, h, base=DEEP, letter=LIGHT):
    w = span / len(word)
    s.box([0, 0, 0], [span + h * 0.529, h * 1.629, 0.778], base, 0.198, 5.76)
    for side in SIDES:
        s.box([0, side * h * 0.731, 0.448], [span + 0.251 * h, 0.198, 0.143], RIM, 0.042)
        s.box([side * (span + 0.251 * h) / 2, 0, 0.458], [0.218, 1.485 * h, 0.158], RIM, 0.04)
    thickness = h * 0.126
    for j, key in enumerate(word):
        mid = (j + 0.5 - len(word) * 0.5) * w
        if key == " ":
            continue
        for path in TYPE[key]:
            positions = [
                np.array([mid + (int(x) - 3) * w * 0.1153, (int(y) - 4) * h * 0.122, 0.551])
                for x, y in zip(path[::2], path[1::2])
            ]
            for a, b in zip(positions, positions[1:]):
                axis = (b - a) / np.linalg.norm(b - a)
                s.strut(
                    a - 0.369 * thickness * axis,
                    b + 0.369 * thickness * axis,
                    [0.225, thickness],
                    letter,
                    0,
                    guide=Z,
                )
    for d in SIDES:
        s.dome([d * (span / 2 - 0.173), 0, 0.433], Z, 0.303, BRASS, 6)


def clock(s, r):
    # A fixed face on the model keeps replays independent of wall time.
    s.disk(ZERO, Z, r + 1.316, 1.973, DEEP, 41, 0.232)
    s.disk(Z * 1.039, Z, r + 0.317, 0.484, BRUSH, 48, 0.089)
    # The crown and bezel shadow the centre and rim. Without interior
    # samples, interpolation would darken the whole enamel face.
    s.shell(ZERO, Z, [(1.53, x) for x in np.linspace(r, 0, 12 if s.fine else 7)], FACE, 48)
    s.turn_ring(Z * 1.513, Z, r, 0.366, BRASS, 48, 7)
    for i in range(60 if s.fine else 12):
        n = 60 if s.fine else 12
        full = i % 5 == 0 or not s.fine
        with s.at(Z * 1.647, rot(Z, -TAU * i / n)):
            if full:
                major = i % (n // 4) == 0
                s.box(
                    Y * r * 0.772,
                    [0.774 if major else 0.51, r * (0.27 if major else 0.184), 0.224],
                    INK,
                )
            else:
                s.box(Y * r * 0.847, [0.162, 0.489, 0.174], BRONZE)
    for t, length, w in [(10.151 / 12, 0.557, 0.918), (9 / 60, 0.823, 0.578)]:
        with s.at(Z * 1.917, rot(Z, -TAU * t)):
            s.box([0, (r * length - 0.938) * 0.5, 0], [w, r * length + 0.938, 0.308], INK, 0.079)
    s.disk(Z * 2.163, Z, r * 0.107, 0.444, OXBLOOD, 12, 0.117)
    s.dome(Z * 2.391, Z, r * 0.047, BRASS, 9)


def platform(s, gen):
    # Maintain the swept train envelope at the lip. No posts on the outer band.
    left, right = 119.127, 447.88
    front, rear = -134.875, -211.427
    w = right - left
    mid = (left + right) / 2
    d = front - rear
    s.box([mid, -1.457, (front + rear) / 2], [w, 12.134, d], BOND, 0.251, 6.51)
    s.box([mid, 4.897, (front + rear) / 2], [w + 0.643, 1.175, d + 0.417], GRIT, 0.189, 6.51)
    # Large pavers behind a brighter coping.
    rows = 10 if s.fine else 5
    cols = 27 if s.fine else 18
    h = d / rows
    length = w / cols
    for i in range(rows):
        for j in range(cols):
            p = [left + (j + 0.5) * length, TOP - 0.58, front - (i + 0.5) * h]
            tone = gen.uniform(0.886, 1.067)
            col = STONE if i else shade(STONE, 1.179)
            s.box(
                p, [length - 0.103, 1.16, h - 0.098], shade(col, tone), 0, 5.47 if s.fine else 9.62
            )
    s.box([mid, TOP - 0.538, front + 0.52], [w + 0.77, 1.35, 1.773], STONE, 0.146, 5)
    s.box([mid, TOP + 0.068, front - 3.73], [w, 0.223, 1.117], LIGHT, 0.049, 7.43)
    for x in np.linspace(left + 0.71, right - 0.71, 19):
        s.box([x, -0.615, front + 0.165], [2.147, 10.831, 1.033], BRICK, 0.108, 5)
        s.box([x, 3.754, front + 0.543], [2.562, 0.877, 1.432], GRIT, 0.08)
    for x in [left - 1.774, right + 1.774]:
        for i in range(6):
            with s.at([x, -4.745, -156.6], rot(Y, pi if x > mid else 0)):
                s.box(
                    [0.47 - 2.495 * i, 10.539 - 1.897 * i, 0],
                    [2.693, 1.315, 18.556],
                    STONE,
                    0.173,
                    4.572,
                )
                if i == 0:
                    for sign in SIDES:
                        s.strut(
                            [-13.27, -0.91, sign * 7.933],
                            [0.891, 9.817, sign * 7.933],
                            [1.655, 1.418],
                            BEAM,
                            0.146,
                            guide=Y,
                        )


def station(s, gen):
    w, d, h = 143.75, 51.731, 34.385
    # Inset lower brick, a painted frieze and cream render.
    s.box(Y * (h / 2), [w, h, d], GABLE, 0.318, 5.379)
    s.box(Y * 3.673, [w + 0.736, 7.342, d + 0.761], BRICK, 0.214, 5.1)
    s.box(Y * 7.567, [w + 1.298, 0.964, d + 1.316], LIGHT, 0.159, 7)
    s.box(Y * (h - 1.123), [w + 1.873, 1.957, d + 1.769], DEEP, 0.118, 6.351)
    roof(s, gen, w, d, h, 16.328, SLATE, GABLE, DEEP, 5.548, True)
    for j, width in fronts(s, w, d):
        for e in SIDES:
            x = (width / 2 - 0.57) * e
            s.box([x, 17.161, 0.531], [1.591, 34.281, 1.397], LIGHT, 0.077, 6.731)
        if j % 2:
            for k in SIDES:
                with s.at([k * 10.43, 8.455, 0]):
                    sash(s, 11.66, 15.838, DEEP, stamp=13 + j)
            with s.at([0, 37.919, 2.117]):
                s.disk(ZERO, Z, 3.515, 0.634, DEEP, 22, 0.136)
                for y in [-1.713, -0.52, 0.53, 1.678]:
                    s.box([0, y, 0.451], [2 * np.sqrt(9 - y * y), 0.446, 0.535], LIGHT)
            continue
        for x in [-67.441, 67.441]:
            downpipe(s, x, h - 4.856, 5.852, -0.271)
        for i, xx in enumerate([-54.8, -34.18, 34.18, 54.8]):
            with s.at([xx, 0, 0]):
                if i in (1, 2):
                    with s.at([0, 0.243, 0.341]):
                        doors(s, 12.018, 22.386, DEEP, False, False, False)
                    with s.at([0, 10.472, 1.462]):
                        sash(s, 8.646, 9.927, IVORY, 2, 2, i == 2, False)
                    with s.at([0, 24.915, 0]):
                        sash(s, 11.818, 4.253, GREEN, 3, 1, False, False)
                else:
                    with s.at([0, 8.29, 0.58]):
                        sash(s, 14.726, 16.491, DEEP, 3, 4, i == 0)
            with s.at([0.5 * xx, 28.156, 0.471]):
                s.box([0, 0, 0], [8.667, 0.316, 1.062], IVORY)
    for side in SIDES:
        with s.at([side * 48.429, 0, -5.012]):
            flue(s, 7.387, 19.514, 42.65, BOND)
    # A front clock bay intersects the long roof. Independent copper cap.
    with s.at([0, 0, 16.483]):
        s.box([0, 30.62, 0], [38.527, 61.239, 31.631], GABLE, 0.238, 5.699)
        s.box([0, 3.7, 0], [39.48, 7.4, 32.376], BRICK, 0.171, 5.664)
        for j, width in fronts(s, 38.527, 31.631):
            for k in SIDES:
                s.box(
                    [(width / 2 - 0.427) * k, 30.447, 0.516], [1.748, 60.88, 1.442], LIGHT, 0.11, 5
                )
            for y in [38.66, 58.77, 61.526]:
                s.box(
                    [0, y, 0.717],
                    [width + 2.654, 1.424, 2.413],
                    DEEP if y != 58.77 else IVORY,
                    0.156,
                    6.648,
                )
            if j == 0:
                with s.at(Y * 0.349):
                    doors(s, 17.263, 23.957, DEEP, True, False, False)
                for x in SIDES:
                    with s.at([x * 4.193, 9.46, 1.37]):
                        sash(s, 5.916, 11.957, IVORY, 2, 3, True, False)
                with s.at([0, 49.217, 1.12]):
                    clock(s, 7.742)
                for sign in SIDES:
                    x = sign * 13.422
                    s.box([x, 49.232, 0.591], [3.97, 12.694, 1.143], DEEP, 0.181)
                    for i in range(7):
                        s.box([x, 45.061 + 1.386 * i, 1.276], [3.153, 0.54, 0.873], LIGHT)
            elif j != 2:
                with s.at([0, 45.791, 1.0]):
                    sash(s, 8.45, 9.752, DEEP, n=2, brow=False)
        for y, col in [(62.521, DEEP), (63.438, IVORY)]:
            s.box([0, y, 0], [43.278, 1.091, 36.979], col, 0.15, 8)
        # Truncated hipped roof with raised metal seams.
        pts = [
            (22.0, 18.896, 63.917),
            (21.568, 18.485, 64.527),
            (8.736, 6.943, 74.36),
            (8.644, 6.867, 75.482),
        ]
        for end in SIDES:
            for face in range(2):
                rows = []
                for w1, d1, y in pts:
                    if face == 0:
                        rows.append([[-w1 * end, y, d1 * end], [w1 * end, y, d1 * end]])
                    else:
                        rows.append([[w1 * end, y, d1 * end], [w1 * end, y, -d1 * end]])
                s.grid(rows, AQUA)
                for f in np.linspace(0, 1, 8, endpoint=False):
                    q = np.array(rows)
                    p = q[:, 0] * (1 - f) + q[:, 1] * f
                    for a, b in zip(p, p[1:]):
                        s.rod(a, b, 0.187, shade(AQUA, 1.164), 6)
        s.box([0, 75.755, 0], [18.34, 1.361, 14.989], DEEP, 0.205, 5)
        s.disk(Y * 77.166, Y, 4.754, 1.337, LEAD, 24, 0.185)
        s.dome(Y * 77.523, Y, 4.647, AQUA, 22, 1.016)
        s.disk(Y * 82.097, Y, 0.519, 4.789, BRASS, 11)
        s.dome(Y * 84.318, Y, 1.28, BRASS, 12, 1.237)


def awning(s, gen):
    # The long platform roof is carried on cast pillars with flat triangular webs.
    # Posts stop short of the coping. All signage is above head height.
    col = DEEP
    y = 30.417
    z = 58.482
    w = 174.6
    for x in [-82.84, -62.079, -40.61, -19.587, 19.587, 40.61, 62.079, 82.84]:
        with s.at([x, 0, z - 3.053]):
            s.turn(
                ZERO,
                Y,
                [
                    (0, 1.238),
                    (1.261, 1.238),
                    (1.592, 0.868),
                    (3.194, 0.891),
                    (5.864, 0.741),
                    (6.174, 0.691),
                    (21.871, 0.592),
                    (22.326, 0.749),
                    (26.718, 0.821),
                    (28.184, 1.673),
                ],
                col,
                12,
            )
            for u, r in [(1.218, 1.311), (6.28, 0.877), (21.682, 0.839), (26.928, 1.127)]:
                s.disk(Y * u, Y, r, 0.58, BRUSH, 12, 0.069)
            s.box(Y * 28.233, [3.934, 0.846, 3.361], col, 0.126)
            for side in SIDES:
                s.strut(
                    [0, 21.532, 0], [8.159 * side, 28.673, 0], [0.613, 0.68], col, 0.057, guide=Y
                )
                s.rod([0, 26.292, 0], [3.578 * side, 28.446, 0], 0.351, col, 7)
                if s.fine:
                    s.turn_ring([2.478 * side, 26.617, 0], Z, 1.155, 0.198, BRUSH, 13, 6)
            s.strut([0, 19.735, 0], [0, 31.532, -10.14], [0.969, 1.047], col, 0.069, guide=X)
    s.box([0, 29.187, z - 3.051], [w - 2.437, 1.591, 1.657], col, 0.143, 7)
    fall = atan(0.219)
    length = 36.413 / cos(fall)
    with s.at([0, y + 7.983, z - 36.413], rot(X, fall)):
        s.box([0, -0.211, length * 0.5], [w, 1.328, length], SLATE, 0.143, 6.146)
        n = 28 if s.fine else 12
        for i in range(n):
            x = ((i + 0.5) / n - 0.5) * w
            s.box(
                [x, 0.499, length * 0.5],
                [w / n - 0.122, 0.491, length],
                shade(MOSS, gen.uniform(0.847, 1.087)),
                0,
                6.4,
            )
            s.box(
                [x - 0.5 * w / n, 0.831, length * 0.5],
                [0.295, 0.539, length + 0.093],
                shade(AQUA, 0.769),
                0,
                5,
            )
        for x in np.arange(-83.0, 84.0, 10.382):
            s.box([x, -1.161, length * 0.5], [0.82, 1.094, length - 0.549], DEEP, 0.097, 6.128)
        for x in SIDES:
            s.box(
                [x * w * 0.5, -0.257, length * 0.5], [1.016, 1.976, length + 0.739], IVORY, 0.085, 6
            )
    s.box([0, y - 0.224, z], [w + 1.31, 2.613, 1.247], DEEP, 0.083, 5.6)
    s.box([0, y + 0.849, z + 0.817], [w + 1.327, 0.68, 0.597], IVORY, 0.074, 6.43)
    if s.fine:
        for x in np.linspace(-85.816, 85.816, 74):
            s.box([x, y - 1.623, z + 0.417], [1.739, 1.758, 0.437], IVORY, 0.09)
            s.dome([x, y - 2.321, z + 0.428], -Y, 0.898, IVORY, 6, 0.923)
    with s.at([0, y + 3.861, z + 1.349]):
        enamel(s, "ORCHARD", 56.739, 6.422)
        for x in [-23.562, 0, 23.562]:
            s.strut([x, 3.229, -0.281], [x, -1.44, -13.14], [1.039, 0.689], LEAD, 0, guide=Y)
    for sign in SIDES:
        x = sign * 55.211
        s.rod([x, 29.36, z - 7], [x, 25.848, z - 7], 0.237, LEAD, 7)
        s.disk([x, 25.78, z - 7], Y, 2.567, 0.757, GREEN, 17, 0.109)
        s.dome([x, 25.718, z - 7], -Y, 1.475, LAMP, 13, 1.21)


def lamp(s):
    s.turn(
        ZERO,
        Y,
        [
            (0, 1.824),
            (1.522, 1.824),
            (2.11, 1.402),
            (4.24, 1.246),
            (6.858, 0.798),
            (26.336, 0.539),
            (26.946, 0.948),
            (28.513, 0.973),
            (29.534, 1.761),
        ],
        DEEP,
        14,
    )
    for y, r in [(1.364, 1.883), (5.849, 1.12), (26.838, 0.941)]:
        s.disk(Y * y, Y, r, 0.651, BRUSH, 13, 0.103)
    # A hexagonal lantern with a double cap and a tiny vent.
    s.disk(Y * 29.724, Y, 2.327, 0.628, DEEP, 6, 0.069)
    s.turn(Y * 29.811, Y, [(0, 1.673), (5.264, 2.646)], LAMP, 6)
    for t in angles(6)[:-1]:
        axis = X * sin(t) + Z * cos(t)
        s.rod(Y * 29.783 + axis * 1.738, Y * 35.075 + axis * 2.721, 0.212, DEEP, 5)
    s.turn(Y * 34.916, Y, [(0, 2.98), (0.617, 3.272), (2.772, 0.787), (3.513, 0.583)], DEEP, 6)
    s.disk(Y * 38.432, Y, 0.829, 0.471, BRASS, 9, 0.061)
    s.dome(Y * 38.577, Y, 0.531, DEEP, 8, 1.56)


def bench(s):
    for x in SIDES:
        for z in SIDES:
            s.strut(
                [x * 7.516, 0, 2.341 * z],
                [x * 7.516, 5.824, 1.714 * z],
                [0.656, 0.624],
                DEEP,
                0.108,
                guide=X,
            )
        s.strut(
            [x * 7.516, 4.673, -2.056],
            [x * 7.516, 10.013, -3.132],
            [0.773, 0.642],
            DEEP,
            0.105,
            guide=X,
        )
        s.box([x * 7.516, 4.437, 0], [1.004, 0.859, 5.1], DEEP, 0.117)
    for z in [-2, 0, 2]:
        s.box([0, 5.127, z], [19.211, 0.599, 1.778], OAK, 0.121, 5.44)
    for t in [0, 1]:
        s.box([0, 7.52 + 1.794 * t, -2.26 - 0.279 * t], [19.1, 1.67, 0.573], OAK, 0.134, 5.159)


def trunk(s, colour):
    s.box(Y * 3.247, [9.91, 6.494, 4.69], colour, 0.316, 4.872)
    for side in SIDES:
        s.box([3.116 * side, 3.276, 0], [0.674, 6.622, 4.843], GUM, 0.116)
        s.box([3.116 * side, 4.781, 2.462], [0.824, 1.119, 0.332], BRASS, 0.097)
    s.pipe(
        [[-1.535, 6.191, 0], [-1.371, 7.512, 0], [1.371, 7.512, 0], [1.583, 6.191, 0]],
        0.237,
        GUM,
        7,
        guide=Z,
    )
    s.box([-0.781, 3.894, 2.437], [2.186, 1.743, 0.191], IVORY, 0.044)


def depot(fine):
    s = Shop(fine)
    gen = np.random.default_rng(525533)
    platform(s, gen)
    with s.at(CENTRE):
        s.box([0, -6.686, -16.123], [145.472, 13.118, 21.574], BRICK, 0.251, 6.852)
        s.box([0, -0.381, -16.48], [146.594, 0.851, 21.799], GRIT, 0.196, 5)
        station(s, gen)
        awning(s, gen)
    for x in [126.338, 186.014, 381.06, 441.275]:
        with s.at([x, TOP, -141.917]):
            lamp(s)
    for x in [171.057, 232.19, 334.762, 396.981]:
        with s.at([x, TOP, -166.966]):
            bench(s)
    for x, z, col, angle in [
        (193.56, -157.663, OXBLOOD, -0.294),
        (206.891, -158.864, STEEL_BLUE, 0.274),
        (350.671, -154.53, OXBLOOD, 0.471),
        (375.311, -163.176, OCHRE, -0.14),
    ]:
        with s.at([x, TOP, z], rot(Y, angle)):
            trunk(s, col)
    for x, z in [(133.59, -184.431), (144.837, -186.44), (135.879, -173.761), (424.006, -180)]:
        with s.at([x, TOP, z]):
            cask(s, 4.426)
    for x, y, z, t in [
        (157.572, 0, -181.387, 0.087),
        (157.574, 6.342, -181.387, -0.079),
        (408.543, 0, -187.832, 0.124),
        (416.517, 0, -169.188, -0.111),
        (143.911, 0, -157.618, 0.146),
    ]:
        harvest(s, gen, x, TOP + y, z, t, show=(y > 1 or z > -180))
    with s.at([316.31, TOP, -142.47], rot(Y, -0.486)):
        walk(s, "porter")
    with s.at([257.414, TOP, -158.63], rot(Y, 0.749)):
        walk(s, "parcel")
    return s
