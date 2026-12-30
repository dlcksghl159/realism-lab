"""Reserved transfer. A drone inspects a banked roof at a fixed clearance."""

from math import cos, hypot, radians, sin
from geometry import add, cross, dot, scale, unit

LIMIT = 0.001  # dimensionless magnitude of the tangent part of a unit bearing
UP = (0, 1, 0)


def left(n, look, rule):
    axis = {"world": UP, "flipped": scale(n, -1)}.get(rule, n)
    d = cross(axis, look)
    if hypot(*d) < LIMIT:
        return (0, 0, 0)
    return d if rule == "raw" else unit(d)


def cases():
    for bank in (0, -30, 30):
        a = radians(bank)
        n = (-sin(a), cos(a), 0)
        right = (cos(a), sin(a), 0)
        for yaw in (0, 35, 90):
            h = radians(yaw)
            f = add(scale(right, sin(h)), (0, 0, -cos(h)))
            expected = add(scale(right, -cos(h)), (0, 0, -sin(h)))
            for pitch in (0, 75, 89.99, 90):
                angle = radians(pitch)
                look = add(scale(f, cos(angle)), scale(n, sin(angle)))
                for rule in ("roof", "world", "flipped", "raw"):
                    d = left(n, look, rule)
                    yield {
                        "bank": bank,
                        "yaw": yaw,
                        "pitch": pitch,
                        "rule": rule,
                        "defined": int(abs(cos(angle)) >= LIMIT),
                        "travel": hypot(*d),
                        "out": dot(d, n),
                        "left": dot(d, expected),
                    }
