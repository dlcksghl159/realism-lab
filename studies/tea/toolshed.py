"""Swept profiles for original tableware. Inputs in millimeters."""

from math import tau, sin, cos
from mathutils import Vector
import kiln as k


def mix(p, q, t):
    return p * (1 - t) + q * t


def cubic(path, n):
    p, q, r, s = map(Vector, path)
    return [
        p * (1 - t) ** 3
        + q * (3 * (1 - t) ** 2 * t)
        + r * (3 * (1 - t) * t * t)
        + s * t**3
        for t in [i / n for i in range(n + 1)]
    ]


def path(points, steps=4, closed=False):
    # Interpolate centers with centripetal Catmull-Rom on uneven spans.
    pts = list(map(Vector, points))
    if closed:
        pts = [pts[-1]] + pts + pts[:2]
    else:
        pts = [2 * pts[0] - pts[1]] + pts + [2 * pts[-1] - pts[-2]]
    out = []
    for p, q, r, s in zip(pts, pts[1:], pts[2:], pts[3:]):
        l, m, n = [
            max(0.00001, (a - b).length ** 0.5) for a, b in [(p, q), (q, r), (r, s)]
        ]
        for i in range(steps):
            t = i * m / steps
            a = mix(p, q, 1 + t / l)
            b = mix(q, r, t / m)
            c = mix(r, s, (t - m) / n)
            d = mix(a, b, (t + l) / (m + l))
            e = mix(b, c, t / (m + n))
            out.append(mix(d, e, t / m))
    out.append(pts[-2])
    return out


def turn_frames(route, reference):
    frames = []
    last = None
    normal = Vector(reference)
    for i, c in enumerate(route):
        tangent = (
            route[min(len(route) - 1, i + 1)] - route[max(0, i - 1)]
        ).normalized()
        if last is not None:
            normal = last.rotation_difference(tangent) @ normal
        side = tangent.cross(normal).normalized()
        if side.length < 0.001:
            side = tangent.orthogonal().normalized()
        normal = side.cross(tangent).normalized()
        frames.append((c, normal, side, tangent))
        last = tangent
    return frames


def hose(
    name,
    centers,
    radius,
    mat,
    reference=(0, 1, 0),
    sides=10,
    v=(0, 1),
    caps=True,
    width=1.0,
    pos=(0, 0, 0),
    spin=0,
):
    route = [Vector(p) for p in centers]
    frames = turn_frames(route, reference)
    rad = radius if isinstance(radius, (list, tuple)) else [radius] * len(frames)
    assert len(rad) == len(frames)
    rings = []
    for i, (p, a, b, d) in enumerate(frames):
        rings.append(
            [
                p
                + (a * cos(tau * j / sides) * width + b * sin(tau * j / sides)) * rad[i]
                for j in range(sides)
            ]
        )
    return surface(name, rings, mat, v=v, caps=caps, pos=pos, spin=spin)


def surface(name, rings, mat, v=(0, 1), caps=False, pos=(0, 0, 0), spin=0, index=None):
    sides = len(rings[0])
    count = len(rings)
    verts = sum(rings, [])
    uv = []
    faces = []
    ids = []
    levels = (
        [v[0] + (v[1] - v[0]) * i / (count - 1) for i in range(count)]
        if len(v) == 2
        else v
    )
    for i in range(count - 1):
        a = i * sides
        for j in range(sides):
            t = a + j
            u = a + (j + 1) % sides
            faces.append((t, u, u + sides, t + sides))
            uv.extend(
                (
                    j / sides,
                    levels[i],
                    (j + 1) / sides,
                    levels[i],
                    (j + 1) / sides,
                    levels[i + 1],
                    j / sides,
                    levels[i + 1],
                )
            )
            ids.append(index(i, j) if index else 0)
    if caps:
        for offset, rev in [(0, True), ((len(rings) - 1) * sides, False)]:
            ids.append(0)
            f = [offset + j for j in range(sides)]
            faces.append(f[::-1] if rev else f)
            uv.extend([0.4, 0.4] * sides)
    return k.mesh(name, verts, faces, mat, uv, ids, pos, spin)


def contour(name, p, radius, z, minor, mat, n=92, b=10):
    profile = [
        (radius + minor * cos(tau * j / b), z + minor * sin(tau * j / b))
        for j in range(b + 1)
    ]
    return k.ring(
        name,
        profile,
        mat,
        p,
        segments=n // 2,
        sides=n,
        uv=lambda x, y, h, u, i: (u, i / b),
    )
