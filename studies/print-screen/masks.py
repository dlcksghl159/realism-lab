"""Binary depth votes for three half-opaque layers. No colour math or filtering."""

from collections import Counter
from dataclasses import dataclass
from fractions import Fraction
from itertools import product

PITCHES = (1, 2, 3)
PERIOD = 12
PHASES = tuple(product(range(PERIOD), repeat=2))
GOAL = Fraction(1, 8)


def vote(x, y, i, j, p):
    """Screen column and row (x,y). Rear texel (i,j). First surviving bit wins."""
    front = (x // 2) & 1
    middle = (y // 2) & 1
    rear = ((i // p) + (j // p)) & 1
    return (front << 2) | (middle << 1) | rear


@dataclass(frozen=True)
class Patch:
    """Joint state counts, from 000 (empty) to 111 (all covered)."""

    counts: tuple[int, ...]

    @classmethod
    def from_layers(cls, front, middle, rear):
        """Count three aligned sequences of binary mask decisions, before depth."""
        bins = [0] * 8
        for f, m, r in zip(front, middle, rear, strict=True):
            if any(v not in (0, 1) for v in (f, m, r)):
                raise ValueError("Expected binary samples in each layer")
            bins[4 * int(f) + 2 * int(m) + int(r)] += 1
        if not sum(bins):
            raise ValueError("No samples in the common footprint")
        return cls(tuple(bins))

    @property
    def total(self):
        return sum(self.counts)

    @property
    def owners(self):
        a, b, c, d, e, f, g, h = self.counts
        return (e + f + g + h, c + d, b, a)

    @property
    def solos(self):
        _, b, c, d, e, f, g, h = self.counts
        return (e + f + g + h, c + d + g + h, b + d + f + h)

    @property
    def pairs(self):
        _, _, _, d, _, f, g, h = self.counts
        return (g + h, f + h, d + h)

    @property
    def moments(self):
        """Signed sums on a ±1 basis. Their totals equal 8*visible rear - area."""
        a, b, c, d, e, f, g, h = self.counts
        one = (a + b + c + d) - (e + f + g + h)
        one -= (c + d + g + h) - (a + b + e + f)
        one += (b + d + f + h) - (a + c + e + g)
        two = (a + b + g + h) - (c + d + e + f)
        two -= (a + c + f + h) - (b + d + e + g)
        two -= (a + e + d + h) - (b + f + c + g)
        three = (b + c + e + h) - (a + d + f + g)
        return (one, two, three)

    @property
    def worst_solo(self):
        return max(abs(2 * x - self.total) for x in self.solos) / (2 * self.total)

    @property
    def worst_pair(self):
        return max(abs(4 * x - self.total) for x in self.pairs) / (4 * self.total)

    @property
    def share(self):
        return self.counts[1] / self.total


def count(samples, p):
    counter = [0] * 8
    for x, y, i, j in samples:
        counter[vote(x, y, i, j, p)] += 1
    return Patch(tuple(counter))


def patch(p, u=0, v=0, side=PERIOD, ox=0, oy=0):
    return count(
        ((x, y, x + u, y + v) for y in range(oy, oy + side) for x in range(ox, ox + side)), p
    )


def swatches():
    """One complete 12x12 registration sweep for each pitch."""
    for p in PITCHES:
        for u, v in PHASES:
            yield p, u, v, patch(p, u, v)


def crop_counts(p):
    """Count every shifted square directly, retaining multiplicity."""
    groups = {(n, origin): Counter() for n in (4, 8, 12) for origin in ("aligned", "all")}
    for u, v in PHASES:
        # Two periods contain every 12x12 window with a start in the first period.
        ids = [
            [vote(x, y, x + u, y + v, p) for x in range(2 * PERIOD)] for y in range(2 * PERIOD)
        ]
        for n in (4, 8, 12):
            for x, y in PHASES:
                bins = [0] * 8
                for row in ids[y : y + n]:
                    for state in row[x : x + n]:
                        bins[state] += 1
                key = tuple(bins)
                groups[n, "all"][key] += 1
                if x == y == 0:
                    groups[n, "aligned"][key] += 1
    return groups


def crop_summary(p, n, origins, counter):
    """All windows in a group have the same area. Stay in exact fractions."""
    panes = sum(counter.values())
    area = n * n
    runs = ((Patch(c), w) for c, w in counter.items())
    total = lost = blank = error = peak = solo = pair = 0
    for entry, weight in runs:
        back, visible = entry.counts[:2]
        total += weight * visible
        lost += weight * int(visible == 0)
        blank += weight * int(back == 0)
        deviation = abs(8 * visible - area)
        error += weight * deviation
        peak = max(peak, deviation)
        solo = max(solo, max(abs(2 * v - area) for v in entry.solos))
        pair = max(pair, max(abs(4 * v - area) for v in entry.pairs))
    return dict(
        p=p,
        side=n,
        origins=origins,
        crops=panes,
        rear_pct=Fraction(100 * total, panes * area),
        mae_pp=Fraction(100 * error, 8 * panes * area),
        peak_pp=Fraction(100 * peak, 8 * area),
        rear_missing=lost,
        back_missing=blank,
        solo_peak_pp=Fraction(100 * solo, 2 * area),
        pair_peak_pp=Fraction(100 * pair, 4 * area),
    )


def two_layers():
    """Constant half shares, three overlapping screen arrangements."""
    for policy in ("same", "separate", "opposite"):
        bins = [0] * 4
        for x, y in PHASES:
            front = (x // 2) & 1
            second = {"same": front, "separate": (y // 2) & 1, "opposite": 1 - front}[policy]
            bins[front * 2 + second] += 1
        a, b, c, d = bins
        yield dict(
            policy=policy,
            front=c + d,
            second=b,
            backing=a,
            both=d,
            second_alone=b + d,
            samples=sum(bins),
        )
