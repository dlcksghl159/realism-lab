"""Two separate source-level examples. No browser or native API calls."""

from dataclasses import dataclass
from typing import NamedTuple
from itertools import product

from timing import require, total

TAGS = ("4.5-stable", "4.6-stable")
NEXT = ("reverse", "stop")
READ_PERIODS = (4, 8, 16)
SCENES = ("same", "focus", "hide", "replug")
GUARDS = ("index", "connection", "owner", "request", "no_close")


class Record(NamedTuple):
    # All nonzero strengths are exact quarters. Time and duration are
    # representable without rounding in this test.
    stamp_us: int
    weak_quarters: int
    strong_quarters: int
    duration_s: float

    def arguments(self, tag):
        require(tag in (*TAGS, "4.5.1-stable"), "unknown source tag")
        weak = self.weak_quarters * 65535 // 4
        strong = self.strong_quarters * 65535 // 4
        low, high = (weak, strong) if tag == "4.5-stable" else (strong, weak)
        return low, high, int(self.duration_s * 1000)


@dataclass
class Bridge:
    tag: str
    record: Record | None = None
    handled_us: int = 0

    def read(self):
        if self.record is None or self.record.stamp_us <= self.handled_us:
            return None
        self.handled_us = self.record.stamp_us
        return self.record.arguments(self.tag)


def requests(delay, action):
    require(action in NEXT, "unknown second action")
    first = Record(40000, 3, 1, 0.125)
    second = (1, 3, 0.125) if action == "reverse" else (0, 0, 0.0)
    return first, Record(40000 + delay * 1000, *second)


def reads(tag, action, period, phase, gap):
    bridge = Bridge(tag)
    first, second = requests(gap, action)
    seen = []
    for ms in range(40, 41 + gap + period):
        if ms == 40:
            bridge.record = first
        if ms == 40 + gap:
            bridge.record = second
        if ms % period == phase:
            forwarded = bridge.read()
            if forwarded is not None:
                seen.append((ms, forwarded))
    return seen


def adapter_rows():
    for tag, action, period, gap in product(TAGS, NEXT, READ_PERIODS, range(17)):
        delivered = correct = equal_total = wait = 0
        for phase in range(period):
            seen = reads(tag, action, period, phase, gap)
            if len(seen) == 2:
                time, (low, high, _) = seen[0]
                delivered += 1
                wait += time - 40
                equal_total += low + high == 65534
                correct += low < high
        yield tag, action, period, gap, period, delivered, correct, equal_total, wait


def mapping_rows():
    for tag in (TAGS[0], "4.5.1-stable", TAGS[1]):
        for weak, strong in ((4, 0), (0, 4), (2, 2), (3, 1), (1, 3)):
            packet = Record(40000, weak, strong, 0.125)
            yield tag, weak, strong, *packet.arguments(tag)


class Key(NamedTuple):
    index: int
    connection: int
    owner: int
    request: int


@dataclass
class Page:
    """One supported effect at index zero. Each transition is ordered by the test."""

    visible: bool = True
    connected: bool = True
    generation: int = 1
    owner: int = 1
    revision: int = 0
    pending: Key | None = None
    deadline: int | None = None
    rejected: int = 0

    def identity(self):
        return Key(0, self.generation, self.owner, self.revision)

    def begin(self, now, length):
        require(self.visible and self.connected, "a supported visible actuator is required")
        self.revision += 1
        self.pending = self.identity()
        self.deadline = now + length
        return self.pending

    def finish(self):
        self.pending = None
        self.deadline = None

    def reset(self):
        if not self.visible:
            self.rejected += 1
            return
        require(self.connected, "no current actuator")
        self.finish()


class Outcome(NamedTuple):
    trials: int
    cut: int
    missing_ms: int
    hidden_attempts: int
    overrun_ms: int
    current_closes: int


def cleanup(scene, guard, delay):
    """Old application work runs delay ms after an initial preemption at 24.

    This delays our cleanup, independent of the timing of any promise.
    New requests precede stale work at the same time. Dismissal is explicit.
    """
    require(scene in SCENES and guard in GUARDS and 0 <= delay < 64, "unknown web example")
    page = Page()
    old = page.begin(0, 120)
    start = 24 if scene in ("same", "focus") else 32
    close = start + 24
    current = None
    missing = late = closed = 0
    for t in range(24, 88):
        if t == page.deadline:
            page.finish()
        if t == 24:
            if scene != "same":
                page.owner += 1
            if scene == "hide":
                page.visible = False
                page.finish()
            if scene == "replug":
                page.reset()
                page.connected = False
        if t == start:
            if scene == "replug":
                page.generation += 1
                page.connected = True
            page.visible = True
            current = page.begin(t, 48)
        if t == close and guard != "no_close" and page.pending == current:
            page.reset()
            closed += 1
        if t == 24 + delay and guard != "no_close" and page.connected:
            depth = GUARDS.index(guard) + 1
            if page.identity()[:depth] == old[:depth]:
                page.reset()
        if start <= t < close:
            missing += page.pending != current
        if t >= close:
            late += page.pending == current
    return Outcome(1, int(missing > 0), missing, page.rejected, late, closed)


def handoff_rows():
    for scene, guard in product(SCENES, GUARDS):
        results = total(cleanup(scene, guard, delay) for delay in range(64))
        yield scene, guard, *results


HEADERS = {
    "adapter": "tag second period_ms gap_ms phases first_sent first_high_larger first_sum_ok "
    "first_total_wait_ms",
    "order": "tag weak_quarters strong_quarters sdl_low sdl_high sdl_ms",
    "handoff": "scene guard " + " ".join(Outcome._fields),
}
