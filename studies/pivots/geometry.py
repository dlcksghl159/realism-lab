"""Vectors and rigid poses. The right operand acts first on a column vector."""

from math import atan2, cos, degrees, hypot, radians, sin
from typing import NamedTuple


def scale(v, s):
    return tuple(x * s for x in v)


def add(a, b):
    return tuple(x + y for x, y in zip(a, b, strict=True))


def sub(a, b):
    return tuple(x - y for x, y in zip(a, b, strict=True))


def dot(a, b):
    return sum(x * y for x, y in zip(a, b, strict=True))


def unit(v):
    return scale(v, 1 / hypot(*v))


def cross(a, b):
    x, y, z = a
    u, v, w = b
    return y * w - z * v, z * u - x * w, x * v - y * u


def transpose(m):
    return tuple(zip(*m, strict=True))


def apply(m, v):
    return tuple(dot(row, v) for row in m)


def product(a, b):
    cols = transpose(b)
    return tuple(tuple(dot(row, col) for col in cols) for row in a)


def yaw(angle):
    # Positive look to the right, starting down -Z.
    c, s = cos(radians(angle)), sin(radians(angle))
    return ((c, 0, -s), (0, 1, 0), (s, 0, c))


def roll(angle):
    c, s = cos(radians(angle)), sin(radians(angle))
    return ((c, -s, 0), (s, c, 0), (0, 0, 1))


class Pose(NamedTuple):
    p: tuple = (0, 0, 0)
    r: tuple = ((1, 0, 0), (0, 1, 0), (0, 0, 1))

    def __matmul__(self, other):
        return Pose(add(self.p, apply(self.r, other.p)), product(self.r, other.r))

    def inverse(self):
        r = transpose(self.r)
        return Pose(scale(apply(r, self.p), -1), r)


def angular_gap(a, b):
    """Geodesic distance between two rigid orientations in degrees."""
    m = product(transpose(a), b)
    trace = m[0][0] + m[1][1] + m[2][2]
    skew = m[1][0] - m[0][1], m[0][2] - m[2][0], m[2][1] - m[1][2]
    return degrees(atan2(hypot(*skew), trace - 1))
