"""A velocity ramp, a moving camera target and a separate hard screen window.

Seconds, metres and pixels. Use local coordinates and ordinary gameplay scales.
Each call spans one known segment. The caller owns input changes and collisions.
"""

from dataclasses import dataclass
from math import exp, expm1, hypot, isfinite


@dataclass(frozen=True)
class Axis:
    x: float = 0.0  # actor position
    v: float = 0.0  # actor velocity
    c: float = 0.0  # camera position


def moments(z):
    """Weights of initial speed and acceleration in the filtered gap."""
    if z == 0:
        return 1.0, 0.5
    first = -expm1(-z) / z
    if z < 0.001:
        # Avoid losing the small difference between first and 1.
        second = 0.5 + z * (-1 / 6 + z * (1 / 24 + z * (-1 / 120 + z / 720)))
    else:
        second = (1 - first) / z
    return first, second


def segment(s: Axis, a: float, h: float, k: float, lead: float = 0.0) -> Axis:
    """Constant acceleration. Camera velocity is k * (x + lead * v - c)."""
    if h == 0:
        return s
    f, g = moments(k * h)
    x = s.x + h * (s.v + 0.5 * h * a)
    gap = exp(-k * h) * (s.x - s.c) + (1 - k * lead) * h * (s.v * f + h * a * g)
    return Axis(x, s.v + h * a, x - gap)


def drive(axes, goal, h, limit, k, lead=0.0):
    """Approach a held velocity vector under one acceleration limit, then coast."""
    if not axes or len(axes) != len(goal):
        raise ValueError("Supply one velocity goal per axis")
    values = [h, limit, k, lead, *goal]
    for s in axes:
        values.extend((s.x, s.v, s.c))
    if not all(map(isfinite, values)) or min(h, lead) < 0 or min(limit, k) <= 0:
        raise ValueError("Use finite inputs, positive limit and rate, nonnegative times")
    delta = [u - s.v for s, u in zip(axes, goal)]
    reach = hypot(*delta) / limit
    ramp = min(h, reach)
    result = []
    for s, dv, u in zip(axes, delta, goal):
        if reach:
            s = segment(s, dv / reach, ramp, k, lead)
        if reach <= h:
            # Pin a reached goal to avoid accumulating a residual velocity.
            s = segment(Axis(s.x, u, s.c), 0.0, h - ramp, k, lead)
        result.append(s)
    return tuple(result)


def chord(camera, x0, x1, h, k):
    """Follow the line between two resolved positions, with no lead."""
    if h == 0:
        return camera
    first, _ = moments(k * h)
    return x1 - (exp(-k * h) * (x0 - camera) + first * (x1 - x0))


@dataclass(frozen=True)
class Curve:
    """A quadratic in elapsed seconds, described by its value and derivatives."""

    x: float
    v: float = 0.0
    a: float = 0.0

    def at(self, t):
        return self.x + t * (self.v + t * self.a / 2)

    def after(self, t):
        return Curve(self.at(t), self.v + t * self.a, self.a)


def window(eye, x: Curve, unit: Curve, h, left, right):
    """Translate one eye axis minimally to keep left <= (x - eye) / unit <= right.

    unit is positive metres per pixel, e.g. depth divided by focal length.
    Check clipping, obstructions and the rest of the projection separately.
    """
    values = (eye, x.x, x.v, x.a, unit.x, unit.v, unit.a, h, left, right)
    if not all(map(isfinite, values)) or h < 0 or left > right:
        raise ValueError("Check the interval and screen bounds")
    times = {0.0, h}
    if unit.a:
        times.add(min(h, max(0.0, -unit.v / unit.a)))
    for edge in (left, right):
        # Each allowed eye boundary is x(t) - edge * unit(t).
        a = x.a - edge * unit.a
        if a:
            t = -(x.v - edge * unit.v) / a
            if 0 < t < h:
                times.add(t)
    for t in sorted(times):
        p, scale = x.at(t), unit.at(t)
        if scale <= 0:
            raise ValueError("Metres per pixel must stay positive throughout")
        eye = min(p - left * scale, max(p - right * scale, eye))
    return eye
