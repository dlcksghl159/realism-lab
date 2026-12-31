"""Directional moments for the planned game illustration, in metres and seconds."""
from math import cos, exp, fsum, isclose, radians, sqrt, tau
from typing import NamedTuple

G = 9.81


def projection(alpha1, archived_r1, bearing):
    # Buoys report the bearing the wave came from. We need where it goes.
    if archived_r1 == 0:
        return 0.0
    return -0.01 * archived_r1 * cos(radians(alpha1 - bearing))


def square_projection(alpha2, archived_r2, bearing):
    if archived_r2 == 0:
        return 0.5
    return 0.5 * (1 + 0.01 * archived_r2 * cos(radians(2 * (alpha2 - bearing))))


class Band(NamedTuple):
    f: float
    energy: float
    omega: float
    k: float
    m: float
    n: float | None


def band(f, energy, m, n):
    omega = tau * f
    return Band(f, energy, omega, omega**2 / G, m, n)


def weight(b):
    return b.energy * b.omega * b.k


def components(bands, sigma, speed):
    """Return the filtered height scale, signed numerator and positive divisor."""
    powers = [exp(-(sigma * b.k)**2) for b in bands]
    height = 4 * sqrt(fsum(b.energy * p for b, p in zip(bands, powers)))
    divisor = fsum(weight(b) * p for b, p in zip(bands, powers))
    still = fsum(weight(b) * p * b.m for b, p in zip(bands, powers))
    correction = 0.0
    if speed:
        correction = speed * fsum(b.energy * p * b.k**2 * b.n for b, p in zip(bands, powers))
    return height, still - correction, divisor


def grouped(bands, split):
    """One or two motion-weighted first moments shared across frequencies."""
    groups = {}
    for b in bands:
        groups.setdefault(split and b.f > 0.125, []).append(b)
    result = []
    for members in groups.values():
        net = fsum(weight(b) for b in members)
        mean = fsum(weight(b) * b.m for b in members) / net
        result.extend(b._replace(m=mean, n=None) for b in members)
    if not isclose(components(bands, 0, 0)[1], components(result, 0, 0)[1],
                   rel_tol=1e-11, abs_tol=1e-12):
        raise ValueError("Grouping changed unfiltered motion")
    return result


def sign(x, margin=0.1):
    if x >= margin:
        return "R"
    if x <= -margin:
        return "L"
    return "."
