"""A boathouse, a working launch and channel markers. One unit is a metre."""

import numpy as np
from math import pi
from kit import AXIS, Z, Y, H, Studio, rot, style, tint
from glb import export
import hardware as m

# Local +Z leads out of the doors toward the game.
PAINT = style("e44129", 0, 0.57)
TRIM = style("fff4dc", 0, 0.54)
POST = style("625141", 0, 0.79)
PINE = style("b1a28c", 0, 0.73)
ZINC = style("658591", 1, 0.53)
ROOF = style("819fa8", 1, 0.49)
DUSK = style("162535", 0, 0.77)
FLAME = style("ff7124", 0, 0.34)


def sash(s, at, w, h, orientation=AXIS, n=3):
    with s.frame(at, orientation):
        s.box((0, 0, 0), (w + 0.245, h + 0.23, 0.19), TRIM)
        s.box((0, 0, 0.103), (w + 0.06, h + 0.061, 0.101), DUSK)
        s.box((0, 0, 0.156), (w, h, 0.036), m.GLASS)
        for i in range(1, n):
            s.box((w * (i / n - 0.5), 0, 0.185), (0.065, h, 0.05), TRIM)
        s.box((0, h * 0.105, 0.186), (w, 0.069, 0.06), TRIM)
        s.box((0, -h * 0.5 - 0.12, 0.112), (w + 0.34, 0.09, 0.31), TRIM)


def siding(s, width, height, length):
    # Upright battens and a closed gable. Keep the sliding doors open.
    eave = height
    for sign in (-1, 1):
        x = sign * (width * 0.5 - 0.19)
        s.box((x, eave * 0.5, 0), (0.34, eave, length), PAINT, step=2.0)
        for j, z in enumerate(
            np.linspace(-length * 0.5 + 0.14, length * 0.5 - 0.14, 25)
        ):
            s.box(
                (sign * (width * 0.5 + 0.012), 0.5 * eave, z),
                (0.073, eave, 0.092),
                tint(PAINT, 0.77 + 0.115 * (j % 3)),
            )
        for z in (-3.92, -0.34, 3.24):
            sash(
                s, (sign * (width * 0.5 + 0.083), 2.65, z), 2.55, 1.76, rot(y=H * sign)
            )
        s.box((x, 0, 0), (0.55, 0.38, length + 0.17), TRIM)
        s.box((x, height - 0.15, 0), (0.62, 0.31, length + 0.29), TRIM)
        for side in (-1, 1):
            s.box((x, 0.5 * height, side * 0.5 * length), (0.45, height, 0.32), TRIM)
    s.box(
        (0, height * 0.5, -length * 0.5),
        (0.97 * width, height, 0.24),
        tint(PAINT, 0.79),
        step=1.3,
    )
    s.box((0, 0.22, -length * 0.5 + 0.23), (6.5, 4.9, 0.18), DUSK)
    for side in (-1, 1):
        # Face +Z with a separate skin on the far end.
        with s.frame(
            (0, height - 0.02, side * length * 0.5), rot(y=pi if side < 0 else 0)
        ):
            s.surface(
                [[-width * 0.5, 0, 0], [width * 0.5, 0, 0], [0, 3.21, 0]],
                Z,
                [[0, 1, 2]],
                PAINT,
            )
            for x in np.arange(-6.0, 6.1, 0.48):
                high = 3.12 * (1.0 - abs(x) * 2.0 / width)
                s.box((x, 0.5 * high, 0.02), (0.081, high, 0.067), tint(PAINT, 0.86))
            s.box((0, 0, 0.12), (width, 0.27, 0.27), TRIM)
    with s.frame((0, 0, 0.5 * length)):
        for sign in (-1, 1):
            x = 4.41 * sign
            s.box(
                (x, height * 0.5, 0), (3.59, height, 0.19), tint(PAINT, 0.88), step=1.3
            )
            # Braced sliding door parked against the outer wall.
            x = 4.166 * sign
            s.box((x, 2.24, 0.21), (2.87, 4.44, 0.18), PAINT, step=1.2)
            for j in range(10):
                s.box(
                    (x + (j - 4.5) * 0.28, 2.19, 0.315),
                    (0.056, 4.35, 0.055),
                    tint(PAINT, 0.81),
                )
            for side in (-1, 1):
                s.box((x + 1.344 * side, 2.23, 0.358), (0.17, 4.51, 0.091), TRIM)
                s.box((x, 2.23 + 2.13 * side, 0.365), (2.85, 0.19, 0.092), TRIM)
            for side in (-1, 1):
                m.jib(
                    s,
                    (x - 1.28 * side, 0.21, 0.391),
                    (x + 1.28 * side, 2.47, 0.391),
                    0.142,
                    0.107,
                    TRIM,
                )
            sash(s, (x, 3.48, 0.332), 2.36, 1.21)
            s.box((2.638 * sign, 2.41, 0.344), (0.177, 4.8, 0.4), TRIM)
        s.box((0, 4.98, 0.023), (width, 0.94, 0.28), PAINT)
        s.box((0, 4.612, 0.377), (11.68, 0.19, 0.36), DUSK)
        s.box((0, 5.14, 0.328), (9.38, 1.165, 0.21), m.NAVY)
        for i in (-1, 1):
            s.box((0, 5.14 + i * 0.602, 0.382), (9.48, 0.065, 0.16), TRIM)
        m.label(s, "LAKE RESCUE", (0, 5.14, 0.44), 7.76, 0.834, m.CHALK, size=88)
        m.safety_ring(s, (0, 6.746, 0.21), r=0.699)
        for i in (-1, 1):
            s.rod((i * 3.5, 5.88, 0), (i * 3.5, 5.88, 0.59), 0.063, ZINC, 8)
            s.box((i * 3.5, 5.83, 0.648), (0.388, 0.19, 0.41), ZINC)
            s.box((i * 3.5, 5.73, 0.642), (0.301, 0.089, 0.34), m.STEADY)


def metal_roof(s, width, eave, length):
    peak = eave + 3.19
    for i in [-1, 1]:
        start = np.array([0.0, peak, 0.0])
        end = np.array([i * (width / 2 + 0.606), eave - 0.309, 0.0])
        mid = (start + end) * 0.5
        r = rot(z=np.arctan2(end[1] - start[1], abs(end[0])) * i)
        extent = np.linalg.norm(end - start)
        with s.frame(mid, r):
            s.box((0, 0.07, 0), (extent, 0.185, length + 1.46), ROOF, step=1.4)
            for z in np.linspace(-length * 0.5 - 0.683, length * 0.5 + 0.683, 29):
                s.box((0, 0.191, z), (extent, 0.089, 0.076), ZINC)
            for j in (-1, 1):
                s.box(
                    (0, 0, j * (length * 0.5 + 0.749)),
                    (extent + 0.127, 0.324, 0.197),
                    TRIM,
                )
        s.rod(
            end - [0, 0, length * 0.5 + 0.48],
            end + [0, 0, length * 0.5 + 0.48],
            0.116,
            ZINC,
            8,
        )
        s.rod((i * 6.38, 0.11, 5.93), (i * 6.38, 5.28, 5.93), 0.116, ZINC, 8)
    s.box((0, peak + 0.134, 0), (0.5, 0.242, length + 1.83), ZINC)
    s.box((0.82, peak - 0.082, -3.82), (0.87, 2.92, 0.75), m.RIM)
    s.box((0.82, peak + 1.39, -3.82), (1.06, 0.21, 0.91), DUSK)
    s.rod((0.82, peak + 1.38, -3.82), (0.82, peak + 2.22, -3.82), 0.227, m.STEEL, 9)


def pier(s):
    for i in (-1, 1):
        end = 26.4 if i < 0 else 21.9
        for x in [2.899, 6.07]:
            for z in np.linspace(1.67, end, 7):
                top = 0.836 if z > 14.2 else 0.08
                s.rod((i * x, -3.83, z), (i * x, top, z), 0.239, POST, 8)
                s.rod((i * x, top - 0.187, z), (i * x, top + 0.041, z), 0.263, ZINC, 8)
        s.box(
            (4.49 * i, 0.057, (end + 1.5) * 0.5),
            (4.227, 0.434, end - 1.5),
            PINE,
            step=2.0,
        )
        s.box((4.56 * i, -0.342, (end + 1.5) * 0.5), (4.2, 0.34, end - 1.21), POST)
        for x in (2.506, 6.52):
            s.box((x * i, -0.026, (end + 1.5) * 0.5), (0.219, 0.336, end - 1.38), ZINC)
        for z in np.arange(15.46, end - 0.25, 0.46):
            s.box(
                (4.49 * i, 0.301, z),
                (4.13, 0.07, 0.429),
                tint(PINE, 0.883 + 0.12 * np.cos(z * 3.4)),
            )
        for z in (16.95, end - 1.25):
            s.loop((2.43 * i, -0.28, z), 0.399, 0.122, [1, 0, 0], m.RUBBER, 14, 6)
        for z in (16.0, end - 0.42):
            s.rod((6.44 * i, 0.18, z), (6.44 * i, 1.68, z), 0.129, TRIM, 7)
            s.box((6.44 * i, 1.71, z), (0.35, 0.36, 0.36), m.HOT if i < 0 else m.GO)
        m.cable(
            s,
            (6.44 * i, 1.34, 16.0),
            (6.44 * i, 1.34, end - 0.42),
            0.432,
            0.047,
            PINE,
            11,
        )
    s.box((0, 0.025, 2.124), (13.32, 0.53, 2.58), PINE)
    s.box((0, -0.58, 2.12), (12.59, 0.73, 2.64), POST)


def lookout(s):
    # A small glazed lookout on the left, with a radio mast.
    with s.frame((-7.63, 0, 4.16)):
        for i in (-1, 1):
            for j in (-1, 1):
                s.box((i * 1.237, 3.16, j * 1.237), (0.259, 8.65, 0.259), TRIM)
            for y in (1.0, 4.12):
                for sign in (-1, 1):
                    m.jib(
                        s,
                        (i * 1.237, y, sign * 1.24),
                        (i * 1.237, y + 2.79, -sign * 1.24),
                        0.158,
                        0.148,
                        ZINC,
                    )
                    m.jib(
                        s,
                        (sign * 1.24, y, i * 1.237),
                        (-sign * 1.24, y + 2.79, i * 1.237),
                        0.158,
                        0.148,
                        TRIM,
                    )
        s.box((0, 7.32, 0), (5.165, 0.399, 5.165), TRIM)
        s.box((0, 8.942, 0), (3.64, 2.99, 3.64), PAINT)
        for i in range(4):
            with s.frame(rotation=rot(y=H * i)):
                sash(s, (0, 9.57, 1.816), 3.29, 1.291)
                for x in (-2.44, 0.0, 2.44):
                    s.rod((x, 7.42, 2.45), (x, 8.47, 2.45), 0.062, ZINC, 7)
                s.rod((-2.48, 8.47, 2.45), (2.48, 8.47, 2.45), 0.074, TRIM, 7)
        s.box((0, 10.475, 0), (4.32, 0.34, 4.32), TRIM)
        s.box((0, 10.69, 0), (4.445, 0.146, 4.445), ZINC)
        s.rod((-0.89, 10.69, -0.56), (-0.89, 17.62, -0.56), 0.092, TRIM, 7)
        s.rod((-0.89, 12.21, -0.56), (-0.89, 12.42, -0.56), 0.38, DUSK, 8)
        s.rod((-2.35, 15.43, -0.56), (0.57, 15.43, -0.56), 0.073, ZINC, 8)
        for x in (-2.35, 0.57):
            s.rod((x, 14.97, -0.56), (x, 16.68, -0.56), 0.043, ZINC, 7)
        s.rod((-0.89, 17.51, -0.56), (-0.89, 17.92, -0.56), 0.18, m.HOT, 9)
        s.rod((1.14, 10.69, 1.13), (1.14, 11.53, 1.13), 0.18, ZINC, 9)
        s.oval((1.14, 11.58, 1.13), (0.679, 0.73, 0.679), TRIM, 14, 7)
        for a in (-1.64, 1.64):
            m.cable(s, (-0.89, 15.43, -0.56), (a, 10.75, a), 0.17, 0.029, ZINC, 6)


def station():
    s = Studio("Station")
    pier(s)
    with s.frame((0, 0.284, 8.55)):
        siding(s, 12.48, 5.42, 12.29)
        metal_roof(s, 12.48, 5.42, 12.29)
    lookout(s)
    return s


def boat():
    s = Studio("Lifeboat")
    # A hard chine widens above the loaded waterline and narrows at the bow.
    stations = np.array(
        [
            [-3.6, 1.21, 0.72],
            [-2.36, 1.45, 0.69],
            [-0.21, 1.49, 0.72],
            [1.466, 1.32, 0.84],
            [2.51, 0.96, 1.02],
            [3.33, 0.447, 1.21],
            [3.842, 0.037, 1.32],
        ]
    )
    lower = np.array(
        [[-1, 0.18], [-0.86, -0.425], [0, -0.84], [0.86, -0.425], [1, 0.18]]
    )
    upper = np.array([[-1, 1.0], [-1, 0.18], [1, 0.18], [1, 1.0]])

    def hull(ribs):
        return np.asarray(
            [
                [[x * w, (y * rise if y > 0.2 else y), z] for x, y in ribs]
                for z, w, rise in stations
            ]
        )

    s.grid(hull(lower), m.NAVY)
    points = hull(upper)
    s.grid(points[:, :2], FLAME)
    s.grid(points[:, 2:], FLAME)
    s.grid(points[:, [3, 0]], m.RIM)
    for j in (0, -1):
        section = np.concatenate((points[j, :1], hull(lower)[j], points[j, 3:]))
        f = np.array([[0, i, i + 1] for i in range(1, len(section) - 1)])
        s.surface(section, Z if j else -Z, f if j else f[:, ::-1], FLAME)
    for i in (0, 3):
        top = points[:, i]
        s.tube(top, 0.131, m.RUBBER, n=7)
        s.tube(top - [0, 0.224, 0], 0.048, TRIM, n=6)
        s.tube(top[2:] + [0, 0.55, 0], 0.038, TRIM, n=6)
        for p in top[2:-1]:
            s.rod(p, p + Y * 0.552, 0.042, ZINC, 6)
    s.box((0, 1.145, -0.432), (2.276, 1.034, 3.872), FLAME)
    s.box((0, 2.031, -0.541), (2.239, 1.013, 3.32), TRIM)
    sash(s, (0, 2.115, 1.144), 2.09, 0.724, n=2)
    for i in (-1, 1):
        sash(s, (i * 1.128, 2.089, -0.54), 2.78, 0.71, rot(y=H * i))
        s.box((i * 0.84, 1.249, 1.53), (0.42, 0.213, 0.196), m.STEADY)
        s.box((i * 0.674, 1.39, -3.061), (0.47, 1.42, 0.52), DUSK)
    s.box((0, 2.687, -0.54), (2.642, 0.21, 3.89), FLAME)
    s.rod((0, 2.69, -0.89), (0, 4.316, -0.89), 0.087, ZINC, 7)
    s.box((0, 3.58, -0.89), (1.456, 0.249, 0.449), TRIM)
    s.rod((0, 4.33, -0.89), (0, 4.59, -0.89), 0.142, m.HOT, 8)
    return s


def marker():
    s = Studio("Can")
    s.rings(
        [
            (-0.476, 0.416, 0.416),
            (-0.2, 0.756, 0.756),
            (0.263, 0.756, 0.756),
            (0.406, 0.673, 0.673),
            (0.432, 0.25, 0.25),
        ],
        PAINT,
        16,
    )
    s.loop((0, 0.178, 0), 0.749, 0.063, Y, m.RUBBER, 16, 6)
    s.rod((0, 0.34, 0), (0, 1.796, 0), 0.194, PAINT, 12)
    s.rod((0, 1.14, 0), (0, 1.484, 0), 0.208, TRIM, 12)
    s.rod((0, 1.746, 0), (0, 1.89, 0), 0.349, DUSK, 12)
    s.rod((0, 1.88, 0), (0, 2.146, 0), 0.148, m.HOT, 10)
    for i in range(3):
        with s.frame(rotation=rot(y=i * 2 * pi / 3.0)):
            s.rod((0.575, 0.34, 0), (0.17, 1.044, 0), 0.045, PAINT, 6)
    return s


def build(samples=64):
    for item in (station(), boat(), marker()):
        export(item, samples)
