"""Continuous sharp result and independent planar overlap checks, in game units."""

from dataclasses import dataclass
from itertools import product
from math import acos, asin, atan2, cos, hypot, pi, sin, sqrt

A, B, C = 0.60, 0.20, 0.62
R, ALPHA, W = hypot(A, B), atan2(B, A), pi / 3
Q = sqrt(R * R - C * C)
DIRECTIONS = tuple(product((-1, 1), repeat=2))


def lead(d, speed=1.0):
    return d / speed + asin(d / R) / W


def root(f, low, high):
    if f(low) > 0 or f(high) < 0:
        raise ValueError("Root outside the bracket")
    for _ in range(60):
        mid = (low + high) / 2
        if f(mid) < 0:
            low = mid
        else:
            high = mid
    return (low + high) / 2


@dataclass(frozen=True)
class Path:
    lead: float
    phase: float = 0.0
    h: float = 0.002
    speed: float = 1.0
    sign: int = 1

    def angle(self, t):
        return self.sign * max(0, min(W, ALPHA + W * (self.lead + t)))

    def time(self, index, parts=1):
        return (index / parts + self.phase) / 60

    def sharp(self):
        """Positive leads in these cases. Returns lateral gap, worst pose, first hit."""
        d = root(lambda x: lead(x, self.speed) + self.h / self.speed - self.lead, 0, R)
        gap = C - sqrt(R * R - d * d)
        worst = -(d + self.h) / self.speed
        if d > Q:
            return gap, worst, None

        def arrival(t):
            yaw = abs(self.angle(t))
            if not ALPHA <= yaw <= ALPHA + acos(C / R):
                raise ValueError("Check the first-contact branch")
            return self.speed * t + self.h + (A - C * cos(yaw)) / sin(yaw)

        return gap, worst, root(arrival, -(Q + self.h) / self.speed, worst)


LIMIT = lead(Q, 1.25) + 0.002 / 1.25
MAIN = {
    "B": Path(lead(0.10)),
    "B-half": Path(lead(0.10), 0.5),
    "C": Path(0.35),
    **{str(k): Path(k / 60 - ALPHA / W) for k in range(35, 39)},
    "C-thick": Path(0.35, h=0.05),
}
CHALLENGE = {
    "mirror-in": Path(LIMIT - 0.001, 0.25, speed=1.25, sign=-1),
    "mirror-out": Path(LIMIT + 0.001, 0.25, speed=1.25, sign=-1),
}


def separation(z, yaw, a, b, h, parcel=0.0, wall=0.0):
    """Distance between the two shrunken cores, less both rounding radii.

    Returns zero core distance for intersecting cores. Negative results then
    indicate overlap but need not be penetration depths.
    """
    a, b = a - parcel, b - parcel
    width, depth = 0.5 - wall, h - wall
    k, s = cos(yaw), sin(yaw)
    best = float("inf")
    for side in (-1, 1):
        x = side * (C + 0.5)
        # Project onto both pairs of face normals.
        u, v = x * k + z * s, x * s - z * k
        if (abs(x) <= width + a * k + b * abs(s)
                and abs(z) <= depth + a * abs(s) + b * k
                and abs(u) <= a + width * k + depth * abs(s)
                and abs(v) <= b + width * abs(s) + depth * k):
            return -parcel - wall
        # For separated polygons, a closest pair includes a vertex.
        for i, j in DIRECTIONS:
            px = abs(i * a * k + j * b * s - x) - width
            pz = abs(z - i * a * s + j * b * k) - depth
            wu = abs(u + i * width * k - j * depth * s) - a
            wv = abs(v + i * width * s + j * depth * k) - b
            best = min(best, hypot(max(px, 0), max(pz, 0)), hypot(max(wu, 0), max(wv, 0)))
    return best - parcel - wall


def touches(path, t, dt=0.0, profile="zero", adaptive=False):
    yaw = path.angle(t)
    change = max(abs(path.angle(t + d) - yaw) for d in (-dt, dt))
    arc = 2 * R * sin(change / 2)
    a = A + arc + abs(sin(yaw)) * path.speed * dt
    b = B + arc + abs(cos(yaw)) * path.speed * dt
    parcel = wall = 0.0
    if profile in ("parcel", "both"):
        parcel = min(0.016 if adaptive else 0.04, 0.08 * min(a, b, 0.5))
    if profile == "both":
        wall = 0.08 * path.h
    gap = separation(path.speed * t, yaw, a, b, path.h, parcel, wall)
    return gap <= (0.001 if profile == "query" else 0.0)


def search(path, profile):
    """Independent traversal with integer half-step indices on a 512-part clock."""
    stack = [(i * 512 + 256, 256) for i in range(15, -17, -1)]
    calls, unresolved = 0, False
    while stack:
        i, half = stack.pop()
        t = path.time(i, 512)
        calls += 1
        if not touches(path, t, half / 30720, profile, adaptive=True):
            continue
        calls += 1
        if touches(path, t, profile=profile):
            return ["hit", calls, i]
        if half == 1:
            unresolved = True
            continue
        half //= 2
        stack.extend(((i + half, half), (i - half, half)))
    return ["refine" if unresolved else "clear", calls, None]
