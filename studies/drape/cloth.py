"""Two meanings of an arrow, in physical chart units. No files or dependencies."""

from math import atan2, cos, degrees, hypot, isfinite, radians, sin, tan, tau

SIDE = 50.0
ANGLE = radians(8)
PERIOD = 5.0
HEIGHT = 0.30
COUNT = 32
SAMPLES = 128
RULES = ("square", "follow", "separate")
FIXTURES = ("slide", "hinge")
CORNERS = ((0, 0), (SIDE, 0), (0, SIDE))
U = (0.8, 0.0, -0.6)
V = (0.36, 0.8, 0.48)
N = (0.48, -0.6, 0.64)


def mix(a, x, b, y):
    return (x * a[0] + y * b[0], x * a[1] + y * b[1], x * a[2] + y * b[2])


def diff(a, b):
    return (a[0] - b[0], a[1] - b[1], a[2] - b[2])


def dot(a, b):
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]


def cross(a, b):
    return (a[1] * b[2] - a[2] * b[1],
            a[2] * b[0] - a[0] * b[2],
            a[0] * b[1] - a[1] * b[0])


def scale(a, s):
    return (s * a[0], s * a[1], s * a[2])


def unit(a):
    return scale(a, 1 / hypot(*a))


def separation(a, b):
    """Stable even for two nearby unit normals."""
    return degrees(atan2(hypot(*cross(a, b)), dot(a, b)))


class Chart:
    """Derivatives of deformed 3D position per unit of a 2D material chart."""

    def __init__(self, a, b):
        self.a, self.b = a, b
        self.aa = dot(a, a)
        self.ab = dot(a, b)
        self.bb = dot(b, b)
        self.det = self.aa * self.bb - self.ab * self.ab
        if not isfinite(self.det) or self.det <= 1e-12 * self.aa * self.bb:
            raise ValueError("collapsed surface in current pose")
        self.q = unit(a)
        self.r = unit(diff(b, scale(self.q, dot(self.q, b))))

    @classmethod
    def triangle(cls, rest, now):
        """Rest coordinates in mm and three current 3D points in the same order."""
        (u, v), (u1, v1), (u2, v2) = rest
        a, b, c, d = u1 - u, u2 - u, v1 - v, v2 - v
        det = a * d - b * c
        if not isfinite(det) or det * det <= 1e-12 * (a*a + c*c) * (b*b + d*d):
            raise ValueError("collapsed material chart")
        e, f = diff(now[1], now[0]), diff(now[2], now[0])
        return cls(mix(e, d / det, f, -c / det), mix(e, -b / det, f, a / det))

    def tangent(self, d):
        """Push an authored thread along the actual surface."""
        return mix(self.a, d[0], self.b, d[1])

    def gradient(self, g):
        """Recover both directional derivatives without normalizing the result."""
        x = (self.bb * g[0] - self.ab * g[1]) / self.det
        y = (self.aa * g[1] - self.ab * g[0]) / self.det
        return mix(self.a, x, self.b, y)

    def orient(self, d, rule):
        if rule == "square":
            return mix(self.q, d[0], self.r, d[1])
        if rule in ("follow", "separate"):
            return self.tangent(d)
        raise ValueError(rule)

    def slope(self, g, rule):
        if rule == "separate":
            return self.gradient(g)
        if rule == "follow" and not (g[0] or g[1]):
            return (0.0, 0.0, 0.0)
        direction = self.orient(g, rule)
        if rule == "follow":
            return scale(unit(direction), hypot(*g))
        return direction


def pose(j, count=COUNT):
    return ANGLE * sin(tau * j / count)


def patch(fixture, angle, u, v):
    if fixture == "slide":
        return u + v * tan(angle), v
    if fixture == "hinge":
        return u + v * sin(angle), v * cos(angle)
    raise ValueError(fixture)


def base(fixture, angle, u, v):
    x, y = patch(fixture, angle, u, v)
    return mix(U, x, V, y)


def surface(fixture, angle):
    return Chart.triangle(CORNERS, [base(fixture, angle, *p) for p in CORNERS])


def relief(s):
    return HEIGHT * sin(tau * s / PERIOD)


def derivative(s):
    return HEIGHT * tau / PERIOD * cos(tau * s / PERIOD)


def normal(chart, rule, axis, s):
    slope = derivative(s)
    g = (slope, 0.0) if axis == "u" else (0.0, slope)
    return unit(diff(N, chart.slope(g, rule)))


def displaced_normal(fixture, angle, axis, s, step):
    """Secants of actual 3D displaced positions. Uses no slope or chart functions."""
    u0, v0 = (s, SIDE / 2) if axis == "u" else (SIDE / 2, s)

    def raised(u, v):
        h = relief(u if axis == "u" else v)
        return mix(base(fixture, angle, u, v), 1, N, h)

    du = diff(raised(u0 + step, v0), raised(u0 - step, v0))
    dv = diff(raised(u0, v0 + step), raised(u0, v0 - step))
    return unit(cross(du, dv))


def lamp(axis):
    # Rake along an undeformed crest. Hold the light fixed across poses.
    return mix(U if axis == "v" else V, 12 / 13, N, 5 / 13)


def response(n, light):
    return max(0.0, dot(n, light))


def bow(v, phase):
    return SIDE * tan(ANGLE) / tau * (sin(tau * v / SIDE + phase) - sin(phase))


def stroke(v, phase, spans):
    """Horizontal offsets. A square frame, the base tangent, or mapped marks."""
    if spans == "square":
        return 0.0
    if spans == "tangent":
        return v * tan(ANGLE) * cos(phase)
    width = SIDE / spans
    group = min(int(v / width), spans - 1)
    left = group * width
    t = (v - left) / width
    return (1 - t) * bow(left, phase) + t * bow(left + width, phase)


def bound(spans):
    """Linear interpolation error bound, |x''|_max times span length squared / 8."""
    return (tau * tan(ANGLE) / SIDE) * (SIDE / spans)**2 / 8


def rolled_normals(radius, lift, axis, s, step):
    """Compare two charts with displaced cylinder samples. V is the cylinder axis."""
    k = tan(ANGLE)
    u0, v0 = (s, SIDE / 2) if axis == "u" else (SIDE / 2, s)

    def raised(u, v):
        arc = u - SIDE / 2 + k * (v - SIDE / 2)
        r = radius + lift + relief(u if axis == "u" else v)
        radial = mix(U, sin(arc / radius), N, cos(arc / radius))
        return mix(radial, r, V, v)

    def secant(d):
        du = diff(raised(u0 + d, v0), raised(u0 - d, v0))
        dv = diff(raised(u0, v0 + d), raised(u0, v0 - d))
        return unit(cross(du, dv))

    theta = ((u0 - SIDE / 2) + k * (v0 - SIDE / 2)) / radius
    along = mix(U, cos(theta), N, -sin(theta))
    outward = cross(along, V)
    g = (derivative(s), 0) if axis == "u" else (0, derivative(s))

    def predicted(offset):
        # Derivatives holding the offset fixed here. The slope accounts for its change.
        a = scale(along, 1 + offset / radius)
        chart = Chart(a, mix(a, k, V, 1))
        return unit(diff(outward, chart.gradient(g)))

    return predicted(0), predicted(lift + relief(s)), secant(step), secant(step / 2)
