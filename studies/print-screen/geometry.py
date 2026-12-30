"""Integer pixel-centre sampling on a sprite and a pinhole camera's tilted plane."""

from dataclasses import dataclass
from fractions import Fraction
from itertools import product

from motif import WIDTH, HEIGHT

FRAME = (240, 160)
FOCAL = 240
DEPTHS = (240, 360, 480, 720)
TILTS = (-3, 0, 3)  # five times sin(yaw), with positive cosine


def sprite(art, du, dv):
    """Support samples for a camera panning right and down."""
    x0 = (FRAME[0] - WIDTH) // 2 - du
    y0 = (FRAME[1] - HEIGHT) // 2 - dv
    for j, row in enumerate(art):
        for i, ink in enumerate(row):
            if ink != ".":
                yield x0 + i, y0 + j, i, j


@dataclass(frozen=True)
class Card:
    """Centre (0,0,z), axes (c/5,0,s/5) and (0,1,0). Camera at (k/2,0,0)."""

    z: int
    s: int
    k: int

    @property
    def c(self):
        return 5 if self.s == 0 else 4

    def project(self, u, v):
        """Project continuous texture coordinates. Used to check the inverse."""
        a = Fraction(u - WIDTH // 2, 5)
        b = v - HEIGHT // 2
        z = self.z + self.s * a
        return (
            FRAME[0] // 2 + FOCAL * (self.c * a - Fraction(self.k, 2)) / z,
            FRAME[1] // 2 + FOCAL * b / z,
        )

    def corners(self):
        return [self.project(i, j) for i, j in product((0, WIDTH), (0, HEIGHT))]

    def samples(self, art):
        """Inverse projection. Floor the texture coordinates exactly, even at ties."""
        for x in range(FRAME[0]):
            a = 2 * x + 1 - FRAME[0]
            d = 2 * FOCAL * self.c - a * self.s
            i = WIDTH // 2 + 5 * (FOCAL * self.k + a * self.z) // d
            if not 0 <= i < WIDTH:
                continue
            numerator = 2 * self.c * self.z + self.s * self.k
            for y in range(FRAME[1]):
                b = 2 * y + 1 - FRAME[1]
                j = HEIGHT // 2 + (b * numerator) // (2 * d)
                if 0 <= j < HEIGHT and art[j][i] != ".":
                    yield x, y, i, j

    def address(self, x, y):
        """Independent ray-plane intersection with exact fractions."""
        a = Fraction(2 * x + 1 - FRAME[0], 2 * FOCAL)
        b = Fraction(2 * y + 1 - FRAME[1], 2 * FOCAL)
        shift = Fraction(self.k, 2)
        depth = (self.z * self.c + self.s * shift) / (self.c - self.s * a)
        u = WIDTH // 2 + 5 * (shift + depth * a) / self.c
        v = HEIGHT // 2 + depth * b
        return u // 1, v // 1


def cards():
    """All camera poses, grouped by depth and tilt."""
    for z, s in product(DEPTHS, TILTS):
        label = {-3: "minus", 0: "flat", 3: "plus"}[s]
        yield f"{label}-{z}", [Card(z, s, k) for k in range(24)]
