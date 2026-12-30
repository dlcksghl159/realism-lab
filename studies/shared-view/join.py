"""Two parallel views with a straight join. All arguments are in final pixels.

The split passes through (0,0). `delta` is half of A minus B for a constant
depth or scroll layer. `normal` points from A's portion of the window to B's.
See math.md for the hypotheses. This module does not draw or manage cameras.
"""

from dataclasses import dataclass
from math import copysign, dist, hypot, isclose, isfinite, sqrt
from typing import NamedTuple

Point = tuple[float, float]


def dot(a: Point, b: Point) -> float:
    return a[0] * b[0] + a[1] * b[1]


def move(a: Point, vector: Point, scale: float) -> Point:
    return a[0] + scale * vector[0], a[1] + scale * vector[1]


def bisect_level(fn, level, a, b):
    """Invert a monotone branch including both ends. Return None outside it."""
    first, last = fn(a), fn(b)
    if first > last:
        a, b, first, last = b, a, last, first
    if level < first or level > last:
        return None
    if level == first:
        return a
    if level == last:
        return b
    for _ in range(55):
        mid = (a + b) * 0.5
        value = fn(mid)
        if value == level:
            return mid
        if value < level:
            a = mid
        else:
            b = mid
    return (a + b) * 0.5


class FlatInterval(ValueError):
    """An interval maps to this level, so finite enumeration is impossible."""


class Mark(NamedTuple):
    position: Point
    weight: float = 1.0


@dataclass(frozen=True, slots=True)
class Rule:
    kind: str
    half: float = 0

    def __post_init__(self):
        if self.kind in ("A", "B", "cut"):
            if self.half != 0:
                raise ValueError("unexpected strip width")
        elif self.kind in ("fade", "linear", "cubic", "eased"):
            if self.half <= 0 or not isfinite(self.half):
                raise ValueError("expected a positive finite half-width")
        else:
            raise ValueError("unknown view rule")

    @property
    def name(self):
        return f"{self.kind}{self.half:g}" if self.half else self.kind

    @property
    def ramp(self):
        return self.kind in ("linear", "cubic", "eased")

    @property
    def gain(self):
        if not self.ramp:
            raise ValueError("derivative test requires a continuous camera path")
        if self.kind == "eased":
            return 6 / 5
        return 1.0 if self.kind == "linear" else 1.5

    def weight(self, x: float) -> float:
        """Signed. -1 is camera A, +1 is B. For a fade this controls color only."""
        if self.kind == "A":
            return -1.0
        if self.kind == "B":
            return 1.0
        if self.kind == "cut":
            return -1.0 if x < 0 else 1.0
        u = max(-1.0, min(1.0, x / self.half))
        if self.kind == "eased":
            # Fixed-width follow-up. A linear center with quadratic ends.
            return 6 * u / 5 if abs(u) <= 2 / 3 else copysign(1 - 9 * (1 - abs(u)) ** 2 / 5, u)
        return u if self.kind == "linear" else u * (3.0 - u * u) * 0.5


@dataclass(frozen=True, slots=True)
class Join:
    rule: Rule
    delta: Point
    normal: Point = (1.0, 0.0)

    def __post_init__(self):
        if not isfinite(hypot(*self.delta)):
            raise ValueError("finite shift required")
        if not isclose(hypot(*self.normal), 1.0, rel_tol=1e-12):
            raise ValueError("use a unit normal")

    @classmethod
    def endpoints(cls, rule: Rule, a: Point, b: Point, normal: Point = (1.0, 0.0)):
        """Use two full-window projections with a common origin on the seam."""
        return cls(rule, ((a[0] - b[0]) / 2, (a[1] - b[1]) / 2), normal)

    @property
    def d(self):
        return dot(self.delta, self.normal)

    @property
    def min_slope(self):
        """Minimum backward normal derivative, including one-sided slopes."""
        return 1.0 + min(0.0, self.d * self.rule.gain / self.rule.half)

    @property
    def deformation(self):
        """Maximum operator norm of the backward Jacobian minus identity."""
        return hypot(*self.delta) * self.rule.gain / self.rule.half

    def chart(self, pixel: Point) -> Point:
        """Backward map. Which midpoint-chart position does this pixel read?"""
        if self.rule.kind == "fade":
            raise ValueError("a color blend can read two different positions")
        if not all(map(isfinite, pixel)):
            raise ValueError("finite position required")
        return move(pixel, self.delta, self.rule.weight(dot(pixel, self.normal)))

    def axis(self, x: float) -> float:
        if self.rule.kind == "fade":
            raise ValueError("a color blend has no single sampling axis")
        return x + self.d * self.rule.weight(x)

    def breaks(self):
        """Normal coordinates where the camera ramp changes monotonicity or ends."""
        w = self.rule.half
        if self.rule.kind == "cubic" and self.min_slope < 0:
            turn = w * sqrt(1.0 + 2 * w / (3 * self.d))
            return -w, -turn, turn, w
        if self.rule.kind == "eased" and self.min_slope < 0:
            turn = w * (1 + 5 * w / (18 * self.d))
            return -w, -turn, turn, w
        return -w, w

    def roots(self, q: float):
        """All distinct normal coordinates for a varying camera, even in folds."""
        if not self.rule.ramp:
            raise ValueError("use contributions() for cuts and color mixtures")
        if not isfinite(q):
            raise ValueError("finite position required")
        if self.rule.kind in ("linear", "eased") and self.min_slope == 0 and q == 0:
            raise FlatInterval("a continuous interval maps to one normal coordinate")
        limit = max(self.rule.half, abs(q) + abs(self.d)) + 1.0
        edges = (-limit, *self.breaks(), limit)
        # Include turning points exactly once, even if two pieces share a root.
        values = (bisect_level(self.axis, q, a, b) for a, b in zip(edges, edges[1:]))
        return tuple(sorted({v for v in values if v is not None}))

    def contributions(self, point: Point) -> tuple[Mark, ...]:
        """Count supports before sampling. No viewport clipping or occlusion."""
        if not all(map(isfinite, point)):
            raise ValueError("finite position required")
        if self.rule.ramp:
            return tuple(
                Mark(move(point, self.delta, -self.rule.weight(x)))
                for x in self.roots(dot(point, self.normal))
            )
        a = move(point, self.delta, 1)
        b = move(point, self.delta, -1)
        if a == b:
            return (Mark(a),)
        # Color weight is evaluated WHERE each endpoint appears.
        wa = (1.0 - self.rule.weight(dot(a, self.normal))) * 0.5
        wb = (1.0 + self.rule.weight(dot(b, self.normal))) * 0.5
        return tuple(Mark(p, w) for p, w in ((a, wa), (b, wb)) if w > 0)

    def pin(self, point: Point, budget=0.5) -> Point:
        """Place one HUD center on a layer satisfying the chosen derivative bound.

        Refuse a failed check. The caller decides how to change the view or cue.
        """
        if not 0 <= budget < 1 or not self.rule.ramp:
            raise ValueError("a continuous camera and a budget in [0,1) are required")
        if self.deformation > budget:
            raise ValueError("outside the requested distortion budget")
        if not all(map(isfinite, point)):
            raise ValueError("finite position required")
        q = dot(point, self.normal)
        r = abs(self.d)
        # Monotone. The answer lies within |d| of q. A small margin avoids
        # relying on cancellation when q and d have very different magnitudes.
        x = bisect_level(self.axis, q, q - r - 1.0, q + r + 1.0)
        if x is None:
            raise ArithmeticError("could not bracket this projection")
        pixel = move(point, self.delta, -self.rule.weight(x))
        if dist(self.chart(pixel), point) > 1e-7:
            raise ArithmeticError("HUD inversion failed")
        return pixel
