"""Prescribed parallel lenses, flat layers and independent whole-image checks."""

from dataclasses import dataclass
from fractions import Fraction
from itertools import product

from join import Join, Rule

# Relative to screen center. All endpoints land well inside a 960 x 540 frame.
FOCAL = 480
SCROLL = 160
DEPTHS = (2, 3, 6)
LANES = {2: -90, 3: 0, 6: 90}
POINTS = range(-80, 81)
SOURCES = (Rule("A"), Rule("B"))
CUT = Rule("cut")
FADE = Rule("fade", 30)
NARROW = (Rule("linear", 30), Rule("cubic", 30))
BOUNDED = (Rule("linear", 48), Rule("cubic", 72))
RULES = (*SOURCES, CUT, FADE, NARROW[0], BOUNDED[0], NARROW[1], BOUNDED[1])
DISCRETE = tuple(r for r in RULES if r != FADE)
OFFSETS = (0, 15, 30, 45)  # cm from the center camera
EXTRA_DEPTHS = (2, 3, 4, 6, 12)
NORMALS = ((1, 0), (0.8, 0.6), (0, 1), (-0.8, 0.6), (-1, 0))
WIDTHS = (12, 24, 30, 36, 48, 72)


@dataclass(frozen=True, slots=True)
class Fixture:
    z: int
    anchor: int = 3
    cm: int = 30

    @property
    def delta(self) -> Fraction:
        # All tested displacements are integer pixels for the stationary cases.
        # Motion uses 0.8 px increments, so preserve a rational until conversion.
        return Fraction(self.cm, 100) * (Fraction(FOCAL, self.z) - Fraction(FOCAL, self.anchor))

    @property
    def flat_delta(self):
        scroll = Fraction(self.cm * SCROLL, 100)
        return scroll * (Fraction(3, self.z) - Fraction(3, self.anchor))

    def join(self, rule, normal=(1, 0)):
        return Join(rule, (float(self.delta), 0.0), normal)

    def endpoint_3d(self, point, side):
        x, y = point
        position = (x * self.z / FOCAL, y * self.z / FOCAL, self.z)
        eye = side * self.cm / 100
        offset = eye * FOCAL / self.anchor
        return (
            (position[0] - eye) * FOCAL / position[2] + offset,
            position[1] * FOCAL / position[2],
        )

    def hit_3d(self, pixel, side):
        """Return the midpoint projection of the world point hit by this ray."""
        x, y = pixel
        origin = side * self.cm / 100
        shift = origin * FOCAL / self.anchor
        direction = ((x - shift) / FOCAL, y / FOCAL, 1.0)
        t = self.z / direction[2]
        world = origin + direction[0] * t, direction[1] * t
        return world[0] * FOCAL / self.z, world[1] * FOCAL / self.z

    def endpoint_2d(self, point, side):
        x, y = point
        scroll = side * self.cm * SCROLL / 100
        layer = 3 / self.z
        pin = 3 / self.anchor
        return (x - scroll * layer) + scroll * pin, y

    def hit_2d(self, pixel, side):
        x, y = pixel
        scroll = side * self.cm * SCROLL / 100
        layer = 3 / self.z
        pin = 3 / self.anchor
        return (x - scroll * pin) + scroll * layer, y


def span(z):
    return ((q, LANES[z]) for q in POINTS)


def moving(z):
    for index in range(61):
        yield Fixture(z, cm=min(index, 60 - index))


def stress():
    for cm, anchor, z, normal in product(OFFSETS, DEPTHS, EXTRA_DEPTHS, NORMALS):
        yield Fixture(z, anchor, cm), normal


def required_shift(anchor, cm, layers=EXTRA_DEPTHS):
    return max(abs(Fixture(z, anchor, cm).delta) for z in layers)


def halfwidth(kind, shift):
    """At most 0.5 operator-norm change. Use 12 px in the zero-baseline control."""
    return max(12, 2 * Rule(kind, 1).gain * float(shift))


def recipients():
    """One role can request a copy, or both may require independent copies."""
    for sides in ("AB", "BA"):
        for needed in ("A", "B", "AB"):
            eligible = [owner for owner in sides if owner in needed]
            yield (
                sides,
                needed,
                {
                    "every": sides,
                    "first": eligible[0],
                    "by_side": "".join(sides["AB".index(owner)] for owner in needed),
                    "by_player": "".join(eligible),
                },
            )
