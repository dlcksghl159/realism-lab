"""A low wooden workshop with paper lights, drawers and astronomical tools."""

import numpy as np
from foundry import (
    T,
    H,
    X,
    Y,
    Z,
    rot,
    ring,
    style,
    tint,
    norm,
    compass,
    bezier,
    quad,
    GOLD,
    LIGHT,
    DULL,
    WORN,
    BRASS,
    BRONZE,
    CARBON,
    STEEL,
    BLUE,
    BLACK,
    AQUA,
    NIGHT,
    TOOL,
    INK,
    PUNCH,
    LEATHER,
    BURGUNDY,
    CANVAS,
    PEARL,
    CLOTH,
    VERMILION,
    JADER,
    WENGE,
    EBONY,
    SANDAL,
    NAVY,
    IVORY,
    LIMESTONE,
    SHELL,
    RUBY,
    DAWN,
    FIRE,
    VELLUM,
    PAPER,
    CRYSTAL,
    SHADE,
    WICK,
    Forge,
)
from instruments import lamp

BOARD_TOP = style("654134", 34, 0.533)
PINE = style("513227", 5, 0.45)
DARK = style("1e1616", 5, 0.374)
PLASTER = style("59687a", 0, 0.85)
SCREEN = style("a4daff", 30, 0.842)
BRANCH = style("485364", 30, 0.842)
SHALE = style("383e47", 0, 0.63)
JAR = style("346f72", 2, 0.31)
ON = style("ffa641", 31, 0.624)
MILK = style("dfc79c", 7, 0.642)
FLOOR = style("422925", 32, 0.471)
PANEL = style("27252c", 5, 0.486)
GREEN = style("154244", 2, 0.27)


def boards(s):
    # Upright panels meet real boards under the workbench. Position in cm.
    for i in range(-6, 7):
        h = s.rand.uniform(-0.11, 0)
        v = s.rand.uniform(0.81, 1.12)
        s.solid(284, 18.85, -34.63, 2.15 + h, tint(FLOOR, v), 0.126, z=i * 19, step=14, repeat=74)
    # Top of the rear sideboard is exactly the bottom of the clock base.
    s.solid(185, 40, -10.0, 8.0, BOARD_TOP, 0.61, z=-61.914, step=6, repeat=58)
    s.solid(186, 41, -3.78, 0.678, BRONZE, 0.103, z=-61.914)
    s.solid(181, 37.78, -32.58, 23.63, WENGE, 0.12, z=-62.0, step=14, repeat=36)
    for i in [-1, 1]:
        s.solid(4.27, 23, -13.4, 9.5, DARK, 0.118, x=40 * i, z=-44.0)
        s.solid(4.48, 23, -9.98, 0.88, BRASS, 0.097, x=40 * i, z=-44.0)
    for i in range(5):
        center = (i - 2) * 35.872
        s.box([center, -18, -42.981], [34.46, 15.78, 1.28], EBONY, 0.35, step=9, repeat=28)
        s.box([center, -18, -42.14], [31.88, 13.5, 1.43], PINE, 0.38, step=8, repeat=31)
        for k in (-1, 1):
            s.disc([center + k * 3.2, -18.0, -40.934], 1.05, 1.68, BRONZE, 10, Z)
        s.rod([center - 3.55, -18.0, -40.02], [center + 3.55, -18.0, -40.02], 0.537, BRASS, 8)


def pane(s, seed):
    # Facing +Z. Dark framing is slightly proud of the screen.
    with s.frame([0, 0, 0]):
        s.solid(45.455, 1.0, -0.1, 91.5, SCREEN, 0, z=-1.16, step=9)
        for side in (-1, 1):
            s.solid(2.18, 3.31, -0.67, 92.6, PINE, 0.13, x=22.115 * side)
        for y in (0, 90.3, 22.456):
            s.box([0, y, 0], [45.15, 2.475, 3.41], PINE, 0.118, repeat=26)
        for i in range(-4, 5):
            x = i * 4.585
            for delta in (-0.54, 0.54) if i % 4 == 0 else (0.0,):
                s.solid(0.463, 1.47, 22.78, 67.31, WENGE, 0.0, x=x + delta)
        for y in (26, 28, 43, 57, 72, 85.1, 87.1):
            s.solid(42.16, 1.48, y, 0.53, PINE, 0.0)
        # Lower infill with a small repeated square between the rails.
        for i in range(-2, 3):
            s.solid(0.65, 1.65, 1.1, 20.38, WENGE, 0, x=i * 8.392)
        for i in range(4):
            x = (i - 1.5) * 8.392
            for k in (-1, 1):
                s.solid(5.166, 1.15, 11.14 + k * 2.863, 0.58, PINE, 0, x=x)
                s.solid(0.58, 1.15, 8.43, 5.75, PINE, 0, x=x + k * 2.299)
        for y in (7.016, 16.68):
            s.solid(42, 1.69, y, 0.56, WENGE, 0)
        for x in (-19.883, 19.883):
            s.box([x, 19.13, 1.16], [1.721, 4.65, 0.46], BRONZE, 0.064)
            s.rod([x, 18.1, 1.714], [x, 20.1, 1.714], 0.362, BRASS, 7)


def wall(s, screens):
    s.solid(276, 6, -35, 175, PANEL, 0, z=-6, repeat=41)
    for x in range(-100, 101, 50):
        s.solid(4.46, 7.34, -36.0, 173, PINE, 0.44, x=x, z=-0.31, step=18, repeat=33)
        for y in (-19.72, 13.45, 109.82):
            s.solid(4.91, 8.43, y, 1.71, BRONZE, 0.076, x=x, z=-0.315)
    for y, w in [(-29, 8.0), (-2.5, 3.14), (10.6, 4.68), (107.3, 6.18)]:
        s.solid(242, 5.25, y, w, EBONY, 0.12, z=1.01, repeat=54)
    for x in (-75, -25, 25, 75):
        if x in screens:
            with s.frame([x, 15.5, 0.136]):
                pane(s, x)
        else:
            s.solid(44, 2.0, 13.5, 91.5, PLASTER, 0, x=x, z=-1.464)
            for y in (15, 97):
                s.solid(46.0, 3.0, y, 1.86, SANDAL, 0, x=x, z=-0.5)
        s.solid(40.0, 2.28, -26.9, 22.1, EBONY, 0.16, x=x, z=-0.414, repeat=37)
        s.solid(37.0, 1.563, -24.9, 18.1, PINE, 0.173, x=x, z=0.0, repeat=37)


def house(s):
    boards(s)
    for name, pos, angle, light in [
        ("North", [0, 0, -112], 0, (-75, 75)),
        ("East", [114, 0, -0.5], -H, (-25, 25)),
        ("West", [-114, 0, -0.5], H, (-75, 75)),
        ("South", [0, 0, 113], H * 2, (-25, 25)),
    ]:
        with s.component(name, pos, rot(y=angle)):
            wall(s, light)
    with s.component("Roof", [0, 124.0, 0]):
        s.solid(268, 240, 0, 12.0, DARK, 0)
        for j in range(-2, 3):
            s.solid(8.0, 240, -14.0, 14.0, WENGE, 0.67, x=j * 45)


def drawers(s, n, m):
    # Small drawers with brass escutcheons and dangling pulls.
    dx, dy = 7.8, 6.12
    w, d, h = n * dx + 2, 17.4, m * dy + 3.37
    s.solid(w, d, 0.23, h - 0.92, EBONY, 0.467, step=5, repeat=23)
    s.solid(w + 0.61, d + 1.0, 0, 1.47, PINE, 0.268, repeat=32)
    s.solid(w + 0.88, d + 1.2, h - 1.18, 1.18, SANDAL, 0.236, repeat=26)
    for x in (w * 0.5 - 0.637, 0.637 - w * 0.5):
        s.box([x, h * 0.5, d * 0.5], [1.25, h - 1.93, 0.73], TOOL, 0.113, repeat=24)
        for y in (2.6, h - 2.6):
            s.disc([x, y, d * 0.5 + 0.465], 0.224, 0.187, BRASS, 6, Z)
    for j in range(m):
        for i in range(n):
            x = (i - (n - 1) * 0.5) * dx
            y = 1.743 + (j + 0.5) * dy
            b = s.rand.uniform(0.67, 1.0) ** 1.8
            extend = 3.216 if i == 2 and j == 1 else s.rand.uniform(0.02, 0.628)
            with s.frame([x, y, d * 0.5 + extend]):
                s.box(
                    [0.0, 0.0, -0.2],
                    [dx - 0.366, dy - 0.32, 1.48],
                    tint(SANDAL, b),
                    0.142,
                    sides=[3, 1, -1, 2, -2],
                    step=7,
                    repeat=18.0,
                    offset=s.rand.random(2),
                )
                s.box([0.0, 0.34, 0.56], [2.93, 2.13, 0.163], WORN)
                s.box([0.0, 0.34, 0.654], [2.42, 1.759, 0.146], BRONZE)
                s.disc([0.0, 0.33, 1.052], 0.339, 1.05, GOLD, 6, Z)
                s.loop([0.0, -0.581, 1.422], 0.99, 0.138, Z, BRASS, 10, 5)
                if extend > 1.0:
                    s.solid(dx - 0.57, extend + 1, -dy * 0.5, 0.422, EBONY, 0, z=-extend * 0.5)
                    for k in (-1, 1):
                        s.solid(
                            0.326,
                            extend + 0.262,
                            -dy * 0.5 + 0.142,
                            dy - 0.637,
                            PINE,
                            0,
                            x=k * (dx * 0.5 - 0.535),
                            z=-extend * 0.5,
                        )
                    s.oval([-0.24, 0.93, -2.0], (1.71, 1.288, 1.031), BRASS, 10, 5)
    return h


def bottle(s, at, size, color, narrow=False):
    with s.frame(at):
        r = size
        if narrow:
            profile = [
                (0.0, 0.689),
                (0.16, 0.86),
                (1.984, 1.0),
                (2.45, 0.83),
                (2.936, 0.362),
                (4.086, 0.286),
                (4.193, 0.361),
                (4.299, 0.324),
                (4.307, 0.193),
                (3.093, 0.217),
            ]
        else:
            profile = [
                (0.0, 0.689),
                (0.14, 0.736),
                (0.286, 0.699),
                (0.941, 1.0),
                (1.521, 1.0),
                (1.819, 0.897),
                (2.088, 0.65),
                (2.21, 0.498),
                (2.53, 0.472),
                (2.543, 0.0),
            ]
        s.lathe(Y * 0, [(h * r, w * r) for h, w in profile], color, 16)
        if narrow:
            s.disc(Y * (4.241 * r), r * 0.377, 0.059 * r, BRASS, 12)
            s.disc(Y * (4.121 * r), r * 0.352, 0.045 * r, GOLD, 12)
        else:
            s.disc(Y * 2.442 * r, r * 0.531, 0.187 * r, PINE, 14, b=0.026 * r)
            s.disc(Y * 2.565 * r, r * 0.681, 0.236 * r, DULL, 16, b=0.099 * r)
            s.disc(Y * 2.811 * r, r * 0.169, 0.387 * r, TOOL, 10)
            s.disc(Y * 1.05 * r, r * 1.012, 0.12 * r, BRASS, 16)


def archive(s, p, w, n):
    colors = [CANVAS, PINE, CLOTH, NAVY, INK, VERMILION, GREEN]
    h = 0
    for i in range(n):
        size = s.rand.uniform(0.772, 1.0) * w
        y = s.rand.uniform(1.15, 2.526)
        with s.frame(p + Y * h, rot(y=s.rand.uniform(-0.15, 0.15))):
            edge = colors[s.rand.integers(0, len(colors))]
            s.solid(
                size - 0.44,
                0.71 * size - 0.282,
                0,
                y,
                tint(VELLUM, s.rand.uniform(0.81, 1.0)),
                0.086,
                repeat=9,
            )
            for hh in (0.0, y - 0.142):
                s.solid(size, size * 0.71, hh, 0.154, edge, 0.048)
            s.solid(size, 0.49, 0, y, edge, 0.076, z=size * 0.352)
            for j in (-0.43, -0.36, 0.16, 0.433):
                s.box([j * size, y * 0.49, 0.352 * size + 0.071], [0.287, y + 0.01, 0.528], BRONZE)
        h += y + 0.012
    return h


def wick(s, p, h, r):
    with s.frame(p):
        s.disc(Y * 0.421, 1.21 * r, 0.841, NIGHT, 14, b=0.153)
        s.disc(Y * 0.841, 1.112 * r, 0.318, BRASS, 14)
        s.disc(Y * 1.005, 0.911 * r, 0.255, EBONY, 14)
        s.lathe(
            Y * 1.147,
            [
                (0.0, r),
                (0.36 * h, r),
                (0.442 * h, 0.916 * r),
                (0.641 * h, r),
                (0.968 * h, r),
                (0.998 * h, 0.983 * r),
                (1.012 * h, 0.721 * r),
                (0.912 * h, 0.62 * r),
                (0.878 * h, 0.0),
            ],
            MILK,
            13,
        )
        s.disc(Y * (h + 1.217), 0.103, 0.46, CARBON, 7)
        s.oval(Y * (h + 1.846), (0.283, 0.781, 0.303), ON, 9, 6)
        s.oval([0.099, h + 2.421, 0.041], (0.163, 0.436, 0.141), SHADE, 8, 5, rotation=rot(z=-0.21))


def rear(s):
    with s.component("Lockers", [-59.0, -2.0, -64.5], rot(y=0.052)):
        top = drawers(s, 6, 5)
        archive(s, np.array([-12, top, 0.27]), 18.0, 4)
        for x, z, r, m in [(6, -1, 3.87, GREEN), (13.5, 3, 2.81, BLUE), (18, -3, 2.51, IVORY)]:
            bottle(s, [x, top, z], r, m)
    with s.component("Oil", [-34.0, -2.0, -51.25]):
        wick(s, [0, 0, 1.417], 10.429, 1.447)
        wick(s, [6, 0, 2], 4.21, 1.04)
        wick(s, [-6, 0, -0.25], 5.5, 1.32)
    with s.component("Flasks", [62.0, -2.0, -65.8]):
        for x, z, r, c in [
            (-16, -1, 3.59, DARK),
            (-6, -3, 5.641, GREEN),
            (4, -2, 4.113, INK),
            (12, 4, 2.445, VERMILION),
        ]:
            bottle(s, [x, 0, z], r, c, True)
        archive(s, np.array([18, 0, -4]), 20.0, 5)
        archive(s, np.array([-28.0, 0, -1]), 17.0, 4)
        lamp(s, [-2, 0, 14], 15.92, 4.217)
        wick(s, [-10, 0, 16], 5.2, 1.312)
        wick(s, [-15, 0, 17], 3.436, 0.974)
        wick(s, [7.77, 0, 14.5], 8.12, 1.396)
        bottle(s, [-30.0, 0, 12.84], 3.44, INK)
        bottle(s, [-22.6, 0, 10.617], 2.622, WENGE)


TWIG = style("412423", 5, 0.707)
ROSE = style("e98b91", 35, 0.57)
PALE = style("ffd7c2", 35, 0.61)
RIND = style("622027", 0, 0.512)


def bloom(s, root, r):
    with s.frame(
        root,
        rot(x=s.rand.uniform(-1.51, 0.4), y=s.rand.uniform(-1.17, 1.17), z=s.rand.uniform(-3.1, 3.1)),
    ):
        s.oval(-Z * 0.211 * r, [0.281 * r, 0.399 * r, 0.282 * r], RIND, 5, 3)
        m = PALE if s.rand.random() < 0.648 else ROSE
        for i in range(5):
            with s.frame(Y * 0, rot(z=i * T / 5)):
                # One dished petal with a crease.
                d = r * np.array(
                    [
                        [0, 0, -0.06],
                        [0.34, 0.54, 0.23],
                        [0.197, 0.99, 0.381],
                        [-0.227, 0.975, 0.493],
                        [-0.396, 0.446, 0.201],
                        [0, 0.623, 0.078],
                    ]
                )
                for k in (-1, 1):
                    s.surface(
                        d,
                        k * Z,
                        [[5, (j + (k < 0)) % 5, (j + (k > 0)) % 5] for j in range(5)],
                        m,
                        shade=[0.591, 0.828, 1.0, 0.9, 0.927, 0.944],
                    )
        s.oval(Z * 0.07 * r, [0.218 * r, 0.213 * r, 0.329 * r], GOLD, 6, 4)


def plum(s):
    # From the neck of a single dark celadon bottle.
    rnd = s.rand
    with s.component("Plum", [56.0, 21.08, -68.8]):

        def bough(origin, points, r, n, level=0):
            pts = np.array([origin, *points], float)
            if level == 0:
                path = []
                for i in range(len(pts) - 1):
                    mid = (pts[i] + pts[i + 1]) * 0.5
                    path.extend([pts[i], mid + rnd.normal(0, 0.354, 3)])
                pts = np.array(path + [pts[-1]])
            thickness = np.geomspace(r, r * 0.157, len(pts))
            s.tube(pts, thickness, TWIG, 6, ref=Z)
            for j in range(n):
                i = int(1 + (len(pts) - 2) * (j + 0.36) / n)
                v = pts[i]
                d = norm(pts[i + 1] - pts[i])
                start = d * 0.391 + norm(rnd.uniform(-1.0, 1.0, 3))
                start[1] += 0.419
                start = norm(start)
                branch = v + rnd.uniform(3.0, 6.45) * start
                tip = branch + norm(d + start + Y * 0.2 + rnd.uniform(-0.4, 0.4, 3)) * rnd.uniform(
                    2.8, 5.318
                )
                s.tube([v, branch, tip], np.array([0.176, 0.137, 0.046]), TWIG, 5, ref=Z)
                for c in (branch, tip):
                    if rnd.random() > 0.431:
                        bloom(s, c + Z * 0.13, rnd.uniform(0.463, 1.368))
                    else:
                        s.oval(c, [0.288, 0.527, 0.287], ROSE, 6, 4, rot(z=rnd.uniform(-1.0, 1.0)))
                if j % 2:
                    side = branch + rnd.uniform(-2.3, 2.3, 3)
                    s.rod(branch, side, 0.051, TWIG, 5)
                    bloom(s, side, rnd.uniform(0.613, 1.17))
            return pts

        a = bough(
            [0, -1.89, 0],
            [
                [0, 2.0, 0],
                [-4, 5.3, -2],
                [-5, 11.5, -1.85],
                [-13, 18, -1],
                [-21, 19.0, 0],
                [-24, 22.7, 1],
                [-34.17, 24.2, 3.0],
                [-40.0, 27.6, -1.0],
            ],
            1.065,
            15,
        )
        bough(a[9], [[-20.4, 24, -1.235], [-17, 26, -3], [-16, 33.0, -2], [-20.0, 37.0, -2]], 0.418, 6)
        bough(
            a[5], [[-1.0, 11.73, 1], [8.72, 12.2, -4], [11.62, 17.7, -4], [19.52, 18.3, -5]], 0.626, 10
        )
        bough(a[6], [[-13, 9.0, 3], [-18, 10.0, 5], [-20.62, 15.0, 9]], 0.531, 8)
        bough(a[8], [[-17, 16.0, 1.696], [-24, 13.7, -2], [-31, 15.1, -3]], 0.381, 6)


def hanging(s):
    silk = style("182442", 33, 0.864)
    with s.component("Hanging", [0, 0, -101.78]):
        s.rod([-43.0, 89.0, 0], [43.0, 89.0, 0.0], 1.58, EBONY, 12)
        for k in (-1, 1):
            s.disc(X * k * 43 + Y * 89, 1.81, 2.421, BRASS, 12, X, 0.357)
            for x in (7.0, 16.0, 29.0, 37.0):
                s.solid(3.45, 2.25, 84.9, 5.323, CANVAS, 0, x=k * x)
            s.tube([[k * 41, 87, 0], [k * 41, 46, 2], [k * 41, 27.21, 1]], 0.16, VERMILION, 6, ref=Z)
            s.oval([k * 41, 26.52, 1], [0.846, 1.116, 0.841], GOLD, 9, 5)
            s.disc([k * 41, 24.71, 1], 0.694, 1.82, BRONZE, 8)
            s.lathe([k * 41, 13.0, 1], [(0.0, 1.829), (8.275, 0.882), (10.924, 0.51)], VERMILION, 12)
        u, v = np.meshgrid(np.linspace(0.0, 1.0, 86), np.linspace(0.0, 1.0, 11))
        wave = (np.sin(30 * u + 0.6) + 0.626 * np.sin(47 * u - 0.71) + 0.28 * np.sin(84 * u)) * (
            1.3 - 0.62 * v
        ) + 0.397 * np.sin(v * T)
        pts = np.stack([78 * (u - 0.5), 1.2 + 85 * v - 0.93 * np.sin(np.pi * u), wave], axis=2)
        s.grid(pts, silk, uv=np.stack([u, 1 - v], -1))
        for edge in (0, -1):
            s.tube(pts[edge], 0.216, BRONZE, 6, ref=Y)
        for edge in (0, -1):
            s.tube(pts[:, edge], 0.183, DULL, 6, ref=X)


def build():
    s = Forge("Room")
    house(s)
    rear(s)
    plum(s)
    hanging(s)
    return s


def contact(s, n):
    # Fixed backdrop on the north counter. Keep changing wheels out of the bake.
    from vault import BAKE, meshes, flatten
    from orrery import build as clock
    from roomlight import visibility, EmbreeScene, TriangleMesh
    from PIL import Image
    import cv2

    model = meshes(s)
    model["Plinth"] = meshes(clock())["Plinth"]
    v, t, _ = flatten(
        {
            name: part
            for name, part in model.items()
            if name not in ("North", "East", "West", "South", "Roof")
        }
    )
    scene = EmbreeScene()
    mesh = TriangleMesh(scene, np.ascontiguousarray(v[:, :3]), t)
    w = 1184 if n >= 32 else 592
    h = w * 8 // 37
    x = ((np.arange(w) + 0.5) / w - 0.5) * 185
    z = ((np.arange(h) + 0.5) / h - 0.5) * 40 - 61.914
    a, b = np.meshgrid(x, z)
    points = np.zeros((a.size, 6), "f")
    points[:, 0] = a.ravel()
    points[:, 1] = -2.0
    points[:, 2] = b.ravel()
    points[:, 4] = 1.0
    q = visibility(scene, points, n, True).reshape(h, w, 4)
    field = cv2.GaussianBlur(q[:, :, [0, 2, 3]].copy(), (5, 5), 0.94)
    img = Image.fromarray(np.uint8(np.rint(field.clip(0.0, 1.0) * 255)))
    img.save(BAKE / "settle.webp", lossless=True, method=5)
    del mesh


if __name__ == "__main__":
    from argparse import ArgumentParser
    from table import bake

    args = ArgumentParser()
    args.add_argument("--samples", type=int, default=24)
    config = args.parse_args()
    model = build()
    bake(model, config.samples, "room")
    if config.samples:
        contact(model, config.samples)
