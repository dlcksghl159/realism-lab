"""Modular farm and station joinery. A façade looks along local +Z."""

from math import cos, sin, atan, pi, ceil
import numpy as np
from parts import (
    Shop,
    ZERO,
    X,
    Y,
    Z,
    TAU,
    SIDES,
    BRASS,
    BLACK,
    BRONZE,
    OAK,
    GUM,
    PINE,
    INK,
    material,
    wood,
    paint,
    alloy,
    shade,
    rot,
    xyz,
)

LIME = material("efdcae", 10, 0.876)
GRIT = material("917861", 10, 0.83)
STONE = material("b5a28c", 10, 0.72)
BRICK = material("a65636", 18, 0.783)
BOND = material("883927", 18, 0.716)
TERRA = material("bb4f2b", 10, 0.711)
SLATE = material("33424a", 10, 0.632)
MOSS = material("3d5952", 10, 0.747)
BATTEN = wood("68412a", 1, 0.741)
BEAM = wood("603620", 0, 0.687)
OXBLOOD = paint("82211c", 0.478, 0.571)
IVORY = paint("f9e9be", 0.394, 0.413)
GREEN = paint("18443c", 0.423, 0.618)
LEAD = alloy("464949", 0.53, 0.642)
ZINC = alloy("889399", 0.515, 0.706)
SASH = material("264244", 11, 0.188, 0.272)
SHADE = material("221812", 2, 0.78)
HONEY = material("b97631", 11, 0.224, 0.092)
RIM = paint("f1b449", 0.426)
STEEL_BLUE = paint("446572", 0.454)


def fronts(s, w, d):
    for j, axis in enumerate([Z, X, -Z, -X]):
        long = w if j % 2 == 0 else d
        short = d if j % 2 == 0 else w
        with s.at(axis * short * 0.5, rot(Y, j * pi * 0.5)):
            yield j, long


def masonry(s, gen, w, d, y, rows, h, length, mat):
    """Weathered projecting foundation blocks on staggered courses."""
    s.box(
        [0, y + rows * h / 2, 0], [w - 0.44, rows * h - 0.16, d - 0.44], shade(mat, 0.729), 0.041, 6
    )
    if not s.fine:
        s.box([0, y + rows * h / 2, 0], [w, rows * h, d], mat, 0, 6)
        return
    for j, width in fronts(s, w, d):
        for k in range(rows):
            n = max(2, round(width / length))
            u = width / n
            pts = np.arange(1, n) * u if (j + k) % 2 else (np.arange(n) + 0.5) * u
            points = [
                -width / 2,
                *(pts + gen.uniform(-0.166, 0.166, len(pts)) - width / 2),
                width / 2,
            ]
            for a, b in zip(points, points[1:]):
                s.box(
                    [(a + b) / 2, y + (k + 0.5) * h, gen.uniform(-0.449, -0.221)],
                    [b - a - 0.096, h - 0.09, 1.143],
                    shade(mat, gen.uniform(0.796, 1.074)),
                    0,
                )


def sash(s, w, h, frame=IVORY, n=3, m=3, warm=False, brow=True, stamp=0):
    """The board below the window defines the bottom, centred on the opening."""
    reveal = SHADE
    ledge = shade(STONE, 0.924)
    s.box([0, h * 0.5, 0.45], [w + 1.61, h + 1.36, 0.94], reveal, 0.055, 4.56)
    pane = HONEY if warm else SASH
    s.box([0, h * 0.5, 1.043], [w, h, 0.277], pane)
    for i in range(n + 1):
        x = (i / n - 0.5) * w
        v = 0.684 if i in (0, n) else (0.531 if i * 2 == n else 0.347)
        s.box([x, h * 0.5, 1.292], [v, h + 0.443, 0.623], frame, 0, 5.82)
        if i == n:
            continue
        for j in range(m):
            if not s.fine:
                break
            z = (j + 0.5) * h / m
            colour = shade(pane, 0.624 + 0.377 * ((31 * i + 13 * j + stamp * 17) % 23) / 16)
            if warm and j == m - 1:
                colour = shade(HONEY, 1.294)
            s.box([x + 0.5 * w / n, z, 1.214], [w / n - 0.382, h / m - 0.322, 0.108], colour)
    for j in range(m + 1):
        s.box([0, h * j / m, 1.297], [w + 0.421, 0.647 if not j or j == m else 0.38, 0.639], frame)
    s.box([0, -0.665, 1.068], [w + 3.127, 1.148, 2.62], ledge, 0.143, 5.11)
    if brow:
        s.box([0, h + 0.927, 0.747], [w + 2.926, 1.178, 1.942], ledge, 0.116, 6.31)
        s.box([0, h + 1.636, 0.866], [w + 3.561, 0.357, 2.158], shade(ledge, 1.082), 0.057)


def doors(s, w, h, colour, split=True, band=False, cross=True):
    """Tongue-and-groove leaves hanging on pintle straps."""
    s.box([0, 0.5 * h, 0.284], [w + 1.207, h + 0.322, 0.747], SHADE, 0, 6)
    for side in SIDES:
        s.box(
            [side * (w * 0.5 + 0.681), 0.5 * h, 0.812],
            [1.479, h + 1.127, 1.914],
            shade(BATTEN, 0.892),
            0.08,
            6,
        )
    s.box([0, h + 0.71, 0.898], [w + 4.31, 1.637, 2.236], BEAM, 0.057, 7)
    n = max(5, int(w / 1.82))
    for i in range(n):
        x = ((i + 0.5) / n - 0.5) * w
        tone = 0.85 + 0.196 * ((i * 7.27) % 5) / 5
        s.box(
            [x, 0.5 * h + 0.084, 0.879], [w / n - 0.086, h - 0.368, 0.591], shade(colour, tone), 0, 8
        )
    leaves = 2 if split else 1
    wid = w / leaves
    for i in range(leaves):
        sign = 1 - 2 * i
        with s.at(X * (i + 0.5 - leaves * 0.5) * wid):
            if cross:
                s.strut(
                    [-sign * (wid * 0.5 - 0.68), 1.753, 1.279],
                    [sign * (wid * 0.5 - 0.68), h - 1.753, 1.28],
                    [1.051, 0.486],
                    IVORY if band else shade(colour, 1.136),
                    0,
                    guide=X,
                )
            for y in [1.548, h - 1.548]:
                s.box([0, y, 1.357], [wid - 0.24, 1.17, 0.58], IVORY if band else colour, 0.041)
                s.box([-0.318 * sign * wid, y, 1.74], [0.491 * wid, 0.513, 0.241], BLACK, 0.039)
                if s.fine:
                    s.disk([-sign * wid * 0.513, y, 1.743], Y, 0.283, 0.948, BLACK, 8, 0.062)
                    for j in [0.16, 0.3, 0.45]:
                        s.dome([-j * sign * wid, y, 1.869], Z, 0.158, BRONZE, 6)
            x = sign * (wid * 0.5 - 1.316)
            s.box([x, h * 0.428, 1.28], [0.753, 1.786, 0.433], BLACK, 0.041)
            s.turn_ring([x, h * 0.42, 1.667], Z, 0.565, 0.145, BRASS, 12, 5)


def roofbed(s, gen, w, length, tile, slate=False):
    """Local slope follows +Z. Keep each weather edge proud of the next course."""
    core = shade(tile, 0.587)
    s.box([0, -0.191, length * 0.5], [w, 1.17, length], core, 0.112, 9.18)
    if not s.fine:
        h = length / 11
        for i in range(11):
            s.box(
                [0, 0.501, (i + 0.5) * h],
                [w, 0.64, h - 0.104],
                shade(tile, gen.uniform(0.837, 1.072)),
                0,
                8,
            )
        return
    cols = round(w / (4.48 if slate else 3.69))
    rows = round(length / (3.592 if slate else 2.446))
    dx, h = w / cols, length / rows
    for half in [False, True]:
        piece = Shop()
        u = dx * (0.5 if half else 1.0)
        # Camber across a clay plain tile and a shadow break at its nose.
        x = np.linspace(-u / 2 + 0.043, u / 2 - 0.043, 3)
        z = np.array([-0.16, h - 0.157, h - 0.023, h + 0.048])[:, None]
        y = np.array([0.485, 0.866, 0.843, 0.496])[:, None]
        y = y - (0.016 if slate else 0.109) * (x * 2 / dx) ** 2
        piece.grid(xyz(x, y, z), tile, flip=True)
        origin = []
        turn = []
        col = []
        for i in range(rows):
            for k in range(cols + i % 2):
                edge = i % 2 and k in (0, cols)
                if bool(edge) != half:
                    continue
                mid = -w / 2 + dx * (k + (0.5 if i % 2 == 0 else 0.0))
                if edge:
                    mid += 0.25 * dx * (1 if not k else -1)
                origin.append([mid, gen.uniform(-0.057, 0.061), i * h + gen.uniform(-0.107, 0.107)])
                turn.append(rot(Y, gen.uniform(-0.014, 0.014)))
                tone = gen.uniform(0.811, 1.109) * (0.812 if gen.random() < 0.048 else 1.0)
                col.append([tone, tone * gen.uniform(0.903, 1.09), tone * gen.uniform(0.899, 1.216)])
        s.repeat(piece, origin, turn, col)


def roof(s, gen, w, d, h, rise, tile, wall, trim=IVORY, over=4.0, slate=False):
    # Main ridge runs east-west. Extend each verge beyond the wall plate.
    slope = rise / (d / 2)
    theta = atan(slope)
    high = h + rise
    lip = h - slope * over
    length = (d / 2 + over) / cos(theta)
    width = w + 2 * over
    for side in SIDES:
        # Close the gable and mark both rakes, a collar and short verticals.
        with s.at([side * w / 2, h, 0], rot(Y, side * pi * 0.5)):
            p = np.array([[-d / 2, -0.32, 0], [d / 2, -0.32, 0], [0, rise, 0]], float)
            s.add(p, np.array([[0, 1, 2]], "i"), np.tile(Z, (3, 1)), wall, p[:, :2])
            s.box([0, -0.295, 0.415], [d + 1.76, 1.913, 1.18], BEAM, 0.11, 8)
            for t in [-0.31, -0.148, 0, 0.148, 0.31]:
                y = (1 - abs(t) * 2) * rise
                s.box([d * t, y * 0.5, 0.461], [0.872 if t else 1.34, y, 1.08], BATTEN, 0, 6.42)
            for r in SIDES:
                s.strut(
                    [0, 0.24, 0.35],
                    [r * d * 0.243, rise * 0.474, 0.35],
                    [0.914, 1.08],
                    BEAM,
                    0,
                    guide=X,
                )
                s.strut(
                    [0, rise - 0.878, 0.57],
                    [r * (d / 2 + over), lip - h - 0.723, 0.57],
                    [1.292, 1.38],
                    BEAM,
                    0.117,
                    guide=Y,
                )
                s.strut(
                    [0, rise - 0.286, over - 0.379],
                    [r * (d / 2 + over), lip - h - 0.257, over - 0.379],
                    [1.944, 1.201],
                    trim,
                    0.119,
                    guide=Y,
                    step=7,
                )
        with s.at([0, high, 0], rot(Y, pi if side < 0 else 0) @ rot(X, theta)):
            roofbed(s, gen, width, length, tile, slate)
            s.box([0, -0.691, length - 0.313], [width + 0.971, 2.016, 1.19], trim, 0.144, 6.65)
            if s.fine:
                for x in np.linspace(-w * 0.48, w * 0.48, round(w * 0.147)):
                    s.box([x, -1.317, length - 2.819], [0.874, 1.456, 4.738], BATTEN, 0.057)
        gutter = [0, lip - 1.28, side * (d * 0.5 + over + 1.247)]
        s.disk(gutter, X, 0.793, width + 1.719, LEAD, 10, 0.071)
        if s.fine:
            for x in np.linspace(-w * 0.49, w * 0.49, round(w * 0.083)):
                s.disk(gutter + x * X, X, 0.904, 0.479, ZINC, 9)
    if s.fine:
        n = ceil(width / (4.655 if slate else 3.442))
        for i in range(n):
            m = (i + 0.5) * width / n - width / 2
            s.disk(
                [m, high + 0.343, 0],
                X,
                1.243,
                width / n - 0.046,
                shade(tile, gen.uniform(0.99, 1.251)),
                10,
            )
    else:
        s.disk([0, high + 0.343, 0], X, 1.253, width, tile, 8)


def downpipe(s, x, y, drop=4.0, base=0.0):
    p = np.array([x, y, 0.0])
    s.pipe(
        [
            p + Z * (drop + 0.884),
            p + Z * (drop + 0.674) - Y * 1.779,
            p + Z * 1.382 - Y * 3.674,
            [x, y - 7.441, 1.194],
            [x, base + 2.367, 1.194],
            [x, base, 1.726],
            [x, base - 0.359, 3.876],
        ],
        0.627,
        LEAD,
        9,
    )
    for yy in np.arange(base + 3, y - 6, 11):
        s.disk([x, yy, 1.194], Y, 0.832, 0.582, ZINC, 9)
        s.box([x, yy, 0.586], [2.67, 0.693, 0.72], LEAD)


def flue(s, w, h, y, col=BRICK):
    s.box([0, y + h / 2, 0], [w, h, w], col, 0.269, 3.43)
    for t in [h * 0.43, h - 3.776, h - 0.68]:
        s.box([0, y + t, 0], [w + 0.943, 1.36, w + 0.943], shade(col, 0.862), 0.176)
    s.box([0, y + h + 0.316, 0], [w + 0.121, 1.214, w + 0.121], GRIT, 0.173)
    s.disk([0, y + h + 2.56, 0], Y, w * 0.341, 4.223, TERRA, 12, 0.158, w * 0.21)
    s.disk([0, y + h + 4.085, 0], Y, w * 0.416, 1.173, shade(TERRA, 0.723), 12, 0.161, w * 0.21)
    s.disk([0, y + h + 3.389, 0], Y, w * 0.239, 0.21, INK, 12)


def cask(s, r=5.31):
    h = r * 2.534
    mat = wood("985225", 1, 0.629)
    s.turn(
        ZERO,
        Y,
        [
            (0.02, r * 0.848),
            (0.22 * h, r * 0.951),
            (0.49 * h, r),
            (0.77 * h, r * 0.958),
            (h, r * 0.849),
        ],
        mat,
        16,
    )
    for t in [0.068, 0.264, 0.724, 0.937]:
        a = (1.029 - 0.569 * (0.5 - t) ** 2) * r
        s.disk(Y * h * t, Y, a, h * 0.056, BLACK, 18, 0.071, a - 0.572)
    s.disk(Y * (h - 0.121), Y, r * 0.798, 0.167, OAK, 18, 0.076)
    s.disk(Y * h, Y, r * 0.86, 0.459, GUM, 18, 0.056, 0.767 * r)
    if s.fine:
        s.disk(Y * h + X * r * 0.49, Y, r * 0.123, 0.316, PINE, 9)
        for i in range(14):
            u = X * cos(TAU * i / 14) + Z * sin(TAU * i / 14)
            cols = [
                (0.023, r * 0.831),
                (0.22 * h, r * 0.931),
                (0.49 * h, r * 0.985),
                (0.77 * h, r * 0.941),
                (h, r * 0.831),
            ]
            path = [Y * y + u * x for y, x in cols]
            for a, b in zip(path, path[1:]):
                s.rod(a, b, 0.104, GUM, 3)


def harvest(s, gen, x, y, z, yaw=0, show=True):
    with s.at([x, y, z], rot(Y, yaw)):
        s.box([0, 0.526, 0], [13.25, 1.051, 9.327], OAK, 0.104)
        for side in SIDES:
            for j in SIDES:
                s.box([6.221 * side, 3.105, 4.38 * j], [0.834, 6.29, 0.971], PINE, 0.036)
            for t in [1.713, 3.614, 5.374]:
                s.box(
                    [0, t, 4.853 * side],
                    [13.415, 1.587, 0.52],
                    shade(PINE, gen.uniform(0.834, 1.182)),
                    0.048,
                )
                s.box(
                    [6.794 * side, t, 0],
                    [0.62, 1.587, 9.261],
                    shade(PINE, gen.uniform(0.758, 0.945)),
                    0.043,
                )
        if show:
            s.box([0, 3.837, 0], [11.89, 2.25, 8.474], paint("9a2716"), 0.916)
            for i in range(5):
                for j in range(3):
                    mat = paint(
                        gen.choice(["be2e1b", "cc3724", "b72816", "ef6035", "bfd04e"]), 0.341
                    )
                    p = [(i - 2) * 2.496, 5.631 + gen.uniform(-0.46, 0.641), (j - 1) * 2.736]
                    s.blob(p, [1.351, 1.38, 1.284], mat, 7 if s.fine else 5, nv=4 if s.fine else 3)
                    if s.fine:
                        s.rod(np.array(p) + 1.1 * Y, p + Y * 1.74 + X * 0.21, 0.107, GUM, 4)
