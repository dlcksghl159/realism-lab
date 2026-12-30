"""Replay synthetic contact cues. Python 3.10+, standard library, no file writes."""

# SPDX-License-Identifier: MIT
import argparse
import csv
import difflib
import sys
from functools import cache
from itertools import product
from pathlib import Path
from typing import NamedTuple


SECOND = 1_152_000  # Integer ticks for 1/64 of each frame, 48 kHz and milliseconds.
MS = SECOND // 1000
AUDIO = 128 * (SECOND // 48_000)
MOTOR = 4 * MS
SHORT = (8 + 6) * MS
LONG = SHORT + 24 * MS
RISE = 12 * MS
LIMIT = 12 * MS
LIFE = 20 * MS
NEXT = 50 * MS
RATES = (30, 60, 120, 144)
TRACES = ("Regular", "Short queue", "Lost start", "Held start")
MODES = ("Now", "Prepare", "Forecast", "Cap")


def check(ok, detail):
    if not ok:
        raise AssertionError(detail)


class Picture(NamedTuple):
    index: int
    prepared: int
    presented: int | None


@cache
def displays(rate, phase):
    """A missing presentation leaves the preceding picture on screen."""
    d, rem = divmod(SECOND, rate)
    check(rem == 0 and d % 64 == 0, rate)
    b = phase * (d // 64)
    traces = {}
    intervals = []
    for name, depth, lost in zip(TRACES, (2, 1, 2, 2), ((), (), (0, 1), (1, 2))):
        pictures = []
        for i in range(-1, 11):
            t = b + i * d
            pictures.append(Picture(i, t, None if i in lost else t + depth * d))
        visible = [f.presented for f in pictures if f.presented is not None]
        if lost:
            gaps = sorted(y - x for x, y in zip(visible, visible[1:]))
            intervals.append((visible[0], visible[-1], gaps))
        v, v2 = (
            next(f.presented for f in pictures if f.prepared >= t and f.presented is not None)
            for t in (0, NEXT)
        )
        first_survivor = len(lost) if 0 in lost else 0
        check(v == b + (depth + first_survivor) * d and v <= v2, pictures)
        traces[name] = (pictures, v, v2)
    check(intervals[0] == intervals[1], intervals)
    return b, b + 2 * d, traces


@cache
def batch(period, phase, ready, target, cap=None):
    """Choose the feasible command slot closest to target. Ties go earlier."""
    offset = phase * (period // 4)
    first = ready + (offset - ready) % period
    steps = max(0, (target - first + (period - 1) // 2) // period)
    if cap is not None:
        steps = min(steps, cap // period)
    chosen = first + steps * period

    # Independent search from phase zero's cycle. Include a slot beyond target.
    slots = [s for s in range(offset, max(ready, target) + period + 1, period) if s >= ready]
    if cap is not None:
        slots = [s for s in slots if s <= slots[0] + cap]
    check(chosen == min(slots, key=lambda s: (abs(s - target), s)), (chosen, slots))
    return chosen


def starts(period, phase, delay, b, p):
    return (
        batch(period, phase, 0, 0) + delay,
        batch(period, phase, b, b) + delay,
        batch(period, phase, 0, p - delay) + delay,
        batch(period, phase, 0, p - delay, LIMIT) + delay,
    )


def spread(v, a, h):
    return max(v, a, h) - min(v, a, h)


def timing(rate, trace):
    for k, ai, hi in product(range(64), range(4), range(4)):
        b, p, traces = displays(rate, k)
        v = traces[trace][1]
        audio = starts(AUDIO, ai, SHORT, b, p)
        motor = starts(MOTOR, hi, RISE, b, p)
        for times, quantum in ((audio, AUDIO), (motor, MOTOR)):
            now, _, forecast, cap = times
            check(now <= cap <= min(now + LIMIT, forecast), times)
            if v == p:
                check(abs(forecast - v) <= max(now - v, quantum // 2), times)
        w0 = spread(v, audio[0], motor[0])
        for mode, a, h in zip(MODES, audio, motor):
            wait = min(a, h) - min(audio[0], motor[0])
            yield k, ai, hi, mode, b, p, v, a, h, w0, wait


def profiles(actual, estimate):
    for k, ai in product(range(64), range(4)):
        _, p, traces = displays(60, k)
        v = traces["Regular"][1]
        now = batch(AUDIO, ai, 0, 0) + actual
        a = batch(AUDIO, ai, 0, p - estimate) + actual
        yield k, ai, v, now, a


def exposure(pictures, v, v2, mode, receipt_delay):
    """Only deliveries known by preparation time can end the retry."""
    end = min(v + LIFE, v2)
    receipt = None
    visible = []
    for i, b, shown in pictures:
        pending = receipt is None or receipt > b
        if mode == "Once":
            spark = i == 0
        else:
            spark = b < LIFE or (mode != "Age" and pending)
        spark = spark and 0 <= b < NEXT
        if shown is not None:
            visible.append((shown, spark))
            if spark and receipt is None:
                receipt = shown + receipt_delay

    covered = spill = 0
    for (t, lit), (u, _) in zip(visible, visible[1:]):
        if lit:
            check(v <= t < u <= v2, visible)
            inside = max(0, min(end, u) - t)
            covered += inside
            spill += u - t - inside
    # All four policies light a prefix of the eligible survivors or none.
    last = max((i for i, (_, lit) in enumerate(visible) if lit), default=-1)
    off = visible[last + 1][0] if last >= 0 else v
    missed = end - v - covered
    check((missed, spill) == (max(0, end - off), max(0, off - end)), visible)
    return end - v, missed, spill


def sparks(rate, trace, mode):
    for k in range(64):
        _, _, traces = displays(rate, k)
        pictures, v, v2 = traces[trace]
        delay = SECOND // rate if mode == "Retry + D" else 0
        yield k, v, v2, *exposure(pictures, v, v2, mode, delay)


def deadlines(actual, estimate):
    for age, ai in product(range(65), range(4)):
        ready = age * MS
        slot = batch(AUDIO, ai, ready, ready)
        first = slot + actual
        second = batch(AUDIO, ai, NEXT, NEXT) + actual
        admitted = estimate is None or (ready if estimate == 0 else slot + estimate) < NEXT
        yield age, ai, first, second, admitted


def choose_pair(now, target, earliest):
    """Joint search, with and without checking the earliest possible picture."""
    a0, h0 = now
    choices = list(product(range(a0, a0 + LIMIT + 1, AUDIO), range(h0, h0 + LIMIT + 1, MOTOR)))
    check(len(choices) == 20, choices)

    def score(pair):
        a, h = pair
        return spread(target, a, h), min(a, h), abs(a - target) + abs(h - target), a, h

    safe = [x for x in choices if spread(earliest, *x) <= spread(earliest, *now)]
    return min(choices, key=score), min(safe, key=score)


def pairs(rate):
    d = SECOND // rate
    for k, ai, hi in product(range(64), range(4), range(4)):
        b, p, _ = displays(rate, k)
        e = p - d
        a = starts(AUDIO, ai, SHORT, b, p)
        h = starts(MOTOR, hi, RISE, b, p)
        now, cap = (a[0], h[0]), (a[-1], h[-1])
        joint, guard = choose_pair(now, p, e)
        for mode, pair in (("Cap", cap), ("Joint", joint), ("Guard", guard)):
            # The spread difference is piecewise linear with at most four breakpoints.
            points = sorted({*pair, *now, e, p, p + 2 * d, e - d // 2, e + d // 2})
            deltas = [spread(t, *pair) - spread(t, *now) for t in points]
            check(deltas == sorted(deltas, reverse=True), (now, pair, points))
            if mode == "Guard":
                check(all(delta <= 0 for t, delta in zip(points, deltas) if t >= e), pair)
            if mode != "Cap":
                check(spread(p, *pair) <= spread(p, *now), pair)
            check(all(abs(x - p) >= abs(y - p) for x, y in zip(pair, cap)), pair)
            yield k, ai, hi, mode, p, *now, *cap, *pair


def rank(values, percent):
    return sorted(values)[(len(values) * percent - 1) // 100]


def mean(values):
    return sum(values) / len(values)


def ms(ticks):
    return f"{ticks / MS:.2f}"


def offset(values):
    return f"{ms(rank(values, 50))} / {ms(rank(list(map(abs, values)), 95))}"


def changes(pairs):
    delta = [new - old for new, old in pairs]
    better = sum(d < 0 for d in delta)
    worse = sum(d > 0 for d in delta)
    return f"{better} / {len(delta) - better - worse} / {worse}"


def report(export=None):
    lines = [
        "# Contact timing results",
        "",
        "Generated by [check.py](check.py) from the [design](plan.md). "
        "All times are synthetic milliseconds. "
        "Percentiles use nearest ranks. Comparisons use the exact times before rounding.",
    ]
    writer = csv.writer(sys.stdout, lineterminator="\n")

    def row(*cells):
        lines.append("| " + " | ".join(map(str, cells)) + " |")

    def panel(key, title, intro, headings, fields):
        lines.extend(["", "## " + title, "", intro, ""])
        row(*headings)
        row("---", *(["---:"] * (len(headings) - 1)))
        if export == key:
            writer.writerow(fields.split())

    panel(
        "timing",
        "Sound and vibration",
        "Each row reuses 1,024 triples of picture, audio and vibration phases. "
        "Offsets give signed median / p95 magnitude. Spread covers all three onsets. "
        "Wait is the additional time to the earlier of audio and vibration versus Now. "
        "Held start duplicates Regular for these onsets and is checked separately.",
        [
            "Trace",
            "Hz",
            "Send",
            "A − V",
            "H − V",
            "p95 abs(H − A)",
            "Mean spread",
            "p95 spread",
            "Spread smaller / tied / larger vs Now",
            "Mean wait",
        ],
        "trace hz k audio_phase motor_phase mode B P V A H spread_now extra_wait",
    )
    for rate in RATES:
        regular = list(timing(rate, "Regular"))
        for trace in TRACES:
            data = list(timing(rate, trace))
            if export == "timing":
                writer.writerows((trace, rate, *s) for s in data)
            if trace == "Held start":
                check(data == regular, rate)
                continue
            for mode in MODES:
                cells = [s[6:] for s in data if s[3] == mode]
                check(len(cells) == 1024, mode)
                av, hv, ha, width, before, extra = zip(
                    *(
                        (a - v, h - v, abs(h - a), spread(v, a, h), old, wait)
                        for v, a, h, old, wait in cells
                    )
                )
                row(
                    trace,
                    rate,
                    mode,
                    offset(av),
                    offset(hv),
                    ms(rank(ha, 95)),
                    ms(mean(width)),
                    ms(rank(width, 95)),
                    changes(zip(width, before)),
                    ms(mean(extra)),
                )

    panel(
        "profile",
        "Where the audio marker falls",
        "Regular 60 Hz with Forecast. Each row uses 256 pairs of picture and audio phases. "
        "Estimates and actual delays run from batch to accent. "
        "Offsets give signed median / p95 magnitude.",
        ["Actual", "Assumed", "A − V now", "A − V forecast", "Error smaller / tied / larger"],
        "actual assumed k audio_phase V A_now A_forecast",
    )
    for actual, estimate in ((SHORT, 8 * MS), (SHORT, SHORT), (LONG, SHORT), (LONG, LONG)):
        data = list(profiles(actual, estimate))
        if export == "profile":
            writer.writerows((actual, estimate, *s) for s in data)
        now = [n - v for _, _, v, n, _ in data]
        predicted = [a - v for _, _, v, _, a in data]
        row(
            ms(actual),
            ms(estimate),
            offset(now),
            offset(predicted),
            changes(zip(map(abs, predicted), map(abs, now))),
        )

    panel(
        "spark",
        "Exposure of the first spark",
        "64 picture phases per row. Missing counts and means use only positive opportunities, "
        "including total omissions. A dash means the two dents appeared together at every phase.",
        ["Trace", "Hz", "Rule", "No gap", "Missing / possible", "Mean missed", "Mean excess"],
        "trace hz mode k V V2 desired missed excess",
    )
    for rate, trace, mode in product(RATES, TRACES, ("Once", "Age", "Retry", "Retry + D")):
        data = list(sparks(rate, trace, mode))
        if export == "spark":
            writer.writerows((trace, rate, mode, *s) for s in data)
        possible = [(d, m, x) for _, _, _, d, m, x in data if d]
        n = len(possible)
        counts = f"{sum(m == d for d, m, _ in possible)} / {n}"
        missed = ms(mean([m for _, m, _ in possible])) if n else "—"
        excess = ms(mean([x for _, _, x in possible])) if n else "—"
        row(trace, rate, mode, 64 - n, counts if n else "—", missed, excess)

    panel(
        "deadline",
        "A late audio request",
        "260 receipt and audio phase pairs per row. Ties and reversals count admitted first "
        "accents compared with the second accent. Timely means strictly before 50 ms.",
        ["Actual", "Gate", "Admitted", "Late admitted", "Timely suppressed", "Ties", "Reversals"],
        "actual gate age_ms audio_phase A1 A2 admitted",
    )
    for actual in (SHORT, LONG):
        for gate, estimate in (("All", None), ("Receipt", 0), ("Short", SHORT), ("Long", LONG)):
            data = list(deadlines(actual, estimate))
            if export == "deadline":
                writer.writerows((actual, gate, *s) for s in data)
            sent = [(x, y) for _, _, x, y, ok in data if ok]
            late = sum(x >= NEXT for x, _ in sent)
            lost = sum(x < NEXT and not ok for _, _, x, _, ok in data)
            if estimate == actual:
                check(late == lost == 0, data)
            row(
                ms(actual),
                gate,
                len(sent),
                late,
                lost,
                sum(x == y for x, y in sent),
                sum(x > y for x, y in sent),
            )
    panel(
        "pair",
        "Joint scheduling",
        "Follow-up with the 12 ms cap. Each row covers 1,024 phase triples. "
        "Spread comparisons are against Now. "
        "The last column counts pairs with at least one larger absolute offset at P than Cap. "
        "The final two rates were added for this test.",
        [
            "Hz",
            "Choice",
            "Mean spread at P",
            "Mean wait",
            "Smaller / tied / worse at P",
            "Worse at E",
            "Worse at P + 2D",
            "Worse at E − D/2",
            "Larger offset",
        ],
        "hz k audio_phase motor_phase mode P A_now H_now A_cap H_cap A H",
    )
    for rate in (*RATES, 90, 180):
        d = SECOND // rate
        data = list(pairs(rate))
        if export == "pair":
            writer.writerows((rate, *s) for s in data)
        for mode in ("Cap", "Joint", "Guard"):
            cells = [s[4:] for s in data if s[3] == mode]
            width = [spread(p, a, h) for p, _, _, _, _, a, h in cells]
            before = [spread(p, a0, h0) for p, a0, h0, _, _, _, _ in cells]
            wait = [min(a, h) - min(a0, h0) for _, a0, h0, _, _, a, h in cells]
            worse = [
                sum(spread(p + t, a, h) > spread(p + t, a0, h0) for p, a0, h0, _, _, a, h in cells)
                for t in (-d, 2 * d, -3 * d // 2)
            ]
            trade = sum(
                abs(a - p) > abs(ac - p) or abs(h - p) > abs(hc - p) for p, _, _, ac, hc, a, h in cells
            )
            row(rate, mode, ms(mean(width)), ms(mean(wait)), changes(zip(width, before)), *worse, trade)
    return "\n".join(lines) + "\n"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--rows",
        choices=("timing", "profile", "spark", "deadline", "pair"),
        help="print one panel as paired CSV rows, times in 1/1152000 s ticks",
    )
    args = parser.parse_args()
    measured = report(args.rows)
    expected = Path(__file__).with_name("results.md").read_text(encoding="utf-8")
    if measured != expected:
        diff = difflib.unified_diff(
            expected.splitlines(True), measured.splitlines(True), "results.md", "replay"
        )
        sys.stderr.writelines(diff)
        raise SystemExit(1)
    if args.rows is None:
        print("Verified contact timing, audio profiles, spark exposure and late delivery.")


if __name__ == "__main__":
    main()
