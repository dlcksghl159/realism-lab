"""Fixed camera grid and planar foreground masks. Standard library only."""

from itertools import product
from pathlib import Path
import math

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
ART = ROOT / "examples/harbor/art"
ACTORS = ("Skipper", "Lifeboat", "Battery")
YAW = tuple(range(0, 360, 45))
ELEVATION = (-15, 10, 35)
FIT = tuple(product(YAW, ELEVATION, (2.5,)))
TEST = tuple(
    ((a + offset) % 360, b, d)
    for a, offset, b, d in product(YAW, (-20, 20), (-28, -2, 22, 48), (1.5, 4.0))
)
LEVELS = tuple((i + 0.5) / 40 for i in range(40))
FAMILIES = ("Door", "Rising edge", "Slant", "Centre slit", "Rails", "Lattice")
METHODS = ("Chest", "Spine", "Grid", "Front", "Bank", "Refit")
BUDGET = (1, 9, 9, 9, 9, 9)
GRID = tuple(((u + 0.5) / 3, (v + 0.5) / 3) for u, v in product(range(3), repeat=2))


def closest(yaw, elevation):
    yaw = min(YAW, key=lambda a: abs((a - yaw + 180) % 360 - 180))
    tilt = min(ELEVATION, key=lambda v: abs(v - elevation))
    return yaw, tilt


def code(yaw, elevation):
    return f"{yaw}/{elevation}"


def levels(u, v):
    rails = (4 * u + 0.137) % 1
    return (
        u,
        v,
        0.6 * u + 0.4 * v,
        abs(2 * u - 1),
        rails,
        max(rails, (3 * v + 0.37) % 1),
    )


def axes(yaw, pitch):
    a, b = map(math.radians, (yaw, pitch))
    s, c, t, d = math.sin(a), math.cos(a), math.sin(b), math.cos(b)
    right = (c, 0, s)
    up = (-t * s, d, t * c)
    forward = (-s * d, -t, c * d)
    return right, up, forward
