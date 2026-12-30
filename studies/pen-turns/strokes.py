"""A stylus on a static plane. All distances precede rasterization.

Coordinates are complex pairs (horizontal, up). A view turns the board about
its vertical axis. Times are seconds. Public entry points are Stroke.sample()
and Stroke.ink(), both on a one-second chart. Requires only Python 3.10+.
"""

from bisect import bisect_right
from dataclasses import dataclass
from functools import lru_cache
from math import atan2, ceil, cos, exp, expm1, fsum, log, pi, radians, sin, sqrt, tau

SCALE = 480.0  # px/m in the center plane
DEPTH = 1.40  # m
TOL = 0.5  # px, engineering target for the drawn centerline
TICKS = 48000  # timeline ticks per second for the event example
PROBE = 0.0025  # px, upper limit on the numerical error bracket
A, B = 0.60, 0.17
G = log(5) / (3 * pi)
RATES = (24, 30, 60)


def require(ok, why):
    if not ok:
        raise ValueError(why)


def cross(a, b):
    return a.real * b.imag - a.imag * b.real


def distance(point, a, b):
    """Euclidean distance to the finite segment, including the coincident case."""
    d = b - a
    if not d:
        return abs(point - a)
    f = ((point - a) / d).real
    return abs(point - a - max(0, min(1, f)) * d)


def invert(fn, value, lo, hi, iterations=48):
    for _ in range(iterations):
        mid = (lo + hi) / 2
        if fn(mid) < value:
            lo = mid
        else:
            hi = mid
    return (lo + hi) / 2


class Integral:
    """Normalized time from a positive density, tabulated by Simpson's rule."""

    def __init__(self, density, span, n):
        self.span = span
        self.n = n
        h = span / n
        self.knots = [0.0]
        self.coeff = []
        a = density(0.0)
        for i in range(n):
            m = density((i + 0.5) * h)
            b = density((i + 1) * h)
            # Quadratic density on a unit cell in Bernstein form. Requiring
            # positive controls ensures strict monotonicity of its integral.
            control = 2 * m - (a + b) / 2
            require(min(a, b, control) > 0, f"split stroke or refine time cell {i}")
            self.coeff.append((a * h, (control - a) * h, (a + b - 2 * control) * h / 3))
            self.knots.append(self.knots[-1] + (a + 4 * m + b) * (h / 6))
            a = b
        self.mass = self.knots[-1]

    def part(self, i, f):
        a, b, c = self.coeff[i]
        return f * (a + f * (b + f * c))

    def at(self, q):
        require(0 <= q <= self.span, "parameter outside stroke")
        u = self.n * (q / self.span)
        i = min(self.n - 1, int(u))
        return (self.knots[i] + self.part(i, u - i)) / self.mass

    def parameter(self, t):
        require(0 <= t <= 1, "time outside stroke")
        if t == 0 or t == 1:
            return t * self.span
        target = t * self.mass
        i = min(self.n - 1, bisect_right(self.knots, target) - 1)
        f = invert(lambda u: self.part(i, u), target - self.knots[i], 0, 1, 39)
        return (i + f) * (self.span / self.n)


@dataclass(frozen=True)
class View:
    yaw: float
    perspective: bool

    @property
    def stretch(self):
        return cos(radians(self.yaw))

    @property
    def slope(self):
        return sin(radians(self.yaw)) / DEPTH if self.perspective else 0


VIEWS = {
    "flat": View(0, False),
    "ortho": View(60, False),
    "far": View(60, True),
    "near": View(-60, True),
    "tilt": View(-43, True),
    "rake": View(75, True),
    "back": View(-75, True),
}
BOARDS = {"oval": ("flat", "ortho", "far", "near"), "spiral": ("flat", "tilt")}


def panel(shape, q):
    """Point, first derivative and second derivative with respect to angle q."""
    if shape == "oval":
        p = complex(A * cos(q), B * sin(q))
        return p, complex(-A * sin(q), B * cos(q)), -p
    if shape == "spiral":
        p = 0.12 * exp(G * q) * complex(cos(q + 0.57), sin(q + 0.57))
        return p, p * (G + 1j), p * (G + 1j) ** 2
    raise ValueError("unknown shape")


class Stroke:
    def __init__(self, shape="oval", view="flat", divisions=4096):
        require(shape in BOARDS and view in VIEWS, "unknown stroke or camera")
        require(isinstance(divisions, int) and divisions > 0, "expected positive divisions")
        self.shape = shape
        self.view = view
        self.span = tau if shape == "oval" else 3 * pi
        self.c = VIEWS[view].stretch
        self.h = VIEWS[view].slope
        self.n = divisions
        self.clocks = {}
        r = A * abs(self.h)
        require(self.c > 0 and r < 1, "projection degeneracy")
        g = G if shape == "spiral" else 0
        # Upper bound on |screen''(q)| over the whole path, in px/rad^2.
        self.bound = SCALE * A * (1 + g * g) * (1 + r) / (1 - r) ** 3

    def point(self, q):
        if self.shape == "oval":
            x, y = A * cos(q), B * sin(q)
        else:
            r = 0.12 * exp(G * q)
            x, y = r * cos(q + 0.57), r * sin(q + 0.57)
        return SCALE * complex(self.c * x, y) / (1 + self.h * x)

    def projected(self, q):
        """Explicit differentiation of Z times the image point."""
        p, d, dd = panel(self.shape, q)
        z, dz, ddz = 1 + self.h * p.real, self.h * d.real, self.h * dd.real

        def linear(a):
            return SCALE * complex(self.c * a.real, a.imag)

        y = linear(p) / z
        dy = (linear(d) - y * dz) / z
        ddy = (linear(dd) - y * ddz - 2 * dy * dz) / z
        return y, dy, ddy

    def density(self, rule, q):
        if rule == "distance":
            return abs(self.projected(q)[1])
        if rule == "screen":
            _, d, dd = self.projected(q)
        elif rule in ("panel", "steeper"):
            _, d, dd = panel(self.shape, q)
        else:
            raise ValueError("unknown timing rule")
        affine = abs(cross(d, dd)) ** (1 / 3)
        return affine if rule != "steeper" else affine * affine / abs(d)

    def clock(self, rule):
        if rule not in self.clocks:
            self.clocks[rule] = Integral(lambda q: self.density(rule, q), self.span, self.n)
        return self.clocks[rule]

    def sample(self, t, rule="panel"):
        """Return the parameter, board position in meters and screen position in px."""
        q = self.clock(rule).parameter(t)
        return q, panel(self.shape, q)[0], self.point(q)

    def ink(self, lo, hi, tol=TOL):
        """Extra line points, including both ends. Pass angles, not times."""
        require(0 <= lo <= hi <= self.span and tol > 0, "invalid parameter interval or budget")
        if hi == lo:
            return [self.point(lo)]
        return [self.point(q) for q in split(lo, hi, self.bound, tol)]


def split(lo, hi, bound, tol):
    require(lo <= hi and tol > 0, "invalid stroke interval or tolerance")
    count = max(1, ceil((hi - lo) * sqrt(bound / (8 * tol))))
    return [lo] + [lo + (hi - lo) * j / count for j in range(1, count)] + [hi]


def update_times(rate, phase, skip, target=50):
    """Quarter-frame offset, optional skipped update nearest target/100 seconds."""
    ticks = list(range(phase or 4, 4 * rate, 4))
    if skip:
        # Integer distances preserve the declared earlier tie break.
        ticks.remove(min(ticks, key=lambda k: abs(100 * k - target * 4 * rate)))
    return [0.0] + [k / (4 * rate) for k in ticks] + [1.0]


def crossed(markers, start, end):
    """Indices due in (start, end] on a forward timeline of integer ticks."""
    require(type(start) is int and type(end) is int and start <= end, "expected forward ticks")
    require(all(type(x) is int for x in markers), "expected integer markers")
    require(all(a <= b for a, b in zip(markers, markers[1:])), "markers out of order")
    return range(bisect_right(markers, start), bisect_right(markers, end))


@lru_cache(maxsize=2048)
def bracket(point, lo, hi, bound, tol=PROBE):
    """Lower and upper bounds on the largest point-to-chord distance."""
    n = max(1, ceil((hi - lo) * sqrt(bound / (8 * tol))))
    a, b = point(lo), point(hi)
    worst = 0.0
    for i in range(1, n):
        p = point(lo + (hi - lo) * i / n)
        worst = max(worst, distance(p, a, b))
    direct = bound * (hi - lo) ** 2 / 8
    return worst, min(direct, worst + direct / n**2)


def sample_quality(point, params, bound):
    """One chord per update and a separate vertex count with a geometric budget."""
    peak = upper = step = limit = 0.0
    failed = uncertain = segments = 0
    for a, b in zip(params, params[1:]):
        lo, hi = bracket(point, a, b, bound)
        step = max(step, abs(point(b) - point(a)))
        peak, upper = max(peak, lo), max(upper, hi)
        failed += int(lo > TOL)
        uncertain += int(lo <= TOL < hi)
        knots = split(a, b, bound, TOL)
        segments += len(knots) - 1
        for left, right in zip(knots, knots[1:]):
            limit = max(limit, bound * (right - left) ** 2 / 8)
    return len(params) - 1, step, peak, upper, failed, uncertain, segments, limit


def fit(job, clock, n, phase):
    """Diagnostic on a closed path. beta is minus the log-log slope."""
    params = [clock.parameter((i + phase / 4) / n) for i in range(n)]
    points = [job.point(q) for q in params]
    xs, ys = [], []
    for i, p in enumerate(points):
        before, after = points[i - 1], points[(i + 1) % n]
        v = (after - before) * (n / 2)
        a = (after + before - 2 * p) * n**2
        xs.append(log(abs(cross(v, a)) / abs(v) ** 3))
        ys.append(log(abs(v)))
    xbar, ybar = fsum(xs) / n, fsum(ys) / n
    sxx = fsum((x - xbar) ** 2 for x in xs)
    syy = fsum((y - ybar) ** 2 for y in ys)
    sxy = fsum((x - xbar) * (y - ybar) for x, y in zip(xs, ys))
    beta = -sxy / sxx if sxx > 1e-18 else None
    r2 = sxy**2 / (sxx * syy) if min(sxx, syy) > 1e-18 else None
    end = params[1:] + [params[0] + tau]
    gaps = [bracket(job.point, x, y, job.bound) for x, y in zip(params, end)]
    return beta, r2, max(lo for lo, _ in gaps), max(hi for _, hi in gaps)


def projected_phase(q, h):
    """Independent normalized projected curvature time for the oval."""
    r = h * A
    if q == tau:
        return 1.0
    angle = atan2(sqrt(1 - r * r) * sin(q), cos(q) + r)
    return (angle % tau) / tau


def panel_phase(shape, rule, q):
    """Independent normalized panel time from analytic curve families."""
    if shape == "oval":
        return q / tau
    k = G * (1 / 3 if rule == "steeper" else 2 / 3)
    return expm1(k * q) / expm1(k * 3 * pi)
