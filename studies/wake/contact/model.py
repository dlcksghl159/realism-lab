"""Real-valued wave model on the renderer's binary32 labels. No WebGL imports."""

from bisect import bisect_right
from hashlib import sha256
from math import (
    cos,
    dist,
    exp,
    expm1,
    floor,
    fsum,
    hypot,
    log,
    pi,
    radians,
    sin,
    sqrt,
    tau,
)
from struct import Struct
from typing import NamedTuple

from collect import KEYS, STATES, line, require


class Prediction(NamedTuple):
    # Millimetres. Signed differences use reconstructed height minus smooth height.
    strip: float
    front: float
    oblique: float
    distance: float
    orbit: float
    flipped: float


class Label(NamedTuple):
    x: float
    u: float
    v: float
    left: float
    right: float


class Hit(NamedTuple):
    height: float
    labels: tuple
    points: tuple

    def vertex_mm(self, sea):
        return 1000 * max(
            dist(p, point(*uv, sea)) for uv, p in zip(self.labels, self.points)
        )


def route(i):
    t = i % 480 / 120
    u = min(t, 4 - t)
    if u < 0.25:
        return -1.75 + 4 * u**2
    return 2 * (u - 1) if u < 1.75 else 1.75 - 4 * (2 - u) ** 2


def poses(sample):
    """Sum one cycle of the segment follower's target gaps, including its tail."""
    i = 10 * sample + 4
    z = log(2) / (0.125 * 120)
    terms = (exp(-z * j) * (route(i - j) - route(i - j - 1)) for j in range(480))
    gap = fsum(terms) * expm1(-z) / (z * expm1(-480 * z))
    look = route(i) - gap + 0.27

    def eye(yaw, pitch, r):
        return (
            look + r * cos(pitch) * sin(yaw),
            0.675 + r * sin(pitch),
            r * cos(pitch) * cos(yaw),
        )

    return (
        eye(0.15, 0.095, 4.95),
        eye(-1.37, 0.49, 6.7),
        eye(0.15, 0.095, 6.7),
        eye(-1.37, 0.49, 4.95),
    )


def waves(s, angle, t):
    # Each row is wave number, amplitude, compression, direction X/Z, phase.
    base = s / 100
    first = (pi / 2, 0.2, base, 1, 0, -5 * tau * t / 8)
    if not angle:
        return (first,)
    a = radians(angle)
    return (
        first,
        (tau * 16 / 25, 0.046, 0.42 * (1 - base), cos(a), sin(a), 1.97 - tau * t),
        (
            tau * 169 / 100,
            0.013,
            0.19 * (1 - base),
            7 / sqrt(58),
            -3 / sqrt(58),
            -0.47 - 13 * tau * t / 8,
        ),
    )


def point(u, v, sea, eye=None):
    """Apply the pilot's camera fade only if an eye is supplied."""
    r = hypot(eye[0] - u, eye[2] - v) if eye else 0
    x, y, z = u, 0.0, v
    for k, height, compression, dx, dz, phase in sea:
        theta = k * (dx * u + dz * v) + phase
        amount = 1
        if eye:
            a = max(0, min(1, (r * max(1, k * 0.56) - 10) / 62))
            amount -= a * a * (3 - 2 * a)
        shift = -amount * compression * sin(theta) / k
        x += shift * dx
        z += shift * dz
        y += amount * height * cos(theta)
    return x, y, z


def inverse(x, sea):
    """Contract toward a label that displaces to (x,0). Independent of Newton."""
    u, v = x, 0.0
    for _ in range(2048):
        a, y, b = point(u, v, sea)
        if hypot(x - a, b) <= 1e-14:
            return u, v, y
        # A full update can oscillate near a trough at this precision.
        u += 0.75 * (x - a)
        v -= 0.75 * b
    raise ArithmeticError("Inverse did not converge")


def grid_axis(density):
    """Expand outside the central grid and round labels to binary32."""
    half = [i / density for i in range(2 * density + 1)]
    while half[-1] < 141:
        u = half[-1]
        half.append(u + min(7, (1 + 2.58 * (u - 2)) / density))
    values = [-q for q in half[:0:-1]] + half
    n = len(values)
    floats = Struct(f"<{n}f")
    return floats.unpack(floats.pack(*values))


def axis_and_digest(density):
    """Rebuild the mesh and verify both array buffers, including row ordering."""
    axis = grid_axis(density)
    n = len(axis)
    vertex = Struct("<fff").pack
    quad = Struct("<6I").pack
    digest = sha256()
    for z in axis:
        digest.update(b"".join(vertex(x, 0, z) for x in axis))
    for j in reversed(range(n - 1)):
        digest.update(
            b"".join(
                quad(a, a + n, a + n + 1, a, a + n + 1, a + 1)
                for a in range(j * n, (j + 1) * n - 1)
            )
        )
    return axis, digest.hexdigest()


def support(density):
    """Conservative reach and Lipschitz bounds for the horizontal map minus identity."""
    axis = grid_axis(density)
    for s, angle in STATES:
        sea = waves(s, angle, 0)
        reach = sum(abs(c) / k for k, _, c, *_ in sea)
        # Include both ends of any interval touching a feasible point.
        u = axis[bisect_right(axis, 2.09 + reach)]
        v = axis[bisect_right(axis, reach)]
        require(u <= 3.42 and v <= 1.12, "A supporting cell could leave the strip")
        # A right triangle has two axis-aligned legs. Each scalar shift
        # gains at most its amplitude times the fade slope along either leg.
        strip = sum(abs(c) for _, _, c, *_ in sea)
        pilot = strip + sqrt(2) * sum(
            abs(c) / k * 1.5 * max(1, 0.56 * k) / 62 for k, _, c, *_ in sea
        )
        require(max(strip, pilot) < 1, "No uniqueness bound")
        yield [density, s, angle, *(f"{n:.9f}" for n in (reach, u, v, strip, pilot))]


def slice_edges(a, b, c):
    """Return X and Y at the intersections of this triangle with Z=0."""
    cuts = []
    for p, q in ((a, b), (b, c), (c, a)):
        if p[2] == 0:
            cuts.append((p[0], p[1]))
        elif p[2] * q[2] < 0:
            f = p[2] / (p[2] - q[2])
            cuts.append((p[0] + f * (q[0] - p[0]), p[1] + f * (q[1] - p[1])))
    return cuts


def slice_height(a, b, c, x):
    """Read Y along the cut segment."""
    cuts = slice_edges(a, b, c)
    if not cuts:
        return None
    (left, y0), (right, y1) = min(cuts), max(cuts)
    if left - 1e-12 <= x <= right + 1e-12:
        if right == left:
            return y0
        return y0 + (y1 - y0) * (x - left) / (right - left)
    return None


# Start in the inverse cell. A differently displaced surface can land next door.
OFFSETS = sorted(
    ((i, j) for i in range(-3, 4) for j in range(-3, 4)),
    key=lambda pair: max(map(abs, pair)),
)


def read_hit(axis, i, j, x, sea, eye, flip=False):
    for du, dv in OFFSETS:
        left, right = axis[i + du : i + du + 2]
        low, high = axis[j + dv : j + dv + 2]
        labels = ((left, low), (left, high), (right, high), (right, low))
        if flip:
            labels = labels[1:] + labels[:1]
        points = tuple(point(*uv, sea, eye) for uv in labels)
        for indices in ((0, 1, 2), (0, 2, 3)):
            tri = tuple(points[k] for k in indices)
            height = slice_height(*tri, x)
            if height is not None:
                return Hit(height, tuple(labels[k] for k in indices), tri)
    raise ArithmeticError("No triangle in the recorded search neighborhood")


def boundary(density, key, side):
    """Cross the nearest edge in world X without moving the eye or the sea."""
    s, angle, sample, cm = key
    tick = 10 * sample + 4
    x = route(tick) + cm / 100
    eye = poses(sample)[side]
    sea = waves(s, angle, tick / 120)
    axis = grid_axis(density)
    u, v, _ = inverse(x, sea)
    i, j = bisect_right(axis, u) - 1, bisect_right(axis, v) - 1
    hit = read_hit(axis, i, j, x, sea, eye)
    edge, y = min(slice_edges(*hit.points), key=lambda p: abs(p[0] - x))
    half = 1e-7
    a, b = (read_hit(axis, i, j, t, sea, eye) for t in (edge - half, edge + half))
    require(len(set(a.labels) & set(b.labels)) == 2, "Expected a shared edge")
    for tri in (a, b):
        require(abs(slice_height(*tri.points, edge) - y) < 1e-12, "Height gap")
    return [
        x,
        edge,
        half * 1e6,
        hit.vertex_mm(sea),
        1000 * a.height,
        1000 * b.height,
        a.vertex_mm(sea),
        b.vertex_mm(sea),
    ]


def replay(density, mesh_row, filters):
    axis, grid_digest = axis_and_digest(density)
    positions = sha256()
    eyes = [poses(i) for i in range(96)]
    profiles, results, labels, vertices = {}, {}, {}, {}
    max_u = max_v = 0
    for key in KEYS:
        s, angle, sample, cm = key
        tick = 10 * sample + 4
        x = route(tick) + cm / 100
        require(abs(x) <= 2.09, "Probe outside the swept footprint")
        sea = waves(s, angle, tick / 120)
        u, v, y = inverse(x, sea)
        i, j = bisect_right(axis, u) - 1, bisect_right(axis, v) - 1
        labels[key] = Label(x, u, v, axis[i], axis[i + 1])
        xs, zs = axis[i - 3 : i + 5], axis[j - 3 : j + 5]
        require(len(xs) == len(zs) == 8, key)
        max_u = max(max_u, abs(xs[0]), abs(xs[-1]))
        max_v = max(max_v, abs(zs[0]), abs(zs[-1]))
        require(max_u <= 3.42 and max_v <= 1.12, "Model left the near strip")
        for name, eye in zip(("front", "oblique", "distance", "orbit"), eyes[sample]):
            # Exact range over the 8 x 8 Cartesian product of candidate labels.
            ex = [abs(eye[0] - a) for a in xs]
            ez = [abs(eye[2] - b) for b in zs]
            near = hypot(min(ex), min(ez))
            far = hypot(max(ex), max(ez))
            for layer, wave in enumerate(sea, 1):
                scale = max(1, 0.56 * wave[0])
                profiles.setdefault((name, layer), []).append(
                    (near * scale, far * scale)
                )
        strip = read_hit(axis, i, j, x, sea, None).height
        values = (x, u, v, y, strip, *(a for eye in eyes[sample] for a in eye))
        positions.update(line([i, j, *(floor(a * 1e7 + 0.5) for a in values)]))
        hits = [read_hit(axis, i, j, x, sea, eye) for eye in eyes[sample]]
        vertices[key] = tuple(hit.vertex_mm(sea) for hit in hits[:2])
        moved = [hit.height for hit in hits]
        flipped = read_hit(axis, i, j, x, sea, None, True).height
        results[key] = Prediction(*(1000 * (h - y) for h in (strip, *moved, flipped)))
    n = len(axis)
    expected = [
        density,
        n,
        n**2,
        2 * (n - 1) ** 2,
        98 * len(KEYS),
        f"{max_u:.8f}",
        f"{max_v:.8f}",
        grid_digest,
        positions.hexdigest(),
    ]
    require(
        mesh_row == list(map(str, expected)), ("mesh or landmark mismatch", expected)
    )
    for (name, layer), bounds in profiles.items():
        low, high = zip(*bounds)
        filters.append(
            [
                density,
                name,
                layer,
                len(bounds),
                f"{min(low):.4f}",
                f"{max(high):.4f}",
                sum(v > 10 for v in high),
                sum(v > 10 for v in low),
            ]
        )
    return results, labels, vertices
