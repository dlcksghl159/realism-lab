"""A small linear-in-color GGX fit with a discrete roughness search. Standard library."""

from functools import lru_cache
from itertools import permutations
import math

TRAIN = (-18, -12, -8, -4, -2, -1, 0, 1, 2, 4, 8, 12)
TEST = (-10, -6, -3, -1.5, -0.5, 0, 0.5, 1.5, 3, 6, 10, 15, 25, 40, 60)
ANGLES = tuple(permutations((10, 35, 60)))
FRONT = tuple((15, a, t) for a in (0, 90) for t in TRAIN)
SPREAD = tuple(
    tuple((v[i % 3], a, t) for a in (0, 90) for i, t in enumerate(TRAIN)) for v in ANGLES
)
HOLD = tuple((v, a, t) for v in (25, 45, 70) for a in (0, 45, 90, 135) for t in TEST)
ALL = tuple(sorted(set(FRONT).union(*SPREAD, HOLD)))
GRID = tuple(i / 100 for i in range(4, 101))


@lru_cache(maxsize=20000)
def basis(v, offset, r):
    """Return coefficients of diffuse, F0 and the fixed angular term. All include N.L."""
    view, light = math.radians(v), math.radians(offset - v)
    nv, nl = math.cos(view), math.cos(light)
    if nv <= 0 or nl <= 0:
        return (0.0, 0.0, 0.0)
    diffuse = nl / math.pi
    if r is None:
        return (diffuse, 0.0, 0.0)
    a2 = r**4
    h = (view + light) * 0.5
    nh = math.cos(h)
    d = a2 / (math.pi * ((1 - nh * nh) + a2 * nh * nh) ** 2)
    vis = 0.5 / (nl * math.sqrt((1 - a2) * nv * nv + a2) + nv * math.sqrt((1 - a2) * nl * nl + a2))
    q = (1 - math.cos(view - h)) ** 5
    return diffuse, d * vis * nl * (1 - q), d * vis * nl * q


def clamp(x):
    return min(1.0, max(0.0, x))


def channel(columns, targets):
    """Weighted least squares over d >= 0, f >= 0, d + f <= 1."""
    xx = xy = yy = xt = yt = 0.0
    for (x, y, c), (value, s) in zip(columns, targets):
        t = (value - c) * s
        x *= s
        y *= s
        xx += x * x
        xy += x * y
        yy += y * y
        xt += x * t
        yt += y * t
    choices = [(clamp(xt / xx), 0.0)]
    if yy > 0:
        choices.append((0.0, clamp(yt / yy)))
        edge = xx - 2 * xy + yy
        if edge > 0:
            d = clamp((xt - yt - xy + yy) / edge)
            choices.append((d, 1.0 - d))
        det = xx * yy - xy * xy
        if det > 1.0e-14 * xx * yy:
            d = (xt * yy - yt * xy) / det
            f = (yt * xx - xt * xy) / det
            if d >= 0 and f >= 0 and d + f <= 1:
                choices.append((d, f))

    def loss(pair):
        d, f = pair
        return math.fsum(
            ((x * d + y * f + c - v) * s) ** 2 for (x, y, c), (v, s) in zip(columns, targets)
        )

    d, f = min(choices, key=loss)
    return loss((d, f)), d, f


def coplanar(k, r):
    return basis(k[0], k[2], r)


def fit(data, angles, diffuse_only=False, coefficients=coplanar):
    samples = [[(data[k][c], 1.0 / (0.1 + abs(data[k][c]))) for k in angles] for c in range(3)]

    def candidate(r):
        cols = [coefficients(k, r) for k in angles]
        losses, d, f = zip(*(channel(cols, targets) for targets in samples))
        return (math.sqrt(math.fsum(losses) / (3 * len(angles))), r, d, f)

    return min(candidate(r) for r in ([None] if diffuse_only else GRID))


def predict(params, angle, coefficients=coplanar):
    _, r, d, f = params
    x, y, c = coefficients(angle, r)
    return tuple(x * u + y * w + c for u, w in zip(d, f))


def evaluate(data, angles, params, coefficients=coplanar):
    linear = scaled = 0.0
    for point in angles:
        output = predict(params, point, coefficients)
        for actual, test in zip(data[point], output):
            delta = abs(actual - test)
            linear += delta
            scaled += (delta / (0.1 + abs(actual))) ** 2
    n = len(angles) * 3
    return math.sqrt(scaled / n), linear / n
