"""One straight rail and two planted hands. Coordinates in mm, time in s, +Y up."""

from dataclasses import dataclass
from math import ceil, cos, dist, floor, radians, sin, sqrt

CATCH, RELEASE = 3 / 8, 5 / 8
BEATS = (0.0, CATCH, RELEASE, 1.0)
HALF_RAIL, WRIST, GAP, RESERVE = 130, 55, 6, 5
LINKS = {"source": (305, 255), "transfer": (300, 245), "short": (290, 250)}
DROPS = {"none": (0, 0), "giver": (8, 0), "receiver": (0, 8), "split": (4, 4)}
HANDS = (0, 1)
Span = tuple[float, float]
Pair = tuple[Span | None, Span | None]


@dataclass(frozen=True)
class Take:
    rig: str = "short"
    task: str = "carry"
    edit: str | tuple[float, float] = "none"
    yaw: int = 0
    cuff: int = 42

    def __post_init__(self):
        if self.task not in ("carry", "switch") or not 0 <= self.yaw < 90:
            raise ValueError("Expected a defined task and a turn in [0, 90) degrees")
        # A vertical gap alone clears the inner radius for every point on this rail.
        a, b = LINKS[self.rig]
        if 550 - max(self.drops) - WRIST < abs(a - b) + RESERVE:
            raise ValueError("Inner reach needs a separate test for this rig")

    @property
    def drops(self):
        return DROPS[self.edit] if isinstance(self.edit, str) else self.edit

    @property
    def preferred(self):
        return -68, 68 if self.task == "carry" else 33

    @property
    def radius(self):
        return sum(LINKS[self.rig]) - RESERVE

    @property
    def spacing(self):
        return self.cuff + GAP + 42

    def shoulder(self, hand):
        return (-165, 165)[hand], 550 - self.drops[hand], 0

    def rail(self, hand):
        if hand == 1 and self.task == "switch":
            return 28, 38
        edge = HALF_RAIL - (self.cuff if hand == 0 else 42)
        return -edge, edge

    def pose(self, t):
        if t <= CATCH:
            return -330 + 760 * t, radians(self.yaw) * t / CATCH
        if t < RELEASE:
            return 360 * (t - 0.5), radians(self.yaw)
        return 330 - 760 * (1 - t), radians(self.yaw) * (1 - t) / (1 - RELEASE)

    def wrist(self, t, socket):
        x, angle = self.pose(t)
        return x + socket * cos(angle), WRIST, -socket * sin(angle)


def active(hand, t):
    return t <= RELEASE if hand == 0 else t >= CATCH


def intersect(a, b):
    if a is None or b is None:
        return None
    lo, hi = max(a[0], b[0]), min(a[1], b[1])
    return (lo, hi) if lo <= hi else None


def band(take, hand, t, projected=False, inset=0.0):
    """Permitted rail coordinates. The projected variant ignores depth in reach only."""
    x, angle = take.pose(t)
    sx, sy, _ = take.shoulder(hand)
    q = sx - x
    width2 = (take.radius - inset) ** 2 - (sy - WRIST) ** 2
    if projected:
        if width2 < 0:
            return None
        center, half = q / cos(angle), sqrt(width2) / cos(angle)
    else:
        width2 -= (q * sin(angle)) ** 2
        if width2 < 0:
            return None
        center, half = q * cos(angle), sqrt(width2)
    return intersect((center - half, center + half), take.rail(hand))


def windows(take, projected=False, parts=128):
    """Bracket the continuous solution by sampled and tightened intervals."""
    outer = [take.rail(h) for h in HANDS]
    inner = outer.copy()
    for start, stop in zip(BEATS, BEATS[1:]):
        # At constant angular speed, bound the distance of a rotating point
        # from linear interpolation of its endpoints by max |second derivative| / 8.
        delta = (take.pose(stop)[1] - take.pose(start)[1]) / parts
        for h in HANDS:
            if not active(h, (start + stop) / 2):
                continue
            inset = max(map(abs, take.rail(h))) * delta**2 / 8
            for i in range(parts + 1):
                t = start + (stop - start) * i / parts
                valid = band(take, h, t, projected)
                outer[h] = intersect(outer[h], valid)
                safe = band(take, h, t, projected, inset) if inset else valid
                inner[h] = intersect(inner[h], safe)
    return tuple(outer), tuple(inner)


def slack(take, pair):
    giver, receiver = pair
    if giver is None or receiver is None:
        return None
    return receiver[1] - giver[0] - take.spacing


def outcome(take, pair):
    if pair[0] is None:
        return "both" if pair[1] is None else "giver"
    if pair[1] is None:
        return "receiver"
    return "fit" if slack(take, pair) >= 0 else "spacing"


def classify(take, bounds):
    outer, inner = bounds
    result = outcome(take, outer)
    if result == "fit" and outcome(take, inner) != "fit":
        return "unresolved"
    return result


def clamp(value, interval):
    return min(interval[1], max(interval[0], value))


def closest(take, pair: Pair):
    """Least squared edit to the two preferences within a rectangle and half plane."""
    if outcome(take, pair) != "fit":
        return None
    a, b = take.preferred
    left, right = pair
    x, y = clamp(a, left), clamp(b, right)
    gap = take.spacing
    if y - x >= gap:
        return x, y
    # The independent optima conflict. Minimize on the separating line.
    allowed = intersect(left, (right[0] - gap, right[1] - gap))
    x = clamp((a + b - gap) / 2, allowed)
    return x, x + gap


def tolerant(take, pair: Pair):
    """Largest independent ± axial setting error allowed at both fixed centers."""
    if outcome(take, pair) != "fit":
        return None
    left, right = pair
    margin = min((left[1] - left[0]) / 2, (right[1] - right[0]) / 2, slack(take, pair) / 4)
    return margin, (left[0] + margin, right[1] - margin)


def fits(take, pair: Pair, centers):
    if centers is None or None in pair:
        return False
    return centers[1] - centers[0] >= take.spacing and all(
        lo <= s <= hi for (lo, hi), s in zip(pair, centers, strict=True)
    )


def grid(take, pair: Pair, pitch):
    """Search giver columns. For each, only the closest legal receiver row can win."""
    if outcome(take, pair) != "fit":
        return None
    left, right = pair
    a, b = take.preferred
    best = None
    for ix in range(ceil(left[0] / pitch), floor(left[1] / pitch) + 1):
        lo = max(ceil(right[0] / pitch), ix + ceil(take.spacing / pitch))
        hi = floor(right[1] / pitch)
        if lo > hi:
            continue
        x = pitch * ix
        y = pitch * clamp(ceil(b / pitch - 0.5), (lo, hi))
        trial = ((x - a) ** 2 + (y - b) ** 2, x, y)
        if best is None or trial < best:
            best = trial
    return None if best is None else best[1:]


def snapshots(take, rate=768):
    """Preferred-pose excess, failed samples and local slide under framewise repair."""
    occupied = [[], []]
    failed = 0
    excess = 0.0
    for i in range(rate + 1):
        t = i / rate
        hands = [h for h in HANDS if active(h, t)]
        spans = [band(take, h, t) for h in hands]
        for h in hands:
            d = dist(take.shoulder(h), take.wrist(t, take.preferred[h]))
            excess = max(excess, d - take.radius)
        if len(hands) == 2:
            sockets = closest(take, spans)
        elif spans[0] is not None:
            sockets = [clamp(take.preferred[hands[0]], spans[0])]
        else:
            sockets = None
        if sockets is None:
            failed += 1
            continue
        for h, s in zip(hands, sockets, strict=True):
            occupied[h].append(s)
    slide = None if failed else sum(max(path) - min(path) for path in occupied)
    return excess, failed, slide
