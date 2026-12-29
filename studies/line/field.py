"""A walnut show case, a cut through farmland and a height field in model units."""

from math import pi
import numpy as np

from parts import (
    Shop,
    Y,
    SIDES,
    BRONZE,
    BRASS,
    BLACK,
    OIL,
    xyz,
    material,
    wood,
    rgb,
)
from track import plan, BRIDGE

WIDTH, DEPTH, CORNER = 550, 249, 25
WATER = -17.78
FELT = material("1f3832", 14, 0.78)
WALNUT = wood("63341c", 0, 0.314)
POLISH = wood("8f4e2c", 0, 0.341)
INLAY = wood("351e15", 0, 0.348)
BANK = material("948061", 7, 0.86)
GROUND = material("8a9444", 13, 0.811)


def sat(x):
    return np.clip(x, 0, 1)


def smooth(a, b, x):
    v = sat((x - a) / (b - a))
    return v * v * (3 - 2 * v)


def blend(a, b, t):
    return a + (b - a) * t


def noise(x, z, k, offset=0):
    x, z = x / k + offset, z / k - offset * 1.618
    u, v = np.floor(x), np.floor(z)
    a, b = smooth(0, 1, x - u), smooth(0, 1, z - v)

    def random(i, j):
        return (np.sin(i * 53.718 + j * 17.119) * 34971.653) % 1

    return blend(
        blend(random(u, v), random(u + 1, v), a), blend(random(u, v + 1), random(u + 1, v + 1), a), b
    )


def boundary(x, z):
    a = abs(x) - WIDTH + CORNER
    b = abs(z) - DEPTH + CORNER
    return np.hypot(np.maximum(a, 0), np.maximum(b, 0)) + np.minimum(0, np.maximum(a, b)) - CORNER


def rail_distance(x, z):
    # Project each point onto the three bounded game routes. Unlike the
    # centreline solver, this routine also has to stop at a buffer.
    q = plan()
    dist = np.hypot(x - np.clip(x, q["head"], q["stop"]), z)
    for tr in [q["routes"][0], q["routes"][2]]:
        start, end, R, phi, sign = [tr[k] for k in ("start", "end", "R", "phi", "sign")]
        w = tr["sign"] * z
        delta = 2 * R * (1 - np.cos(phi))
        a = np.clip(np.arctan2(x - start, R - w), 0, phi)
        b = np.clip(np.arctan2(end - x, R + w - delta), 0, phi)
        d1 = np.hypot(x - start - R * np.sin(a), w - R + R * np.cos(a))
        d2 = np.hypot(end - x - R * np.sin(b), w - delta + R - R * np.cos(b))
        d3 = np.hypot(x - np.clip(x, end, q["stop"]), w - delta)
        dist = np.minimum(dist, np.minimum(d3, np.minimum(d1, d2)))
    return dist


def creek(z):
    return BRIDGE + 0.207 * z + 5.91 * np.sin(0.0384 * z) + 2.73 * np.sin(0.0672 * z)


def shore(z):
    return 27.14 + 3.14 * np.sin(0.049 * z) + 2.27 * np.sin(0.074 * z)


def water_edge(x, z):
    return abs(x - creek(z)) - shore(z)


def segment(x, z, a, b):
    u, v = b[0] - a[0], b[1] - a[1]
    t = sat(((x - a[0]) * u + (z - a[1]) * v) / (u * u + v * v))
    return np.hypot(x - a[0] - u * t, z - a[1] - v * t)


def polyline(x, z, pts):
    score = segment(x, z, pts[0], pts[1])
    for a, b in zip(pts[1:], pts[2:]):
        score = np.minimum(score, segment(x, z, a, b))
    return score


def trails(x, z):
    road = polyline(
        x,
        z,
        [
            (-551, 164),
            (-473, 145),
            (-411, 161),
            (-350, 166),
            (-296, 166),
            (-158, 192),
            (-21, 173),
            (41, 159),
            (83, 166),
            (124, 181),
            (252, 182),
            (493, 168),
            (552, 179),
        ],
    )
    mill = polyline(
        x,
        z,
        [
            (-314, -157),
            (-294, -96),
            (-245, -81),
            (-209, -83),
            (-164, -107),
            (-87, -126),
            (-21, -168),
            (39, -191),
            (142, -202),
            (230, -213),
        ],
    )
    yard = polyline(x, z, [(317, -202), (421, -213), (509, -199), (552, -184)])
    link = polyline(x, z, [(-200, -88), (-241, -127), (-241, -191), (-214, -251)])
    path = np.minimum(np.minimum(road, mill), np.minimum(yard, link + 3))
    return path


def pads(x, z):
    areas = [(-282, -154, 59, 37), (290, -201, 172, 53), (-467, -91, 32, 33)]
    d = np.full(np.broadcast(x, z).shape, 2000.0)
    for ix, iz, w, h in areas:
        d = np.minimum(d, np.hypot(np.maximum(abs(x - ix) - w, 0), np.maximum(abs(z - iz) - h, 0)))
    return 1 - smooth(0, 13, d)


def survey(x, z):
    x, z = np.asarray(x), np.asarray(z)
    rail = rail_distance(x, z)
    bank = water_edge(x, z)
    verge = noise(x, z, 31.7, 3.1)
    n = noise(x, z, 16.7, 6.7)
    d = noise(x, z, 4.6)
    path = trails(x, z) + (n - 0.5) * 3.816 + (d - 0.5) * 1.836
    # Low rolling country, levelled for buildings and rail beds.
    y = -5.136 + (verge - 0.5) * 5.38 + (n - 0.5) * 1.576 + (d - 0.5) * 0.617
    hills = 9.6 * smooth(54, 171, abs(z)) * smooth(37, 76, rail)
    y += hills * noise(x, z, 134, 5.65)
    y = blend(y, -4.68, pads(x, z))
    y = blend(y, -5.51 + 0.29 * d, (1 - smooth(8, 21, path)) * 0.81)
    y = blend(y, -6.42, smooth(-14, -1, boundary(x, z)))
    y = blend(y, -6.722 + 0.59 * (n - 0.5), 1 - smooth(18, 41, rail))
    y = blend(y, -4.124 + 0.234 * (d - 0.5), 1 - smooth(15.5, 23.31, rail))
    y = blend(y, -22.17 - 1.79 * (verge - 0.5), 1 - smooth(-5.8, 11.51, bank + (d - 0.5) * 1.87))
    return y, rail, bank, path, (verge, n, d)


def floor(x, z):
    return survey(x, z)[0]


def terrain(fine):
    s = Shop(fine)
    count = 334 if fine else 233
    x, z = np.meshgrid(
        np.linspace(-WIDTH, WIDTH, count), np.linspace(-DEPTH, DEPTH, int(count * 0.467))
    )
    inset = np.maximum(0.0, abs(z) - (DEPTH - CORNER))
    x *= (WIDTH - CORNER + np.sqrt(CORNER**2 - inset**2)) / WIDTH
    y, dist, bank, path, (v, n, d) = survey(x, z)
    add = np.random.default_rng(92)
    # Vary the palette over several scales. A continuous gravel shoulder
    # makes the ties part of the landscape and leaves a patchy grass edge.
    age = noise(x, z, 84.78, 0.722)
    w = sat(0.73 * v + 0.483 * (n - 0.436) + 0.542 * (age - 0.47))
    grass = blend(rgb("45572d"), rgb("a4a149"), w[..., None])
    grass = blend(grass, rgb("827338"), (0.57 * (1 - smooth(5, 26, bank)))[..., None])
    wheel = 1.0 - smooth(6.45, 12.58, path)
    soil = blend(rgb("91714a"), rgb("d7b677"), (0.59 * n + 0.41 * d)[..., None])
    c = blend(grass, soil, wheel[..., None])
    u = dist + (v - 0.5) * 3.27 + (d - 0.5) * 5.11
    stone = blend(rgb("614737"), rgb("a5977e"), (0.316 * v + 0.376 * d + 0.308 * n)[..., None])
    stone *= np.expand_dims(add.uniform(0.814, 1.137, dist.shape), 2)
    c = blend(c, stone, (1 - smooth(16.643, 24.28, u))[..., None])
    c = blend(c, rgb("745f44"), (1 - smooth(1, 6, bank))[..., None])
    c *= np.expand_dims((0.86 + 0.23 * d) * add.uniform(0.93, 1.073, dist.shape), 2)
    c *= np.expand_dims(0.76 + 0.24 * smooth(0, 15, -boundary(x, z)), 2)
    s.grid(xyz(x, y, z), GROUND, flip=True, color=c)
    # Return the edge under the moulding, including both ends of the river.
    p = xyz(x, y, z)
    edge = np.vstack((p[0], p[1:, -1], p[-1, -2::-1], p[-2::-1, 0]))
    below = edge.copy()
    below[:, 1] = -26.53
    s.grid([edge, below], BANK, closed=True)
    return s


def edging(dx, y, fine):
    w = WIDTH + dx
    d = DEPTH + dx
    r = CORNER + dx
    a = np.array([-1, 1, 1, -1])
    b = np.array([1, 1, -1, -1])
    edge = []
    for i in range(4):
        u, v = a[i], b[i]
        next_x, next_z = a[(i + 1) % 4], b[(i + 1) % 4]
        span = np.linspace(
            0, 1, int((WIDTH if i % 2 == 0 else DEPTH) / (13 if fine else 25)) + 1, endpoint=False
        )
        p = blend(u, next_x, span) * (w - r)
        q = blend(v, next_z, span) * (d - r)
        phi = i * pi * 0.5
        edge.extend(xyz(p + r * np.sin(phi), y, q + r * np.cos(phi)))
        t = np.linspace(phi, phi + pi * 0.5, 14 if fine else 8, endpoint=False)
        edge.extend(xyz(next_x * (w - r) + r * np.sin(t), y, next_z * (d - r) + r * np.cos(t)))
    return np.vstack((edge, edge[0]))


def case(fine):
    s = Shop(fine)

    def ring(mat, *rows):
        s.grid(np.asarray([edging(d, y, fine) for d, y in rows]), mat, closed=True)

    ring(INLAY, (7.3, -54), (10.3, -53.26), (13.67, -51.7), (14.72, -48.9), (14.72, -46.1))
    ring(BRASS, (14.72, -46.1), (14.782, -44.84), (14.59, -44.51))
    ring(
        WALNUT,
        (14.59, -44.51),
        (13.57, -42.17),
        (10.11, -41.4),
        (9.04, -39.82),
        (8.36, -37.73),
        (8.18, -32),
    )
    ring(POLISH, (8.18, -32), (8.18, -25), (8.18, -17.91))
    ring(BRONZE, (8.18, -17.91), (8.25, -16.94), (8.53, -16.02), (9.57, -15.783))
    ring(
        WALNUT,
        (9.57, -15.783),
        (12.975, -15.061),
        (13.975, -13.15),
        (13.975, -10.927),
        (13.496, -9.18),
        (11.74, -7.34),
        (9.58, -6.028),
    )
    ring(POLISH, (9.58, -6.028), (8.471, -5.61), (6.41, -5.323), (4.09, -5.323))
    ring(BRASS, (4.09, -5.323), (3.806, -5.11), (2.831, -5.11), (2.602, -5.347))
    ring(
        INLAY, (2.602, -5.347), (1.247, -5.545), (-0.236, -6.14), (-0.572, -7.231), (-0.572, -29.07)
    )
    s.box([0, -37.7, 0], [1099.48, 24.09, 497.24], INLAY, 2.21, 82)
    s.box([0, -52.71, 0], [1064.12, 4.37, 468.14], INLAY, 2, 124)
    for v in SIDES:
        for x in np.linspace(-473, 473, 9):
            for z in [255.886 * v]:
                s.disk([x, -5.37, z], Y, 1.686, 0.617, BRONZE, 12, 0.142)
                s.box([x, -5.033, z], [2.431, 0.107, 0.271], OIL, 0.033)
        for d in SIDES:
            s.disk([v * 508, -54.61, d * 203], Y, 24.49, 7.09, INLAY, 18, 1.26)
            s.disk([v * 508, -57.912, d * 203], Y, 21.89, 0.928, BLACK, 16, 0.29)
    # Four flush corner straps. Break the shiny outline into short highlights.
    for i in range(4):
        t = np.linspace(i * pi * 0.5, (i + 1) * pi * 0.5, 24)
        x = (WIDTH - CORNER) * np.sign(np.sin((i + 0.5) * pi * 0.5))
        z = (DEPTH - CORNER) * np.sign(np.cos((i + 0.5) * pi * 0.5))

        def corner(d, y):
            return xyz(x + (CORNER + d) * np.sin(t), y, z + (CORNER + d) * np.cos(t))

        s.grid(
            [
                corner(14.48, -48.2),
                corner(15.13, -47.62),
                corner(15.13, -12.21),
                corner(14.64, -10.69),
                corner(9.81, -5.965),
                corner(7.577, -5.022),
                corner(2.16, -4.89),
            ],
            BRONZE,
        )
        for j in [0.171, 0.5, 0.829]:
            angle = (i + j) * pi * 0.5
            n = np.array([np.sin(angle), 0, np.cos(angle)])
            a = np.array([x, 0, z]) + n * (CORNER + 15.18)
            for y in [-41.152, -18.713]:
                s.dome(a + Y * y, n, 1.451, BRASS, 14, 0.462)
            s.disk(a - n * 9.52 - Y * 4.967, Y, 1.644, 0.723, BRASS, 16, 0.21)
    return s


def table():
    s = Shop()
    s.box([0, -65.03, 0], [4073, 13.738, 3900], FELT, 2.48, 193)
    return s


def stream(fine):
    s = Shop(fine)
    n = 167 if fine else 91
    z = np.linspace(-DEPTH, DEPTH, n)[:, None]
    t = np.linspace(-1, 1, 21 if fine else 11)
    x = creek(z) + (shore(z) + 5.978) * t
    ripple = 0.111 * np.sin(0.358 * z + np.sin(0.317 * x)) + 0.052 * np.sin(0.942 * z + 0.172 * x)
    p = xyz(x, WATER + ripple, z)
    deep = rgb("255653")
    outer = rgb("75947a")
    c = blend(deep, outer, (smooth(0.46, 0.972, abs(t)) * np.ones_like(x))[..., None])
    c *= np.expand_dims(0.866 + 0.23 * noise(x, z, 15.941), 2)
    s.grid(p, material("315a62", 15, 0.201, 0.086), flip=True, color=c)
    return s
