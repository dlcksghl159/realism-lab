"""Synthetic application records. Decisions depend on delivered data only."""

from dataclasses import dataclass
from functools import lru_cache
from itertools import product
from math import cos, sin
from typing import NamedTuple

from geometry import (
    FORWARD,
    GUIDE,
    TIP,
    Matrix,
    Point,
    Pose,
    advance,
    minus,
    plus,
    pose,
    project,
    rotate,
    transpose,
)

TARGETS = range(24)
LATE = (6, 8, 11, 13)
CALIBRATION = 180
FIRST = pose(0.035, 0, -0.02, yaw=17)
SECOND = pose(-0.025, 0, 0.045, yaw=-13)
BASE = pose(0.21, 0.02, -0.05, yaw=-14, pitch=9)
OUTPUTS = ("ring", "bearing", "pen", "guide")
RULES = (
    "paired",
    "arrival",
    "early",
    "receipt",
    "deadline",
    "natural",
    "inverse",
    "assume",
    "suppress",
    "promote",
    "discard",
)
T, E, X = "T", "E", "-"  # tracked, valid estimate, unavailable


class Case(NamedTuple):
    motion: str
    offset: str
    link: str
    phase: int
    lead: int
    loss: str
    estimate: str
    delivery: str


def cases():
    factors = (
        ("coupled", "free"),
        ("identity", "offset"),
        ("known", "broken"),
        (0, 5),
        (10, 30),
        ("none", "hand", "view", "staggered"),
        ("exact", "held"),
        ("ordered", "late", "reversed"),
    )
    return (Case(*row) for row in product(*factors))


@dataclass(frozen=True, slots=True)
class Change:
    announced: int
    effective: int
    _old_from_new: Pose | None

    @property
    def known(self):
        return self._old_from_new is not None

    def read(self):
        if self._old_from_new is None:
            raise ValueError("origin relation unavailable")
        return self._old_from_new


@lru_cache(maxsize=64)
def transport(base, offset, change, rule):
    """Reuse the same rigid products over repeated synthetic runs."""
    if rule == "natural":
        return base @ change
    if rule == "inverse":
        change = change.inverse()
    return advance(base, offset, change, offset)


@dataclass(frozen=True, slots=True)
class Context:
    offset: Pose
    events: tuple[Change, ...]
    calibration: Pose | None

    def basis(self, target, cutoff, rule):
        """Return room_from_app for this packet. One session, one base type."""
        if self.calibration is not None and target >= CALIBRATION:
            return self.calibration
        base = self.offset  # initial room is the first natural frame
        for event in self.events:
            if cutoff < event.announced:
                continue
            clock = cutoff if rule == "deadline" else target
            if rule != "receipt" and clock < event.effective:
                continue
            if not event.known:
                if rule == "assume":
                    continue
                return None  # further relative changes cannot bridge this gap
            base = transport(base, self.offset, event.read(), rule)
        return base


@dataclass(frozen=True, slots=True)
class Channel:
    state: str
    _data: Point | Matrix | None

    def __post_init__(self):
        if self.state not in (T, E, X) or (self._data is None) != (self.state == X):
            raise ValueError("invalid channel encoding")

    def read(self):
        if self._data is None:
            raise ValueError("missing pose member")
        return self._data


def combine(a, b):
    if X in (a, b):
        return X
    return T if a == b == T else E


class Sample(NamedTuple):
    position: Channel
    axes: Channel

    @property
    def state(self):
        return combine(self.position.state, self.axes.state)


class Packet(NamedTuple):
    target: int
    revision: int
    arrival: int
    view: Sample
    active: bool
    hand: Sample

    @property
    def key(self):
        return self.target, self.revision


class Reading(NamedTuple):
    state: str
    value: tuple[float, ...] | None


EMPTY = Reading(X, None)
MISSING = (EMPTY,) * len(OUTPUTS)


def draw(record, base):
    """Ring, bearing, room pen tip and guide. No access to the hidden path."""
    if record is None:
        return MISSING
    view, hand = record.view, record.hand
    wrist = hand.state if record.active else X
    eye = view.state
    ring = bearing = pen = guide = EMPTY
    if record.active:
        orientation = combine(view.axes.state, hand.axes.state)
        if orientation != X:
            ray = rotate(hand.axes.read(), FORWARD)
            bearing = Reading(orientation, project(rotate(transpose(view.axes.read()), ray)))
    if wrist != X:
        tip = plus(hand.position.read(), rotate(hand.axes.read(), TIP))
        if base is not None:
            pen = Reading(wrist, base.point(tip))
    if eye != X:
        local_to_view = transpose(view.axes.read())
        center = view.position.read()
        if wrist != X:
            ring = Reading(combine(eye, wrist), project(rotate(local_to_view, minus(tip, center))))
        if base is not None:
            marker = base.inverse().point(GUIDE)
            guide = Reading(eye, project(rotate(local_to_view, minus(marker, center))))
    return ring, bearing, pen, guide


def relabel(result, rule, located):
    if rule == "suppress" and not located:
        return MISSING
    if rule == "promote":
        return tuple(Reading(T, p.value) if p.state == E else p for p in result)
    if rule == "discard":
        return tuple(EMPTY if p.state == E else p for p in result)
    return result


def select(delivered, target, rule):
    """One immutable record for the draw. Never re-run a command for a revision."""
    if rule == "arrival":
        return delivered[-1] if delivered else None
    available = (r for r in delivered if r.target == target)
    choose = min if rule == "early" else max
    return choose(available, key=lambda p: p.revision, default=None)


# Everything below this line belongs to the test harness.
@lru_cache(maxsize=128)
def path(motion, ms):
    a = ms / 40.0
    view = pose(
        0.024 * sin(a),
        0.012 * cos(a),
        0.021 * sin(1.1 * a),
        yaw=6 * sin(0.9 * a),
        pitch=5 * cos(0.8 * a),
        roll=3 * sin(a),
    )
    neutral = pose(0.12, -0.06, -0.42)
    if motion == "coupled":
        return view, view @ neutral
    hand = pose(
        0.11 + 0.061 * sin(1.7 * a),
        -0.06 + 0.022 * cos(a),
        -0.42 + 0.027 * cos(1.4 * a),
        yaw=22 * cos(1.6 * a),
        pitch=15 * sin(1.4 * a),
        roll=12 * cos(a),
    )
    return view, hand


def context(c):
    offset = BASE if c.offset == "offset" else Pose()
    first = None if c.link == "broken" else FIRST
    a, b = 90 + c.phase, 150 + c.phase
    # An independent reference is supplied after the unknown link.
    calibration = FIRST @ SECOND @ offset if first is None else None
    return Context(
        offset, (Change(a - c.lead, a, first), Change(b - c.lead, b, SECOND)), calibration
    )


@lru_cache(maxsize=128)
def actual_basis(offset, phase, target):
    # Direct construction in the room, independent of the event consumer.
    if target < 90 + phase:
        natural = Pose()
    elif target < 150 + phase:
        natural = FIRST
    else:
        natural = FIRST @ SECOND
    return natural @ (BASE if offset == "offset" else Pose())


# Two letters, position then orientation. Active joints always have both valid.
HAND = ("ET", "TE", "--", "--", "--", "EE", "ET")
VIEW = ("ET", "-T", "-T", "-T", "--", "ET", "ET")


def flags(c, k):
    view = hand = "TT"
    shift = 3 if c.loss == "staggered" else 0
    if c.loss in ("hand", "staggered") and 7 <= k <= 13:
        hand = HAND[k - 7]
    if c.loss in ("view", "staggered") and 7 + shift <= k <= 13 + shift:
        view = VIEW[k - 7 - shift]
    return view, hand


def estimates(c, k, revision):
    view, hand = path(c.motion, 10 * k - (4 if revision == 0 else 0))
    v, h = flags(c, k)
    if c.estimate == "held" and E in v + h:
        old_view = path(c.motion, 90 if c.loss == "staggered" else 60)[0]
        old_hand = path(c.motion, 60)[1]

        def replace(p, old, mask):
            return Pose(
                old.position if mask[0] == E else p.position,
                old.axes if mask[1] == E else p.axes,
            )

        return replace(view, old_view, v), replace(hand, old_hand, h)
    return view, hand


def packets(c):
    def report(pose_in_app, mask):
        p, r = mask
        return Sample(
            Channel(p, None if p == X else pose_in_app.position),
            Channel(r, None if r == X else pose_in_app.axes),
        )

    for k in TARGETS:
        if c.delivery == "late" and k == 16:
            continue
        target = 10 * k
        app_from_room = actual_basis(c.offset, c.phase, target).inverse()
        v, h = flags(c, k)
        for revision in (0, 1):
            arrival = target - (8 if revision == 0 else 4)
            if k in LATE:
                if c.delivery == "late" and revision == 1:
                    arrival = target + 7
                if c.delivery == "reversed" and revision == 0:
                    arrival = target - 3
            view, hand = estimates(c, k, revision)
            yield Packet(
                target,
                revision,
                arrival,
                report(app_from_room @ view, v),
                h != "--",
                report(app_from_room @ hand, h),
            )


def reference(c, k, revision, ideal=False):
    """Oracle takes the supplied pose in the room before it enters the app."""
    if revision is None:
        return MISSING
    view, hand = path(c.motion, 10 * k) if ideal else estimates(c, k, revision)
    v, h = flags(c, k)
    located = c.link == "known" or 10 * k < 90 + c.phase or 10 * k >= 180
    tip = hand.point(TIP)
    camera = view.inverse()

    def answer(mask, value):
        if "-" in mask:
            return EMPTY
        return Reading(E if "E" in mask else T, value)

    return (
        answer(v + h, project(camera.point(tip))),
        answer(v[1] + h[1], project(rotate((camera @ hand).axes, FORWARD))),
        answer(h, tip) if located else EMPTY,
        answer(v, project(camera.point(GUIDE))) if located else EMPTY,
    )


class Frame(NamedTuple):
    k: int
    key: tuple[int, int] | None
    expected: tuple[Reading, ...]
    ideal: tuple[Reading, ...]
    choices: dict[str, tuple[tuple[int, int] | None, tuple[Reading, ...]]]


def run(c):
    ctx = context(c)
    queue = sorted(packets(c), key=lambda r: r.arrival, reverse=True)
    delivered = []
    for k in TARGETS:
        target = k * 10
        cutoff = target - 2
        while queue and queue[-1].arrival <= cutoff:
            delivered.append(queue.pop())

        revision = 1
        if c.delivery == "late":
            if k in LATE:
                revision = 0
            if k == 16:
                revision = None
        key = None if revision is None else (target, revision)
        choices = {}
        selected = select(delivered, target, "paired")
        paired_base = ctx.basis(target, cutoff, "paired")
        paired = draw(selected, paired_base)
        for rule in RULES:
            if rule in ("paired", "suppress", "promote", "discard"):
                stamp = selected.key if selected else None
                result = relabel(paired, rule, paired_base is not None)
                choices[rule] = stamp, result
                continue
            record = select(delivered, target, rule) if rule in ("arrival", "early") else selected
            if record is None:
                choices[rule] = None, MISSING
            else:
                base = ctx.basis(record.target, cutoff, rule)
                if record is selected and base == paired_base:
                    choices[rule] = record.key, paired
                else:
                    choices[rule] = record.key, draw(record, base)
        yield Frame(k, key, reference(c, k, revision), reference(c, k, revision, True), choices)
