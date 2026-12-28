"""Half-round tiles, rising corners, barge boards and two layers of eaves."""

import numpy as np
from loom import X, Y, Z, xyz, rot, curve, tau, material, shade
from joinery import (
    AQUA,
    TEAL,
    GILT,
    GOLD,
    GUTTER,
    SHINGLE,
    LIGHT,
    CREAM,
    RED,
    INDIGO,
    DARK,
    WHITE,
    Part,
    box,
    lotus_end,
    beam,
)

BLUE = material("1f4048", 1, 0.52)
SEAM = material("697177", 2, 0.5)


def canopy(s, width, depth, y, rise, *, fine=True):
    half = width * 0.5
    end = depth * 0.5
    hip = 0.597
    gable = half - end * hip
    curl = 0.192 * rise
    rng = np.random.default_rng(5139)
    badge = Part(lotus_end, 75 if fine else 59, 12)

    def center(t):
        return y + rise * (t * 0.321 + 0.679 * t * t)

    def lip(t):
        return curl * (0.29 + 0.71 * (1 - t) ** 2)

    def front(u, t):
        x = u * (half - end * np.minimum(t, hip))
        z = end * (1.0 - t)
        h = center(t) + lip(t) * np.abs(u) ** 3.7
        return xyz(x, h, z)

    def side(u, t):
        z = u * end * (1.0 - t)
        corner = center(t) + lip(t)
        height = corner - curl * (1.0 - 0.74 * t) * (1.0 - np.abs(u) ** 3.35)
        return xyz(half - end * t, height, z)

    def plane(u, t, lateral):
        return side(-u, t) if lateral else front(u, t)

    def run(path, size, mat, guide=Y, count=8):
        s.rope(path, size, mat, count, guide=guide)

    def flange(lateral):
        width = end if lateral else half
        # Cubic rise. Use one common set of sample positions at every hip.
        n = int(np.round(width * 2 / (215 if fine else 312)))
        u = np.linspace(-1.0, 1.0, n * 6 + 1)
        e = np.arange(n * 6 + 1)
        tiles = (
            np.array([64, 58, 17, 0, 17, 58, 64]) if fine else np.array([48, 41, 12, 0, 12, 41, 48])
        )
        ridge = tiles[e % 6]
        row = (
            np.linspace(0.0, hip, 11)
            if lateral
            else np.r_[np.linspace(0.0, hip, 11), np.linspace(hip, 1.0, 9)[1:]]
        )
        t = row[:, None]
        top = plane(u, t, lateral)
        top[:, :, 1] += ridge * (1.0 - 0.18 * t)
        colors = rng.uniform(0.82, 1.15, (len(t), n, 1))
        cols = np.arange(len(u)) // 6
        material_color = colors[:, np.minimum(n - 1, cols)] * np.array([63, 70, 76])
        material_color *= np.array([1.0, 0.91, 0.76, 0.818, 0.88, 0.94])[e % 6][None, :, None]
        uv = np.stack(np.meshgrid((u + 1) * 0.5 * width, row * end), -1)
        s.grid(top, SHINGLE, uv=uv, color=material_color)
        low = plane(u[::3], t, lateral) - Y * 67
        s.grid(low, BLUE, flip=True)
        # Fascia and projecting rafters.
        outward = X if lateral else Z
        p0 = plane(u, 0, lateral)
        path = p0[::3]
        s.grid(np.stack([top[0] - Y * 0.4, p0 - Y * 99]), GUTTER, flip=True)
        for dy, shift, r, mat in [
            (-12, 5, 21, LIGHT),
            (-57, 0, 38, GUTTER),
            (-103, -25, 36, WHITE),
            (-157, -126, 54, TEAL),
            (-238, -383, 46, RED),
            (-282, -364, 31, TEAL),
            (-332, -464, 23, CREAM),
            (-364, -471, 21, DARK),
        ]:
            run(path + dy * Y + outward * shift, r, mat, Y, 6)
        # Horizontal courses run between raised ribs. Their width tapers
        # towards the smaller raised gable.
        for row_t in row[1:-1]:
            p = plane(u[::3], row_t, lateral)
            run(p + Y * 1.9, 10, shade(GUTTER, rng.uniform(0.74, 1.0)), Y, 4)
        for i, line_at in enumerate(u[::6]):
            p = path[2 * i]
            if fine:
                badge.put(
                    s,
                    p + Y * 29 + outward * 25,
                    rot(Y, tau / 4 if lateral else 0),
                    rng.uniform(0.86, 1.07),
                )
            mid = plane(line_at, 0.354, lateral)
            a = p - Y * 141 - outward * 5
            b = mid - Y * 162
            beam(s, a, b, [98, 125], shade(TEAL, 0.74 + 0.146 * (i % 3)))
            beam(s, a + outward * 16, a - outward * 60, [88, 114], INDIGO)
            beam(s, a + outward * 17, a + outward * 27, [57, 81], AQUA)
            a = p - Y * 294 - outward * 338
            b = mid - Y * 316
            beam(s, a, b, [99, 119], shade(AQUA, 0.655 + 0.14 * (i % 2)))
            if fine:
                s.stud(a - outward * 3, 51, 17, CREAM, normal=outward, n=8)
                s.stud(a + outward * 10, 32, 17, RED, normal=outward, n=8)
                s.stud(a + outward * 24, 17, 13, TEAL, normal=outward, n=6)
        if not lateral:
            for k in [-1.0, 1.0]:
                ridge = front(k, row[:11])
                # Exaggerate the kick of the hip at the corner.
                ridge[:3] += np.array([[102 * k, 222, 102], [37 * k, 69, 37], [0, 5, 0]])
                for dy, w, mat in [
                    (35, 132, LIGHT),
                    (83, 105, WHITE),
                    (143, 97, GUTTER),
                    (217, 81, SHINGLE),
                ]:
                    run(ridge + Y * dy, w, mat)
                for dy, w, mat in [(-213, 113, TEAL), (-267, 91, CREAM), (-309, 94, RED)]:
                    run(ridge + Y * dy, w, mat)
                tip = ridge[0] + Y * 176
                s.blob(tip, (121, 132, 127), SHINGLE, 9)
                beam(s, tip, tip + [128 * k, 187, 128], 84, GUTTER)
                s.blob(tip + [128 * k, 187, 128], 64, LIGHT, 9)

    for k in [1.0, -1.0]:
        with s.at(basis=np.diag([1.0, 1.0, k])):
            flange(False)
        with s.at(basis=np.diag([k, 1.0, 1.0])):
            flange(True)
            # Inset triangles of the decorated gable.
            p = side(np.linspace(-1, 1, 21), hip)
            e = p[0, 1] - 140
            r = np.linspace(hip, 1.0, 13)[:, None]
            box(s, (gable - 327, e + 128, 0), (194, 473, end * (1.0 - hip) * 1.44), RED)
            s.grid(np.stack((p - X * 27, p - Y * 150 - X * 27)), GUTTER)
            s.grid(
                np.stack((xyz(gable - 30, e - 172, p[:, 2]), p - X * 226 + Y * 96)), TEAL, flip=True
            )
            for sign in [-1.0, 1.0]:
                edge = front(1, r[:, 0]) * [1, 1, sign]
                wall = np.stack((edge - X * 229 - Y * 112, xyz(gable - 229, e - 134, edge[:, 2])))
                s.grid(wall, INDIGO, flip=sign > 0)
                for dy, dx, w, mat in [
                    (-173, 76, 59, AQUA),
                    (-97, 57, 45, CREAM),
                    (-44, 7, 62, GUTTER),
                    (45, -12, 89, WHITE),
                    (115, 4, 78, GUTTER),
                ]:
                    run(edge - Y * dy - X * dx, w, mat, X)
                run(edge - X * 210 - Y * 312, 46, RED, X)
            box(s, [gable - 136, e + 451, 0], [221, 1017, 163], RED)
            box(s, [gable - 62, e + 447, 0], [88, 724, 52], CREAM)
            for h, m in [(240, TEAL), (338, RED), (418, TEAL)]:
                box(s, (gable - 174, e + h, 0), (219, 76, 1633), m)
            for y0, r0 in [(e + 330, 211), (e + 804, 129)]:
                s.stud((gable - 55, y0, 0), r0, 68, TEAL, X, 12)
                s.stud((gable + 14, y0, 0), r0 * 0.645, 37, GILT, X, 12)
    # A saddle-shaped ridge with upturned ornamental ends.
    u = np.linspace(-1.0, 1.0, 29)
    crown = front(u, 1.0)
    crown[:, 1] += np.abs(u) ** 8 * 187
    for dy, r, mat in [
        (0, 170, GUTTER),
        (108, 139, WHITE),
        (196, 148, GUTTER),
        (263, 136, SHINGLE),
        (336, 89, SEAM),
    ]:
        run(crown + Y * dy, r, mat)
    for k in [-1, 1]:
        a = front(k, 1.0)
        with s.at(a, np.diag([k, 1.0, 1.0])):
            soar = curve(
                [[-211, 372, 0], [0, 452, 0], [226, 560, 0], [335, 775, 0], [323, 863, 0]], 3
            )
            run(soar, np.linspace(127, 31, len(soar)), SHINGLE, Z)
            run(soar + [0, 67, 0], 37, LIGHT, Z, 6)
            s.blob([333, 863, 0], 58, GOLD, 8)
            s.blob([102, 493, 0], (137, 151, 130), GUTTER, 9)
