"""A small additive point display, with exact box filtering up to roundoff."""

from dataclasses import dataclass
from itertools import combinations
from math import ceil, erf, floor, fsum, hypot, isclose, pi, sqrt
from pathlib import Path
import sys
from typing import NamedTuple

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "skills" / "realism-lab" / "scripts"))
from cue_pair import sub  # noqa: E402

W, H, F = 128, 72, 128
DARK, POST = 0.03, 0.012
SLEEP, PULSE = 0.12, 0.74
CENTER = 4
LAST, SWITCH = 192, 96
PHASES = 8
Vec = tuple[float, ...]
Pixel = tuple[int, int]
Strip = tuple[float, float]
CLEAR = (-2.0, -1.0)  # entirely outside the image


class Pair(NamedTuple):
    """Distance behind the rack, sigma, separation, left and right increments.

    Distances in this construction table are millimeters. A pair at index
    CENTER has two dim sockets. Its control adds PULSE to one of them.
    """

    dz: int
    sigma: int
    gap: int
    left: float
    right: float


RACK = (
    Pair(300, 13, 84, 0.85, 0.68),
    Pair(150, 11, 76, 0.92, 0.83),
    Pair(-250, 12, 78, 0.48, 0.70),
    Pair(280, 8, 56, 0.31, 0.22),
    Pair(0, 8, 56, SLEEP, SLEEP),
    Pair(-300, 7, 49, 0.89, 0.43),
    Pair(100, 9, 62, 0.91, 0.28),
    Pair(-200, 13, 82, 0.59, 0.75),
    Pair(200, 6, 44, 0.36, 0.29),
)


def check(ok, reason):
    if not ok:
        raise ValueError(reason)


def close(a, b, eps=1e-11):
    check(isclose(a, b, rel_tol=0, abs_tol=eps), f"{a} should be {b} within {eps}")


def encode(light):
    if not 0 <= light <= 1:
        raise ValueError(f"Out of range: {light}")
    v = 12.92 * light if light <= 0.0031308 else 1.055 * light ** (1 / 2.4) - 0.055
    return floor(v * 255 + 0.5)


def integrate(low, high, center, sigma):
    """Integral of a unit-peak Gaussian with a hard cutoff at three sigmas."""
    a = max(-3.0, (low - center) / sigma)
    b = min(3.0, (high - center) / sigma)
    if a >= b:
        return 0.0
    return sigma * sqrt(pi / 2) * (erf(b / sqrt(2)) - erf(a / sqrt(2)))


def axis(center, sigma, strip):
    """Each touched unit interval contributes its portions outside the strip."""
    # An exact touch on a pixel edge has zero area. Remove roundoff there.
    start = floor(round(center - 3 * sigma, 12))
    end = ceil(round(center + 3 * sigma, 12))
    a, b = strip
    return {
        i: integrate(i, min(i + 1, a), center, sigma)
        + integrate(max(i, b), i + 1, center, sigma)
        for i in range(start, end)
    }


def kernel(x, y, sx, sy, strip=CLEAR):
    cols = axis(x, sx, strip)
    rows = axis(y, sy, CLEAR)
    return {(i, j): a * b for j, b in rows.items() for i, a in cols.items()}


def base(i, strip):
    lo, hi = strip
    width = max(0, min(i + 1, hi) - max(i, lo))
    return DARK + (POST - DARK) * width


class Response(NamedTuple):
    """Linear images represented by an unlit base and two additive responses."""

    off: Vec
    a: Vec
    b: Vec
    visits: int  # sum of the two live draws, before the foreground test

    def draw(self, state):
        if state == "off":
            return self.off
        if state == "both":
            return tuple(x + a + b for x, a, b in zip(self.off, self.a, self.b))
        change = {"left": self.a, "right": self.b}[state]
        return tuple(x + d for x, d in zip(self.off, change))

    def codes(self, state):
        return tuple(map(encode, self.draw(state)))

    def difference(self):
        return sub(self.a, self.b)

    def peak(self):
        return max(map(abs, sub(self.codes("left"), self.codes("right"))))

    def error(self, other):
        """Sum squared error per state, averaged over both live states."""
        return 0.5 * fsum(
            (c + d) ** 2 + (c + e) ** 2
            for c, d, e in zip(
                sub(self.off, other.off), sub(self.a, other.a), sub(self.b, other.b)
            )
        )


@dataclass(frozen=True)
class Patch:
    pixels: tuple[Pixel, ...]
    spread: float
    fine: Response
    parent: Response
    proxy: Response | None = None
    over: Response | None = None


def scale(v, a):
    return tuple(x * a for x in v)


def patch(pair, x, y, pixels_per_m, strip=CLEAR, control=False, ratio=1.0):
    """Two front-facing points at the same depth, plus a candidate parent."""
    s = pair.sigma * pixels_per_m / 1000
    d = pair.gap * pixels_per_m / 1000
    check(d > 6 * s, "Original lamps must have separate continuous supports")
    left = kernel(x - d / 2, y, s, s, strip)
    right = kernel(x + d / 2, y, s, s, strip)
    sx = hypot(s, d / 2)
    parent = kernel(x, y, sx, s, strip)
    pixels = tuple(sorted(left.keys() | right.keys() | parent.keys()))
    a = tuple(left.get(k, 0.0) for k in pixels)
    b = tuple(right.get(k, 0.0) for k in pixels)
    # This profile carries one child's integrated light.
    p = tuple(parent.get(k, 0.0) * s / sx for k in pixels)
    bg = tuple(base(i, strip) for i, _ in pixels)
    la, lb = pair.left, pair.right
    amplitude = PULSE if control else 0.0
    full = Response(
        tuple(c + la * u + lb * v for c, u, v in zip(bg, a, b)),
        scale(a, amplitude),
        scale(b, amplitude * ratio),
        2 * (len(left) + len(right)),
    )
    coarse = Response(
        tuple(c + (la + lb) * u for c, u in zip(bg, p)),
        scale(p, amplitude),
        scale(p, amplitude * ratio),
        2 * len(parent),
    )
    if not control:
        return Patch(pixels, d, full, coarse)
    single = Response(bg, full.a, full.b, len(left) + len(right))
    if strip == CLEAR:
        over = single
        for raw, merged in zip((full.a, full.b), (coarse.a, coarse.b)):
            close(fsum(raw), fsum(merged))
    else:
        a = kernel(x - d / 2, y, s, s)
        b = kernel(x + d / 2, y, s, s)
        over = Response(
            bg,
            tuple(amplitude * a.get(k, 0.0) for k in pixels),
            tuple(amplitude * ratio * b.get(k, 0.0) for k in pixels),
            single.visits,
        )
    return Patch(pixels, d, full, coarse, single, over)


class Shot(NamedTuple):
    z: float
    patches: tuple[Patch, ...]
    strip: Strip

    def errors(self):
        return tuple(p.fine.error(p.parent) for p in self.patches)

    def cuts(self, errors, extra):
        """Rank independent cells. Ties go to the earlier row-major index."""
        ids = range(len(self.patches))
        spaced = sorted(ids, key=lambda i: -self.patches[i].spread)
        ranked = sorted(ids, key=lambda i: -errors[i])
        reserve = [CENTER] + [i for i in ranked if i != CENTER]
        return {
            "Span": frozenset(spaced[:extra]),
            "Image": frozenset(ranked[:extra]),
            "Keep": frozenset(reserve[:extra]),
        }

    def images(self, cut, special=None):
        """Dense reference assembly for spot checks and diagrams."""
        frame = [[base(i, self.strip) for i in range(W)] for _ in range(H)]
        left, right = ([row[:] for row in frame] for _ in range(2))
        for i, p in enumerate(self.patches):
            m = p.fine if i in cut else p.parent
            if i == CENTER and special is not None:
                m = special
            for (x, y), a, b in zip(p.pixels, m.draw("left"), m.draw("right")):
                left[y][x], right[y][x] = a, b
        return left, right


def shot(camera, masked, phase, t):
    z = 3 + 9 * min(48, t, LAST - t) / 48
    tx = max(-48, min(48, t - SWITCH)) / 100
    ty = (min(t, LAST - t) - 48) / 1000
    cx = W / 2 + phase / PHASES
    cy = H / 2 + (3 * phase % PHASES) / PHASES
    strip = CLEAR
    if masked:
        if camera:
            front = F / (z - 2)
            strip = (cx - (tx + 0.05) * front, cx - (tx - 0.05) * front)
        else:
            strip = (cx - 1, cx + 1)

    patches = []
    covered = set()
    for i, pair in enumerate(RACK):
        scale = F / (z + pair.dz / 1000 if camera else z)
        x = cx + scale * ((i % 3 - 1) * 0.48 - tx)
        y = cy + scale * ((i // 3 - 1) * 0.25 - ty)
        p = patch(pair, x, y, scale, strip, i == CENTER)
        check(covered.isdisjoint(p.pixels), "Pixel shared across optimization cells")
        covered.update(p.pixels)
        patches.append(p)
    check(
        all(0 <= i < W and 0 <= j < H for i, j in covered),
        "A projected footprint escaped the crop",
    )
    return Shot(z, tuple(patches), strip)


def verify_optimal(s):
    """Enumerate legal cuts using dense images, independent of the ranking."""
    ids = range(len(s.patches))
    ref = s.images(ids)
    errors = s.errors()

    def error(cut):
        images = s.images(cut)
        return 0.5 * fsum(
            (a - b) ** 2
            for original, image in zip(ref, images)
            for row, other in zip(original, image)
            for a, b in zip(row, other)
        )

    for count in (2, 6):
        costs = {}
        for combo in combinations(ids, count):
            key = frozenset(combo)
            costs[key] = error(key)
            close(costs[key], fsum(errors[i] for i in ids if i not in key))
        choices = s.cuts(errors, count)
        close(costs[choices["Image"]], min(costs.values()))
        close(
            costs[choices["Keep"]],
            min(v for key, v in costs.items() if CENTER in key),
        )
