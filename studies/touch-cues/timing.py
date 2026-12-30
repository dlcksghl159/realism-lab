"""A short command-level model. It cannot send anything to an actuator."""

from dataclasses import dataclass
from itertools import product
from typing import NamedTuple

Pair = tuple[int, int]
ZERO = (0, 0)
TEXTURES = {"off": ZERO, "light": (12, 8), "rolling": (144, 96)}
BRUSH = (16, 48)
ON, END, LIMIT = 40, 160, 192
WIDTHS = (6, 18, 40)
PERIODS = (4, 8, 16, 32)
STALLS = ("none", "onset", "release")
PUMPS = ("dense", "coupled", "offset")
MODES = ("start", "cache", "next", "change", "short", "long", "cost")


def require(condition, message):
    if not condition:
        raise ValueError(message)


def u16(pair: Pair) -> Pair:
    """Expand both 8-bit levels to SDL argument units, low frequency first."""
    require(
        len(pair) == 2 and all(type(n) is int and 0 <= n <= 255 for n in pair),
        "level out of range",
    )
    return pair[0] * 257, pair[1] * 257


class Voice(NamedTuple):
    start: int
    end: int
    levels: Pair


class Event(NamedTuple):
    ms: int
    origin: str
    low: int
    high: int
    deadline: int | None
    write: int


@dataclass
class Command:
    """Successful whole-gamepad commands in the tested SDL 3.4.22 subset.

    Store 8-bit levels because every 16-bit argument is exactly 257 times
    its level. Stop times come from joystick service. No autonomous timeout.
    """

    trace: list[Event] | None = None
    pair: Pair = ZERO
    deadline: int | None = None
    calls: int = 0
    writes: int = 0
    restarts: int = 0
    last_zero: int = -1

    def request(self, now, pair, duration_ms, origin="app"):
        require(0 <= now < 2000 and 0 <= duration_ms <= 65535, "outside the short test window")
        require(len(pair) == 2 and all(0 <= a <= 255 for a in pair), "level out of range")
        self.calls += origin == "app"
        changed = self.pair != pair
        if changed:
            self.writes += 1
            if pair == ZERO:
                self.last_zero = now
            elif self.last_zero == now:
                self.restarts += 1
            self.pair = pair
        # A successful repeat can still change the deadline.
        self.deadline = now + duration_ms if pair != ZERO and duration_ms else None
        if self.trace is not None:
            self.trace.append(Event(now, origin, *pair, self.deadline, int(changed)))

    def service(self, now):
        if self.deadline is not None and now >= self.deadline:
            self.request(now, ZERO, 0, "expiry")


def max_pair(live):
    return (
        max((v.levels[0] for v in live), default=0),
        max((v.levels[1] for v in live), default=0),
    )


def target(live, mode):
    """Return the pair and its absolute expiry. All layers are already live."""
    if not live:
        return ZERO, None
    if len(live) == 1:
        return live[0].levels, live[0].end
    ends = sorted({v.end for v in live})
    if mode in ("start", "cache"):
        return max_pair(live), live[-1].end
    if mode == "next":
        return max_pair(live), ends[0]
    if mode == "change":
        pair = max_pair(live)
        for boundary in ends:
            if max_pair([v for v in live if v.end > boundary]) != pair:
                return pair, boundary
        raise ValueError("expected a nonzero mix")
    a, b = live
    pair = a.levels[0] + b.levels[0], a.levels[1] + b.levels[1]
    require(max(pair) < 256, "timing study assumes spare range")
    if mode == "cost":
        require(b.end < a.end, "cost rule expects a brush inside a longer texture")
        mode = "short" if sum(a.levels) <= sum(b.levels) else "long"
    return pair, (ends[0] if mode == "short" else ends[-1])


def play(voices, mode, app, pump, record=False):
    """Submit known sources at application slots. Changes to expiry count.

    The application remembers its own most recent submission. It does not
    inspect the SDL model's internal state to decide whether to submit.
    """
    require(mode in MODES and len(app) == len(pump) == LIMIT, "unknown policy or schedule")
    sources = tuple(sorted(v for v in voices if v.levels != ZERO))
    output = Command([] if record else None)
    memo = (ZERO, None)
    previous = -1
    samples = []
    starts_only = mode in ("start", "cache")
    for now in range(LIMIT):
        if pump[now]:
            output.service(now)
        if app[now]:
            live = [v for v in sources if v.start <= now < v.end]
            if not starts_only or (live and live[-1].start > previous):
                pair, end = target(live, mode)
                if mode == "cache":
                    submit = pair != memo[0] or memo[1] is None or now >= memo[1]
                else:
                    submit = starts_only or memo != (pair, end)
                if submit:
                    output.request(now, pair, end - now if end is not None else 0)
                    memo = (pair, end)
            previous = now
        samples.append(output.pair)
    return samples, output


def clocks(width, period, phase, stall, service):
    require(0 <= phase < period and stall in STALLS and service in PUMPS, "bad grid")
    off = ON + width
    lo, hi = {"none": (0, 0), "onset": (ON, 70), "release": (off - 2, off + 33)}[stall]
    app = [(t == 0 or t % period == phase) and not lo <= t < hi for t in range(LIMIT)]
    if service == "coupled":
        return app, app
    return app, [service == "dense" or t % 11 == 5 for t in range(LIMIT)]


def scene(bed, width):
    return Voice(0, END, bed), Voice(ON, ON + width, BRUSH)


class Scores(NamedTuple):
    tests: int
    exact_ms: int
    absent_ms: int
    gap_ms: int
    excess_ms: int
    tap_l1: int
    after_l1: int
    tail_ms: int
    calls: int
    writes: int
    restarts: int
    any_change: int
    any_gap: int
    any_excess: int

    @property
    def error(self):
        return self.tap_l1 + self.after_l1


def score(voices, mode, app, pump):
    base, tap = voices
    control, _ = play([base], mode, app, pump)
    samples, state = play(voices, mode, app, pump)
    exact = absent = gap = excess = during = after = 0
    for i in range(tap.start, tap.end):
        x, y = samples[i]
        a, b = control[i]
        delta = (x - a, y - b)
        exact += delta == tap.levels
        absent += delta == ZERO
        during += abs(delta[0] - tap.levels[0]) + abs(delta[1] - tap.levels[1])
    a, b = base.levels
    for i in range(tap.end, base.end):
        x, y = samples[i]
        gap += samples[i] == ZERO and base.levels != ZERO
        excess += x > a or y > b
        after += abs(x - a) + abs(y - b)
    require(control[:END] == [base.levels] * END, "control texture interrupted")
    require(samples[:ON] == control[:ON], "unexpected change before tap")
    tail = sum(p != ZERO for p in samples[END:])
    require(state.pair == ZERO, "nonzero final state")
    return Scores(
        1,
        exact,
        absent,
        gap,
        excess,
        during,
        after,
        tail,
        state.calls,
        state.writes,
        state.restarts,
        int(absent < tap.end - tap.start),
        int(gap > 0),
        int(excess > 0),
    )


def investigations():
    """Yield matched cases for independent checks and aggregation."""
    for texture, width, stall, pump in product(TEXTURES, WIDTHS, STALLS, PUMPS):
        voices = scene(TEXTURES[texture], width)
        for period in PERIODS:
            for phase in range(period):
                app, service = clocks(width, period, phase, stall, pump)
                results = {key: score(voices, key, app, service) for key in MODES}
                yield (texture, width, stall, pump, period, phase), results


def outcomes(a, b):
    return (int(a < b), int(a == b), int(a > b))


def total(rows):
    return tuple(map(sum, zip(*rows, strict=True)))


def timing_rows(audit=None):
    timing = []
    choices = []
    starts = {}
    previous = None
    group = {}
    comparisons = []

    def finish(key):
        for mode in MODES:
            timing.append((*key, mode, *total(group[mode])))
        choices.append((*key, *total(comparisons)))

    for case, scores in investigations():
        key = case[:4]
        if key != previous:
            if previous is not None:
                finish(previous)
            previous = key
            group = {m: [] for m in MODES}
            comparisons = []
        if audit:
            audit(case, scores)
        if key[0] == "off" and key[3] == "dense":
            # This slice isolates missed starts from both clipping and delayed expiry.
            starts.setdefault((key[1], key[2], case[4]), []).append(scores["short"].exact_ms)
        for mode in MODES:
            group[mode].append(scores[mode])
        a, b, c = (scores[m].error for m in ("short", "long", "cost"))
        comparisons.append((*outcomes(a, b), int(c != min(a, b))))
    finish(previous)
    onset = []
    for (width, stall, period), lengths in starts.items():
        delays = [width - length for length in lengths if length]
        onset.append(
            (
                width,
                stall,
                period,
                len(lengths),
                len(delays),
                lengths.count(0),
                sum(delays),
                max(delays, default=None),
            )
        )
    return {"timing": timing, "choice": choices, "onset": onset}


def witnesses():
    dense = [True] * LIMIT
    bed, tiny = scene(TEXTURES["rolling"], 18)
    layers = [Voice(0, tiny.end, bed.levels), Voice(ON, END, bed.levels)]
    for label, voices in (("brush", (bed, tiny)), ("extend", layers)):
        for mode in ("start", "cache", "next", "change"):
            _, result = play(voices, mode, dense, dense, True)
            for event in result.trace:
                yield label, mode, *event
    for label in ("light", "rolling"):
        for mode in ("short", "long"):
            app, pump = clocks(18, 8, 0, "release", "dense")
            _, result = play(scene(TEXTURES[label], 18), mode, app, pump, True)
            for event in result.trace:
                yield label, mode, *event


def rounding():
    # A writer wakes at the start of a millisecond. No double rounding.
    for left in (1, 500, 999, 1000, 1001, 1999, 2000):
        for rule in ("floor", "ceil", "drop_short"):
            duration = left // 1000 if rule != "ceil" else (left + 999) // 1000
            output = Command()
            if duration or rule != "drop_short":
                output.request(40, BRUSH, duration)
            expiry = output.deadline
            held = 0
            for now in range(40, END):
                output.service(now)
                held += output.pair != ZERO
            active = int(output.pair != ZERO)
            output.request(END, ZERO, 0)
            require(output.pair == ZERO, "stop")
            yield left, rule, duration, expiry, held, active


HEADERS = {
    "onset": "width_ms stall period_ms phases started missed total_wait_ms max_wait_ms",
    "timing": "texture width_ms stall service mode " + " ".join(Scores._fields),
    "choice": "texture width_ms stall service short_lower tie long_lower cost_differs",
    "requests": "case mode time_ms origin low high deadline_ms driver_write",
    "round": "remaining_us rule duration_ms deadline_ms active_ms active_before_stop",
}
