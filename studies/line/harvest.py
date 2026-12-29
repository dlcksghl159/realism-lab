"""An original small tractor. Fit the tyre vertices to the actual quantized road."""

from math import cos, sin, pi
import numpy as np
from scipy.optimize import least_squares
from parts import (
    unit,
    Shop,
    ZERO,
    X,
    Y,
    Z,
    TAU,
    SIDES,
    BRONZE,
    CAST,
    BLACK,
    BRASS,
    LEAD,
    GUM,
    OAK,
    PINE,
    JADE,
    WARM,
    rot,
    shade,
    angles,
    xyz,
    paint,
    material,
)
from joinery import GRIT, ZINC, IVORY, OXBLOOD, BEAM, GREEN, BATTEN, harvest, cask
from passengers import walk
from vehicle import read

RUBBER = material("282523", 5, 0.844)
LUG = material("352f2b", 5, 0.816)
RED = paint("bb3020", 0.321, 0.611)
MILK = paint("f6dca1", 0.347, 0.487)
NAVY = paint("364a4c", 0.516)
GASKET = paint("202527", 0.55)
AXLES = (np.array([10.516, 9.617, 0.0]), np.array([-11.986, 5.68, 0.0]))
PITCH = 69
TOW = np.array([23.273, 6.462, 0.0])


def tyre(s, front, d):
    r = 5.4 if front else 9.181
    half = 1.386 if front else 2.523
    end = half * 0.733
    u = r * 0.517
    n = 28 if front else 42
    s.shell(
        ZERO,
        d * Z,
        [
            (-half, u),
            (-half, 0.799 * r),
            (-end, 0.964 * r),
            (-0.26 * half, r),
            (0.425 * half, r),
            (end, 0.963 * r),
            (half, 0.832 * r),
            (half, u),
        ],
        RUBBER,
        n,
    )
    # Chevron treads keep the profile legible against the dirt track.
    count = (19 if front else 23) if s.fine else (11 if front else 16)
    h = 0.526 if front else 0.813
    for i in range(count):
        with s.at(ZERO, rot(Z, i * TAU / count)):
            for sign in SIDES:
                if not s.fine and sign < 0:
                    continue
                a = [-0.823 * half, r + 0.048, sign * 0.05 * half if s.fine else -end]
                b = (
                    [0.274 * half, r - 0.127, sign * half * 0.927]
                    if s.fine
                    else [-0.823 * half, r + 0.048, end]
                )
                if not s.fine:
                    a[0] = b[0] = 0
                s.strut(a, b, [h, h * 0.917], LUG, 0, guide=Y)
    s.disk(ZERO, d * Z, u * 1.041, half * 1.818, RED, n, 0.117)
    s.disk(d * Z * half * 0.801, d * Z, u * 1.128, 0.483, MILK, n, 0.079, u * 0.84)
    s.disk(d * Z * half * 0.951, d * Z, u * 0.768, 0.322, OXBLOOD, n, 0.119)
    s.disk(d * Z * half * 1.076, d * Z, u * 0.372, 0.867, MILK, 16, 0.138)
    s.disk(d * Z * (half * 1.076 + 0.347), d * Z, u * 0.25, 0.473, BLACK, 12, 0.078)
    if s.fine:
        for k in range(6 if not front else 5):
            a = TAU * k / (6 if not front else 5)
            centre = Z * (half + 0.086) * d + u * 0.515 * (X * cos(a) + Y * sin(a))
            s.disk(centre, d * Z, 0.242, 0.333, ZINC, 6, 0.016)


class Road:
    """The inner rows of the terrain have a common X grid. The diagonal points NW."""

    def __init__(self, fine):
        width = 334 if fine else 233
        rows = int(width * 0.467)
        mesh = read("earth" + ("" if fine else "-s"))
        pts = mesh.p[: width * rows].reshape(rows, width, 3)
        self.x = pts[rows // 2, :, 0]
        self.z = pts[:, 0, 2]
        self.y = pts[:, :, 1]
        assert np.array_equal(mesh.t[:2], [[width, 1, 0], [width, width + 1, 1]])

    def gap(self, p):
        x, y, z = p.T
        assert max(abs(z)) < 217.0
        i = np.searchsorted(self.x, x) - 1
        j = np.searchsorted(self.z, z) - 1
        a = (x - self.x[i]) / (self.x[i + 1] - self.x[i])
        b = (z - self.z[j]) / (self.z[j + 1] - self.z[j])
        h = self.y
        return y - np.where(
            a + b < 1,
            (1 - a - b) * h[j, i] + a * h[j, i + 1] + b * h[j + 1, i],
            (a + b - 1) * h[j + 1, i + 1] + (1 - b) * h[j, i + 1] + (1 - a) * h[j + 1, i],
        )


def track(fine):
    road = Road(fine)
    wheels = []
    for axle in [0, 1]:
        for side in SIDES:
            sample = Shop(fine)
            tyre(sample, axle, side)
            width = (8.946 if not axle else 7.747) * side
            p = np.concatenate([x[0] for x in sample.layers]) + Z * width
            wheels.append((axle, sample, width, p[p[:, 1] < (-2 if axle else -4)]))

    def orient(pose):
        height, tilt, pitch, *link = pose
        basis = rot(Y, 0.049) @ rot(Z, pitch) @ rot(X, tilt)
        hinge = rot(X, link[0] if link else 0.0)
        return np.array([298.681, height, 178.426]), basis, hinge

    def gaps(pose, rounded=False):
        start, basis, hinge = orient(pose)
        values = []
        for axle, _, width, p in wheels:
            q = start + (AXLES[axle] + (p @ hinge.T if axle else p)) @ basis.T
            if rounded:
                q = np.rint(q * PITCH) / PITCH
            values.append(road.gap(q).min())
        return np.array(values)

    terrain = -float(road.gap(np.array([[298.681, 0, 178.426]]))[0])

    def optimize(x):
        result = least_squares(gaps, x, xtol=1.0e-9, ftol=1.0e-9)
        assert result.success
        return result.x

    rigid = optimize([terrain, 0.0, 0.0])
    level = optimize([*rigid, 0.0])
    assert np.max(np.abs(level[1:])) < 0.31
    assert np.max(np.abs(gaps(level, True))) < 0.029

    def stats(x):
        return {"pose": np.round(x, 7).tolist(), "minima": gaps(x, True).round(7).tolist()}

    rows = {"flat": stats([terrain, 0.0, 0.0]), "rigid": stats(rigid), "pivot": stats(level)}
    return wheels, orient(level), rows


def tractor(s, wheels, hinge):
    for axle, wheel, width, p in wheels:
        with s.at(AXLES[axle], hinge if axle else np.eye(3)):
            s.repeat(wheel, [Z * width], [np.eye(3)])
    # Front beam and axle ends share one roll around the kingpin.
    with s.at(AXLES[1], hinge):
        s.disk(ZERO, Z, 0.964, 15.454, BLACK, 12, 0.127)
        s.box(ZERO, [2.128, 1.713, 11.28], GASKET, 0.281)
        s.disk(-X * 1.316, X, 1.518, 1.378, NAVY, 12, 0.081)
        s.fix(-X * 2.079, -X, 0.673, BRONZE)
        for d in SIDES:
            s.disk(Z * d * 5.282, Y, 0.837, 3.617, BLACK, 9, 0.087)
    s.disk(AXLES[0], Z, 1.762, 19.0, BLACK, 16, 0.097)
    s.disk(AXLES[0], Z, 3.284, 9.867, NAVY, 16, 0.221)
    s.box([1.061, 8.468, 0], [32.123, 3.717, 6.111], OXBLOOD, 0.46, 5)
    s.box([-6.718, 11.735, 0], [18.881, 5.318, 7.101], RED, 0.419, 4.5)
    s.box([-6.608, 15.941, 0], [19.887, 4.911, 8.941], RED, 1.492, 4.216)
    s.box([-16.17, 13.347, 0], [2.668, 10.12, 9.013], RED, 1.021, 4.636)
    s.box([-17.541, 13.462, 0], [0.341, 7.23, 7.541], CAST, 0.265)
    for z in np.linspace(-3.439, 3.439, 11):
        s.box([-17.8, 13.558, z], [0.302, 6.845, 0.26], MILK, 0.042)
    for y in [9.923, 17.147]:
        s.box([-17.672, y, 0], [0.523, 0.622, 7.844], MILK, 0.139)
    s.disk([-17.97, 15.421, 0], X, 1.193, 0.673, BRONZE, 11, 0.117)
    s.disk([-18.318, 15.421, 0], X, 0.843, 0.287, RED, 12, 0.083)
    s.box([-17.967, 7.594, 0], [2.789, 2.116, 12.591], GASKET, 0.279, 4.387)
    for d in SIDES:
        # Fenders, grille, brackets, grab rails and steps.
        z = d * 8.913
        a = np.linspace(-0.162, pi + 0.226, 20 if s.fine else 11)[:, None]
        for radius in [10.533, 10.904]:
            p = xyz(radius * np.cos(a), radius * np.sin(a), np.linspace(-3.36, 3.36, 4) + z)
            s.grid(p + AXLES[0], RED, flip=radius < 10.8)
        for i in SIDES:
            p = xyz(np.cos(a) * [10.537, 10.906], np.sin(a) * [10.537, 10.906], z + 3.366 * i)
            s.grid(p + AXLES[0], shade(RED, 1.143), flip=i < 0)
        s.box([10.691, 14.73, d * 5.367], [11.671, 9.914, 0.638], OXBLOOD, 0.161, 3.92)
        with s.at([-15.412, 15.791, d * 5.381]):
            s.disk(ZERO, X, 1.348, 1.851, BLACK, 15, 0.224)
            s.disk(-X * 0.878, X, 1.39, 0.592, ZINC, 14, 0.115)
            s.dome(-X * 1.197, -X, 1.105, IVORY, 13, 0.481)
        s.box([-6.675, 16.831, d * 4.487], [16.382, 0.556, 0.182], MILK, 0.066)
        for x in np.linspace(-12.56, -6.098, 8 if s.fine else 5):
            s.box([x, 14.808, d * 4.447], [0.451, 2.308, 0.224], OXBLOOD, 0.058)
        s.box([-0.57, 15.218, d * 4.52], [3.587, 1.592, 0.379], MILK, 0.077)
        for i in range(2):
            y = 6.743 + 2.311 * i
            s.box([-1.923, y, d * (6.791 - 1.136 * i)], [6.579, 0.668, 3.582], NAVY, 0.09)
            if s.fine:
                for x in range(-4, 1):
                    s.box([x, y + 0.403, d * (6.791 - 1.136 * i)], [0.266, 0.16, 2.879], LEAD, 0.043)
        s.box([-0.811, 8.13, d * 5.173], [1.365, 3.615, 1.03], NAVY, 0.142)
        for j in range(4 if s.fine else 2):
            x = -10.371 + 1.576 * j
            s.disk([x, 11.652, d * 3.655], Y, 0.821, 2.536, GASKET, 9, 0.127)
        s.pipe(
            [
                [-12.657, 10.137, d * 3.63],
                [-11.49, 10.586, d * 4.557],
                [-7.37, 10.62, d * 4.694],
                [-4.343, 11.332, d * 3.792],
            ],
            0.372,
            BRONZE,
            8,
        )
    for x, z, h in [(-10.531, 2.627, 10.571), (-5.526, -2.513, 5.19)]:
        s.disk([x, 18.239 + h / 2, z], Y, 0.578, h, GASKET, 12, 0.142)
        s.disk([x, 18.323 + h * 0.482, z], Y, 1.037, h * 0.553, LEAD, 13, 0.153)
        s.disk([x, 18.137 + h, z], Y, 1.011, 0.258, NAVY, 12, 0.063)
    s.disk([-9.484, 18.582, 0], Y, 0.921, 0.568, MILK, 13, 0.151)
    s.box([6.718, 11.216, 0], [10.36, 2.139, 8.263], NAVY, 0.417, 4.269)
    s.rod([2.587, 13.361, 0], [5.82, 19.514, 0], 0.486, GASKET, 11)
    with s.at([5.781, 19.452, 0], rot(Z, -0.525)):
        s.turn_ring(ZERO, Y, 2.613, 0.235, BLACK, 28, 6)
        for t in angles(3)[:-1]:
            s.rod(ZERO, (X * cos(t) + Z * sin(t)) * 2.66, 0.173, ZINC, 6)
        s.disk(ZERO, Y, 0.612, 0.897, LEAD, 11, 0.221)
    s.pipe([[3.934, 11.537, 2.821], [4.847, 14.577, 3.214], [6.817, 15.146, 3.516]], 0.209, LEAD, 6)
    s.blob([6.817, 15.147, 3.516], [0.427, 0.488, 0.427], GASKET, 8)
    s.disk([10.993, 13.27, 0], Y, 1.336, 4.054, BLACK, 13, 0.164)
    s.box([11.322, 15.627, 0], [6.54, 2.084, 7.919], GUM, 0.796, 3.763)
    with s.at([14.413, 17.353, 0], rot(Z, -0.253)):
        s.box(ZERO, [1.726, 5.473, 8.133], GUM, 0.747)
    s.strut([14.837, 8.661, 0], TOW, [1.278, 1.721], CAST, 0.14, guide=Y)
    s.disk(TOW, Y, 1.283, 0.984, BLACK, 10, 0.088, 0.416)


def wagon(s, gen, wheels, start):
    road = Road(s.fine)
    width = 9.622
    axle = np.array([28.64, -0.723, 0])
    yaw = rot(Y, 0.081)

    def pose(a):
        return yaw @ rot(Z, a[0]) @ rot(X, a[1])

    def contact(a):
        out = []
        for _, _, w, p in wheels[2:]:
            pts = start + (p + axle + Z * (np.sign(w) * width - w)) @ pose(a).T
            out.append(road.gap(pts).min())
        return out

    solve = least_squares(contact, [0.0, 0.0])
    assert solve.success and np.max(abs(solve.x)) < 0.31 and np.max(abs(solve.fun)) < 0.001
    with s.at(start, pose(solve.x)):
        for _, wheel, w, p in wheels[2:]:
            d = np.sign(w)
            s.repeat(wheel, [axle + Z * d * width], [np.eye(3)])
            s.strut([0, 0.629, 0], [13.871, 4.172, d * 6.741], [1.06, 1.22], GREEN, 0.101, guide=Y)
            s.box([28.64, 2.547, d * 6.138], [32.177, 4.457, 1.684], BEAM, 0.17, 6)
            s.box([28.64, 8.656, 10.271 * d], [34.52, 5.891, 0.974], GREEN, 0.117, 6)
            s.box([28.64, 11.768, 10.272 * d], [35.018, 0.631, 1.325], PINE, 0.094)
            for x in [12.481, 19.762, 28.632, 37.671, 44.846]:
                s.box([x, 8.322, d * 11.023], [1.0, 7.373, 0.579], BATTEN, 0.061)
                s.dome([x, 10.15, d * 11.371], Z * d, 0.279, BRASS, 7)
        s.disk(Y * 0.56, Y, 0.376, 2.62, BRASS, 9, 0.069)
        s.disk(Y * 1.92, Y, 0.793, 0.493, CAST, 12, 0.082)
        s.disk(axle, Z, 0.857, 19.221, CAST, 11, 0.112)
        s.box([28.64, 5.078, 0], [34.642, 1.237, 20.987], OAK, 0.155, 5.153)
        for x in [11.847, 45.561]:
            s.box([x, 8.381, 0], [0.936, 6.834, 20.772], GREEN, 0.095, 6.418)
            s.box([x, 11.71, 0], [1.031, 0.628, 21.361], PINE, 0.115)
        for x in [19.983, 36.836]:
            for d in SIDES:
                harvest(s, gen, x, 5.683, d * 4.951, 0.0, False)
                harvest(s, gen, x, 11.843, d * 4.951, 0.039 * d, True)


def booth(s, gen):
    for i in SIDES:
        for j in SIDES:
            s.box([i * 21.712, 14.58, j * 10.331], [1.417, 33.625, 1.428], BATTEN, 0.089, 6)
        s.box([0, 30.423, i * 12.523], [49.731, 1.417, 1.146], BEAM, 0.139)
        s.strut(
            [i * 21.717, 24.435, 10.37],
            [i * 14.179, 30.98, 10.37],
            [1.155, 0.926],
            BATTEN,
            0.094,
            guide=Y,
        )
    s.box([0, -3.619, 0], [47.302, 6.376, 23.717], GRIT, 0.113, 6.783)
    s.box([0, -0.476, 0], [47.641, 1.489, 23.845], OAK, 0.125, 5)
    s.box([0, 34.651, 0], [48.634, 1.278, 1.221], BEAM, 0.164, 6)
    canvas = [material("ae2822", 5, 0.773), material("ffe1b7", 5, 0.773)]
    for k in range(15):
        x = (k - 7) * 3.573
        t = np.linspace(-1, 1, 17 if s.fine else 9)[:, None]
        u = np.linspace(-1, 1, 4)
        h = 35.395 - 4.494 * abs(t) + 0.191 * np.cos(u * 1.574) - 0.214 * np.sin(abs(t) * pi)
        p = xyz(x + 1.786 * u, h, 14.245 * t)
        s.grid(p, canvas[k % 2], flip=True)
        for side in SIDES:
            p = xyz(
                x + 1.786 * u,
                np.array([[31.027], [28.57], [27.766]]) + np.array([[0], [0.12], [0.645]]) * u**2,
                side * np.array([[14.186], [14.276], [14.683]]),
            )
            s.grid(p, canvas[k % 2], flip=side > 0)
    for i in range(8):
        s.box(
            [0, 0.441, i * 2.89 - 10.268],
            [47.484, 0.57, 2.81],
            shade(OAK, gen.uniform(0.79, 1.086)),
            0.054,
            5,
        )
    s.box([0, 4.148, 6.317], [42.14, 7.137, 9.324], GREEN, 0.21, 4.182)
    s.box([0, 7.632, 6.913], [44.142, 0.942, 10.833], OAK, 0.135, 6.433)
    with s.at([0.943, 0.686, -2.776], rot(Y, 0.129)):
        walk(s, "orchard")
    for i in [-1, 1]:
        harvest(s, gen, i * 14.298, 8.067, 7.142, 0.004 * i, True)
    s.disk([0, 4.469, 11.127], Z, 3.419, 0.286, IVORY, 20, 0.082)
    for d in SIDES:
        s.blob([d * 0.863, 4.106, 11.436], [1.551, 1.874, 0.498], RED, 9, nv=6)
    s.rod([0, 5.373, 11.425], [0.389, 7.431, 11.423], 0.147, GUM, 6)
    s.blob([-0.827, 6.481, 11.451], [1.053, 0.407, 0.212], JADE, 8, nv=5, basis=rot(Z, -0.367))
    for x, z, r in [(-28.726, 2.785, 4.096), (-25.962, 11.427, 3.592)]:
        with s.at([x, -0.528, z]):
            cask(s, r)


def market(fine):
    s = Shop(fine)
    wheels, (origin, basis, hinge), report = track(fine)
    print("Tyre gaps", report, flush=True)
    gen = np.random.default_rng(84129)
    with s.at(origin, basis):
        tractor(s, wheels, hinge)
    wagon(s, gen, wheels, origin + basis @ TOW)
    with s.at([207.511, 3.614, 216.631], rot(Y, -0.154)):
        booth(s, gen)
    return s


def rails(s, points, colour, painted=False, diagonal=False):
    from scatter import heights

    x, z = np.array(points).T
    y = heights(x, z, s.fine)
    p = xyz(x, y, z)
    for j, u in enumerate(p):
        d = unit(p[min(j + 1, len(p) - 1)] - p[max(j - 1, 0)])
        h = 11.878 + 0.344 * np.cos(j * 3.717)
        v = -np.arctan2(d[2], d[0])
        with s.at(u, rot(Y, v)):
            s.box([0, 0.5 * h - 1.339, 0], [2.211, h + 2.671, 2.274], shade(colour, 0.911), 0.096, 5)
            for k in SIDES:
                s.strut(
                    [1.197 * k, h - 0.413, 0],
                    [0, h + 0.704, 0],
                    [0.414, 2.471],
                    IVORY if painted else BATTEN,
                    0.044,
                    guide=Y,
                )
            if s.fine:
                for yy in [5.017, 9.32]:
                    s.dome([0, yy, 1.189], Z, 0.346, CAST, 7)
        if j == 0:
            continue
        a, b = p[j - 1], p[j]
        for yy in [4.641, 9.28]:
            s.strut(a + Y * yy, b + Y * yy, [1.513, 0.91], colour, 0.083, guide=Y, step=6)
        if diagonal:
            s.strut(
                a + Y * 3.13 - Z * 0.555,
                b + Y * 9.135 - Z * 0.555,
                [0.978, 0.934],
                BEAM,
                0.076,
                guide=Y,
            )


def fence(fine):
    s = Shop(fine)
    for a, b, n in [
        ((-266, 64), (-158, 64), 6),
        ((-274, 81), (-297, 133), 3),
        ((-117, 154), (-59, 148), 3),
        ((-201, -143), (-128, -144), 4),
        ((-198, -143), (-216, -223), 4),
        ((-133, 163), (-255, 151), 6),
        ((-470, 184), (-388, 187), 4),
        ((383, 197), (467, 196), 5),
        ((463, 133), (534, 145), 4),
        ((27, -161), (92, -164), 3),
    ]:
        light = a[0] > -150 and a[1] > -40
        rails(s, np.linspace(a, b, n + 1), shade(WARM, 0.947) if light else OAK, light, n == 3)
    return s
