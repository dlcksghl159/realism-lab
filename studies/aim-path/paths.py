"""First visits on a recorded screen path. This module has no file or network access."""
from __future__ import annotations

from dataclasses import dataclass
from decimal import Decimal as D, ROUND_HALF_EVEN, localcontext
from itertools import groupby
from math import fsum, radians, sqrt
from cmath import rect

ORDER = (1, 6, 2, 7, 3, 8, 4, 0, 5)
BLOCKS = ((300, 50), (300, 20), (100, 50), (100, 20))
RULES = ("entry", "scatter", "short", "slowing")
SIX = D("0.000001")


def center(ring, position):
    return 600 + 400j + rect(ring, radians(40 * position))


@dataclass(frozen=True)
class Layout:
    spoke: int
    ring: int
    radius: int
    target: complex
    previous: complex
    old_radius: int

    @property
    def direction(self):
        delta = self.target - self.previous
        return delta / abs(delta)

    def decoy(self, side, near=False):
        mid = (self.target + self.previous) / 2
        if near:
            mid = self.target - 2 * self.radius * self.direction
        point = mid + side * 0.5j * self.radius * self.direction
        if (abs(point - self.previous) <= self.radius + self.old_radius or
                abs(point - self.target) <= 2 * self.radius):
            raise ValueError("Overlapping discs")
        return point


def schedule():
    previous, old = center(300, 5), 30
    table = {}
    for ring, radius in BLOCKS:
        for spoke in ORDER:
            target = center(ring, spoke)
            table[len(table) + 1] = Layout(spoke, ring, radius, target, previous, old)
            previous, old = target, radius
    return table


LAYOUT = schedule()


@dataclass(frozen=True)
class Trial:
    person: int
    number: int
    target: complex
    radius: float
    path: tuple[complex, ...]
    outside_presses: int = 0
    end_disagrees: bool = False


def signals(recent):
    """Only points through the current update are inputs. No label or future path."""
    with localcontext() as ctx:
        ctx.prec = 40
        pts = [(D(str(p.real)), D(str(p.imag))) for p in recent]
        lengths, units = [], []
        for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
            x, y = x1 - x0, y1 - y0
            length = (x*x + y*y).sqrt()
            lengths.append(length)
            if length:
                units.append((x / length, y / length))
        if not lengths:
            raise ValueError("An entry needs a previous sample")
        scatter = slowing = D(0)
        if len(units) >= 2:
            x, y = (sum(axis) / len(units) for axis in zip(*units))
            scatter = max(D(0), 1 - (x*x + y*y).sqrt())
        short = -sum(lengths) / len(lengths)
        if len(lengths) >= 3:
            slowing = sum(lengths[:-2]) / (len(lengths) - 2) - sum(lengths[-2:]) / 2
        return tuple(v.quantize(SIX, rounding=ROUND_HALF_EVEN) for v in (scatter, short, slowing))


def dot(p, q):
    return p.real * q.real + p.imag * q.imag


def skipped(a, b, r):
    """Both endpoints are outside. An unsampled tangent has no interior."""
    v = b - a
    projection = -dot(a, v)
    square = dot(v, v)
    if not 0 < projection < square:
        return False
    cross = a.real * v.imag - a.imag * v.real
    return cross * cross < r * r * square


def until_boundary(a, b, r):
    """Distance from an inside point along its exit segment, centered at zero."""
    delta = b - a
    projection = dot(a, delta) / abs(delta)
    length = -projection + sqrt(max(0, projection**2 + r*r - dot(a, a)))
    return min(abs(delta), max(0.0, length))


@dataclass(frozen=True)
class Visit:
    status: str
    entry: int | None = None
    exit: int | None = None
    farthest: float = 0.0


def visit(path, target, r, geometric=False):
    if not path:
        return Visit("absent")
    if abs(path[0] - target) <= r:
        return Visit("started")
    for i in range(1, len(path)):
        if abs(path[i] - target) <= r:
            entry = i
            outside = next((k for k in range(i+1, len(path)) if abs(path[k] - target) > r), None)
            break
        if geometric and skipped(path[i-1] - target, path[i] - target, r):
            entry, outside = None, i
            break
    else:
        return Visit("absent")
    if outside is None:
        return Visit("sampled", entry)
    # Distance is convex on each segment. No point inside a segment can
    # exceed both endpoint distances. A geometric reentry ends the run.
    farthest = abs(path[outside] - target)
    for k in range(outside+1, len(path)):
        d = abs(path[k] - target)
        if d <= r or (geometric and skipped(path[k-1] - target, path[k] - target, r)):
            break
        farthest = max(farthest, d)
    return Visit("skipped" if entry is None else "sampled", entry, outside, farthest)


@dataclass(frozen=True)
class Settings:
    steps: int = 8
    margin: float = 1.25
    collapse: bool = False
    near: bool = False
    repeated: bool = False
    geometric: bool = False


MODES = {"main": Settings(), "near": Settings(near=True),
         "four": Settings(steps=4), "sixteen": Settings(steps=16),
         "collapse": Settings(collapse=True), "any_exit": Settings(margin=1),
         "far_exit": Settings(margin=1.5), "repeated": Settings(repeated=True),
         "segments": Settings(geometric=True)}


def kind(v, path, target, r, margin, direction=None):
    if v.status in ("absent", "started"):
        return v.status
    if direction is None:
        if v.exit is None:
            return "clean"
        return "excursion" if v.farthest >= margin * r else "shallow"
    if v.entry is None:
        return "skipped"
    if v.exit is None:
        return "unobserved"
    if dot(path[v.exit] - target, direction) <= 0:
        return "back"
    return "through" if dot(path[v.entry] - target, direction) < 0 else "graze"


def recent(path, index, count=8):
    return signals(path[max(0, index-count):index+1])


def training_scores(trials):
    for trial in trials:
        v = visit(trial.path, trial.target, trial.radius)
        if kind(v, trial.path, trial.target, trial.radius, 1.25) == "excursion":
            yield recent(trial.path, v.entry)


def cutoffs(scores):
    if not scores:
        return None
    rank = (4 * len(scores) + 4) // 5
    return tuple(sorted(column, reverse=True)[rank-1] for column in zip(*scores))


def alarms(path, entry, stop, limits, settings):
    """The first flag per rule. Only the current prefix supplies a score."""
    if entry is None:
        return (None,) * 4
    fired = [entry, None, None, None]
    if limits is not None:
        for k in range(entry, stop if settings.repeated else entry+1):
            for j, (s, cutoff) in enumerate(zip(recent(path, k, settings.steps), limits), 1):
                if fired[j] is None and s >= cutoff:
                    fired[j] = k
            if all(x is not None for x in fired):
                break
    return tuple(fired)


@dataclass(frozen=True)
class Mark:
    moving_steps: int
    next_sample_exits: bool
    exposure: float | None


@dataclass(frozen=True)
class Event:
    label: str
    skipped: bool
    marks: tuple[Mark | None, ...]

    @property
    def entered(self):
        return self.label not in ("absent", "started")


def event(path, target, r, limits, settings=Settings(), direction=None):
    v = visit(path, target, r, settings.geometric)
    label = kind(v, path, target, r, settings.margin, direction)
    indices = alarms(path, v.entry, v.exit or len(path), limits, settings)
    marks = {}
    for k in set(indices) - {None}:
        last = v.exit if v.exit is not None else len(path)-1
        moving = sum(path[i] != path[i-1] for i in range(k+1, last+1))
        exposure = None
        if direction is not None and v.exit is not None:
            inside = fsum(abs(path[i] - path[i-1]) for i in range(k+1, last))
            clipped = until_boundary(path[last-1] - target, path[last] - target, r)
            exposure = (inside + clipped) / r
        marks[k] = Mark(moving, v.exit == k+1, exposure)
    return Event(label, v.status == "skipped", tuple(marks.get(k) for k in indices))


@dataclass(frozen=True)
class Result:
    person: int
    number: int
    goal: Event
    decoys: tuple[Event, Event]
    end_disagrees: bool
    outside_presses: int


def score(trial, limits, settings=Settings()):
    layout = LAYOUT[trial.number]
    path = trial.path
    if settings.collapse:
        path = tuple(point for point, _ in groupby(path))
    goal = event(path, trial.target, trial.radius, limits, settings)
    decoys = tuple(event(path, layout.decoy(sign, settings.near), layout.radius, limits,
                         settings, layout.direction) for sign in (-1, 1))
    return Result(trial.person, trial.number, goal, decoys, trial.end_disagrees, trial.outside_presses)
