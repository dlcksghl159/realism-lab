"""Original crown meshes, metres expressed as integer millimetres at rest."""

from dataclasses import dataclass
from math import cos, sin, tau
from random import Random


SEEDS = (47, 918)
FRESH = (319, 802)
W, H, FOCUS, HORIZON, EYE = 384, 216, 300, 128, 2800
FRONT, BACK, STEP = 68_000, 20_000, 9_600
ENTER, EXIT, CLOSE = 52_000, 54_000, 42_000
WATCH = 2  # inner right, front row
OFFSETS = (-4800, 1600, -1600, 4800, 1600, -4800, 4800, -1600, 4800, -1600, 1600, -4800)
ROWS = ((-14.9, -6.4, 6.1, 14.5), (-18.2, -10.8, 10.4, 18.1), (-14, -5.3, 5.6, 14.7))

# One clump has six equatorial points and two poles.
COARSE = [(6, (i + 1) % 6, i) for i in range(6)] + [(7, i, (i + 1) % 6) for i in range(6)]


def subdivide():
    """Share new edge points, including edges of adjacent triangles."""
    edges, fine = {}, []
    for a, b, c in COARSE:
        ab, bc, ca = (edges.setdefault(tuple(sorted(pair)), len(edges) + 8)
                      for pair in ((a, b), (b, c), (c, a)))
        fine.extend([(a, ab, ca), (ab, b, bc), (ca, bc, c), (ab, bc, ca)])
    return list(edges), fine


EDGES, FINE = subdivide()
PARTS = 5
COUNTS = len(COARSE) * PARTS, len(FINE) * PARTS
FULL = COUNTS[1] * len(OFFSETS)


def split(vertices):
    return vertices + [tuple((u + v) / 2 for u, v in zip(vertices[i], vertices[j]))
                       for i, j in EDGES]


def scale(vertices, centre, k):
    cx, _, cz = centre
    return [(cx + round((x - cx) * k), y, cz + round((z - cz) * k)) for x, y, z in vertices]


def fit(cheap, fine, centre):
    """Match support measured horizontally from a fixed point inside the clump."""
    cx, _, cz = centre
    product = square = 0
    for i in range(16):
        a, b = cos(tau * i / 16), sin(tau * i / 16)
        low, high = (max(a * (x - cx) + b * (z - cz) for x, _, z in p) for p in (cheap, fine))
        product += low * high
        square += low * low
    return scale(cheap, centre, product / square)


def clump(rng, centre, axes, oversized):
    """Build a shared set of peaks, then add shoulders between them."""
    unit = []
    phase = rng.random() * tau
    for i in range(6):
        a = phase + tau * i / 6 + rng.uniform(-0.14, 0.14)
        r = rng.uniform(0.88, 1.10)
        unit.append((r * cos(a), rng.uniform(-0.21, 0.19), r * sin(a)))
    for sign in (1, -1):
        unit.append((rng.uniform(-0.20, 0.20), sign, rng.uniform(-0.18, 0.18)))
    points = split(unit)
    for i in range(8, len(points)):
        x, y, z = points[i]
        radius = rng.uniform(1.09, 1.24) if abs(y) < 0.3 else rng.uniform(0.95, 1.13)
        k = radius / (x * x + y * y + z * z) ** 0.5
        points[i] = x * k, y * k, z * k
    fine = [tuple(c + round(a * t) for c, a, t in zip(centre, axes, p)) for p in points]
    cheap = scale(fine[:8], centre, 1.48 if oversized else 1)
    matched = fit(cheap, fine, centre)
    # Follow-up only. Preserve x and z exactly while varying the waist in height.
    middle = (matched[6][1] + matched[7][1]) / 2
    half = (matched[6][1] - matched[7][1]) / 2
    raised = [(x, round(middle + (0.6 if j % 2 else -0.6) * half), z)
              for j, (x, y, z) in enumerate(matched[:6])]
    return cheap, matched, fine, raised + matched[6:]


def grove(seed):
    rng = Random(seed)
    trees = []
    for row, xs in enumerate(ROWS):
        for x in xs:
            z, y = row * STEP, row * 750
            foot = round(x * 1000), y, z
            height = rng.uniform(0.88, 1.17)
            spread = rng.uniform(0.85, 1.08)
            lean = rng.uniform(-0.47, 0.47)
            # Local centres and half extents. Asymmetry keeps the rail side legible.
            forms = [(lean, 8.1, 0, 2.21, 3.0, 2.14),
                     (-1.86, 6.52, 0.05, 1.75, 2.36, 1.80),
                     (1.89, 6.03, 0.21, 1.70, 2.03, 1.69),
                     (-0.52, 5.98, -1.23, 1.79, 1.74, 1.65),
                     (0.68, 7.24, 1.51, 1.89, 2.40, 1.70)]
            parts = []
            for dx, dy, dz, a, b, c in forms:
                centre = (foot[0] + round(1000 * (dx + rng.uniform(-0.32, 0.32)) * spread),
                          y + round(1000 * (dy + rng.uniform(-0.39, 0.39)) * height),
                          z + round(1000 * (dz + rng.uniform(-0.35, 0.35)) * spread))
                axes = (a * 1000 * spread, b * 1000 * height, c * 1000 * spread)
                parts.append(clump(rng, centre, axes, seed in (SEEDS[1], FRESH[1])))
            trees.append(dict(foot=foot, parts=parts))
    return trees


@dataclass(frozen=True)
class Rule:
    key: str
    name: str
    shape: int = 0
    morph: bool = False
    hold: bool = False

    def entry(self, tree):
        if self.key == 'far':
            return 62_000
        if self.key == 'offset':
            return ENTER + OFFSETS[tree]
        return ENTER

    def state(self, tree, d, was_fine):
        """Return topology and fraction of detail, the latter in ten-thousandths."""
        if self.key == 'cheap':
            return False, 0
        depth = d + tree // 4 * STEP
        threshold = EXIT if self.hold and was_fine else self.entry(tree)
        if self.key != 'fine' and depth > threshold:
            return False, 0
        if self.morph:
            return True, min(10_000, max(0, ENTER - depth))
        return True, 10_000


RULES = (
    Rule('cut', 'Instant'),
    Rule('far', 'Farther out'),
    Rule('offset', 'Staggered'),
    Rule('hold', 'Hysteresis', hold=True),
    Rule('fit', 'Fit + hold', shape=1, hold=True),
    Rule('morph', 'Morph + hold', morph=True, hold=True),
    Rule('both', 'Fit + morph + hold', shape=1, morph=True, hold=True),
    Rule('cheap', 'Always coarse'),
    Rule('fine', 'Always fine'),
    Rule('shoulders', 'Raised shoulders', shape=3, morph=True, hold=True),
)


def path(speed, retreat=False, half=False):
    step = speed * 1000 // 30
    shift = step // 2 if half else 0
    ride = range(FRONT - shift, BACK + shift - 1, -step)
    return ride[::-1] if retreat else ride


def sample(part, shape, amount):
    """The zero endpoint uses the identical surface with the coarser indices."""
    if amount == 0:
        return part[shape], COARSE
    if amount == 10_000:
        return part[2], FINE
    weight = amount / 10_000
    return [tuple(p + (q - p) * weight for p, q in zip(low, high))
            for low, high in zip(split(part[shape]), part[2])], FINE
