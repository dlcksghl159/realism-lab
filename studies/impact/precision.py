"""Follow the sensitivity plan with exact Python fractions and three clock grids."""

import argparse
from bisect import bisect_left
from collections import Counter
from fractions import Fraction
from itertools import combinations
import json
from pathlib import Path

from cue_score import END, RATES, DELAYS, LIFETIMES, OFFSETS

CLOCKS = ("rounded_step", "fraction", "rounded_slot")


def clock_frames(rate, phase, clock):
    unit = Fraction(1_000_000, rate)
    start = unit * Fraction(phase, 128)
    if clock == "rounded_step":
        unit = round(unit)
        start = unit * phase // 128
    frames = [start + i * unit for i in range(-1, rate // 2 + 3)]
    if clock == "rounded_slot":
        frames = [(q + Fraction(1, 2)) // 1 for q in frames]
    return frames


def skip_window(regular, rate, onset):
    cut = bisect_left(regular, onset)
    return regular[:cut] + regular[cut + (rate + 19) // 20 :]


def rational():
    for rate in RATES:
        for phase in range(128):
            base = clock_frames(rate, phase, "fraction")
            for gap in OFFSETS:
                times = skip_window(base, rate, gap)
                for life in LIFETIMES:
                    samples = [q for q in times if 0 <= q < life]
                    for delay in DELAYS:
                        if samples:
                            first = samples[0]
                            next_off = times[bisect_left(times, life)]
                            poll = times[bisect_left(times, first + delay)]
                            metrics = [
                                float(first),
                                float(next_off),
                                len(samples),
                                float(poll),
                                first + delay < END,
                                poll < END,
                            ]
                        else:
                            metrics = [None, None, 0, None, False, False]
                        yield [rate, phase, gap, life, delay, *metrics]


def cases(rate, clock, gap):
    for phase in range(128):
        yield skip_window(clock_frames(rate, phase, clock), rate, gap)


def limit(times, life):
    """Last in-window poll minus the first visible cue. None means no visible cue."""
    i = bisect_left(times, 0)
    if times[i] >= life:
        return None
    return times[bisect_left(times, END) - 1] - times[i]


def report():
    rows, base, sweep = [], [], []
    for clock in CLOCKS:
        for rate in RATES:
            missing = {}
            for gap in OFFSETS:
                by_phase = list(cases(rate, clock, gap))
                missing[gap] = sum(limit(t, 25_000) is None for t in by_phase)
                assert all(limit(t, 150_000) is not None for t in by_phase)
            base.append([clock, rate, *missing.values()])

    for life in (75_000, 150_000):
        edges = {}
        for clock in CLOCKS:
            times = [limit(t, life) for t in cases(30, clock, 225_000)]
            assert None not in times
            edges[clock] = times
            for delay in (99_000, 99_999, 100_000, 100_001, 101_000):
                inclusive = sum(delay <= end for end in times)
                deferred = sum(delay < end for end in times)
                rows.append([life, clock, delay, inclusive, deferred])
        low, high = 95_000, 105_000
        for a, b in combinations(CLOCKS, 2):
            for defer in (False, True):

                def passed(end):
                    # Integer offsets in [low, high] under either ordering at equality.
                    last = -((-end) // 1) - 1 if defer else end // 1
                    return max(0, min(high, last) - low + 1)

                wins = Counter()
                for x, y in zip(edges[a], edges[b]):
                    left, right = passed(x), passed(y)
                    wins["a"] += left
                    wins["b"] += right
                    wins["different"] += abs(left - right)
                sweep.append(
                    [
                        life,
                        a,
                        b,
                        defer,
                        128 * (high - low + 1),
                        wins["a"],
                        wins["b"],
                        wins["different"],
                    ]
                )
    return {
        "missing_short_columns": ["clock", "rate", "start", "middle", "recovery"],
        "missing_short": base,
        "missing_held": 0,
        "boundary_columns": ["life_us", "clock", "delay_us", "same_poll", "next_poll"],
        "boundary": rows,
        "grid_columns": [
            "life_us",
            "clock_a",
            "clock_b",
            "defer",
            "n",
            "a_passed",
            "b_passed",
            "different",
        ],
        "grid": sweep,
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    group = parser.add_mutually_exclusive_group()
    group.add_argument("--write", action="store_true")
    group.add_argument("--traces", action="store_true")
    config = parser.parse_args()
    if config.traces:
        print(json.dumps(list(rational()), separators=(",", ":")))
    else:
        data = report()
        output = Path(__file__).with_suffix(".json")
        text = json.dumps(data, indent=2) + "\n"
        if config.write:
            output.write_bytes(text.encode("utf8"))
        if output.read_text(encoding="utf8") != text:
            raise SystemExit("the sensitivity table changed")
        print(len(data["boundary"]), "boundary rows and", len(data["grid"]), "paired grids")
