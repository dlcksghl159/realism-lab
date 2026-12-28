"""Screen-space tests for the predeclared orbit. Coordinates are in the projected crop."""

from itertools import product

ANGLES = ((6, 2.0), (28, 3.3))
FREQUENCIES = (2.75, 4.5, 6.25, 8.0)
PHASES = tuple((i + 0.5) / 32 for i in range(32))
SWEEP = tuple(product(FREQUENCIES, PHASES))
NAMES = ("Vertical", "Horizontal", "Slot", "Sloped slot", "Rail", "Mesh")
METHODS = ("Grid", "Bank", "Spread", "Blend")


def masks(u, v):
    return (
        u < 0.42,
        v < 0.55,
        abs(u - 0.5) < 0.17,
        abs(0.8 * u + 0.2 * v - 0.5) < 0.12,
        (5.25 * u + 0.273) % 1 < 0.54,
        (((3.6 * u + 0.35) % 1 < 0.67) & ((3.4 * v + 0.27) % 1 < 0.67)),
    )


def phase(u, k, p):
    return (k * u + p) % 1 < 0.54
