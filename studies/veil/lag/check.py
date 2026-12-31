"""Rebuild the stop comparisons. Python 3.10+, standard library only."""
import argparse
from collections import Counter
from dataclasses import dataclass
from decimal import Decimal, localcontext
from difflib import unified_diff
from fractions import Fraction as F
from functools import lru_cache
from itertools import product
from pathlib import Path

HERE = Path(__file__).resolve().parent
P = F(1, 60)
SPEED = 4
TARGETS = (12, 20, 28, 16, 40)
ENDPOINTS = ((12, 28), (16, 40))
SCRIPTS = ("on", "early", "late", "fixed", "growing", "hitch")
WAIT = (0, 3)  # extra periods
SCHEDULES = tuple(product(range(4), (False, True), (True, False)))
CLOCKS = ("event", "drawn", "shown0", "shown2")


@dataclass(frozen=True)
class Stop:
    event: F
    handler: F
    positions: tuple[F, ...]


def ms(periods):
    return int(1000 * periods * P)


def command(t, script, wait):
    e = t
    if script == "early":
        e *= F(99, 100)
    elif script == "late":
        e *= F(101, 100)
    elif script == "fixed":
        e += 3 * P
    h = e + wait * P
    if script in ("growing", "hitch"):
        h += t / 100
    if script == "hitch" and t == 5:
        h += 2 * P
    return e, h


def stop(d, script, wait, schedule):
    t = F(d, SPEED)
    e, h = command(t, script, wait)
    quarter, missed, include = schedule
    phase = F(quarter, 4)
    skip = (t / P - phase) // 1 if missed else None

    def last(boundary):
        # Shift the scoring boundary back for a delayed presentation.
        index = boundary / P - phase
        k = index // 1
        if not include and k == index:
            k -= 1
        if k == skip:
            k -= 1
        return SPEED * P * (k + phase) if k >= 0 else F(0)

    return Stop(e, h, (SPEED * e, last(h), last(e), last(e - 2 * P)))


def replay(d, script, wait, schedule):
    """Independent integer replay. Walk each scheduled draw at 6,000 ticks/s."""
    q, miss, inclusive = schedule
    tick = 1500 * d
    shift = 15 * d
    e = tick + {"early": -shift, "late": shift, "fixed": 300}.get(script, 0)
    h = e + 100 * wait
    if script == "growing":
        h += shift
    if script == "hitch":
        h += shift + (200 if d == 20 else 0)
    draws = list(range(q * 25, h + 1, 100))
    if miss:
        # The nominal missed draw can fall after an early command.
        full = range(q * 25, tick + 1, 100)
        if full[-1] in draws:
            draws.remove(full[-1])
    scores = [e]
    for limit, lag in ((h, 0), (e, 0), (e, 200)):
        last = 0
        for s in draws:
            if s + lag < limit or (inclusive and s + lag == limit):
                last = s
        scores.append(last)
    return Stop(F(e, 6000), F(h, 6000), tuple(F(s, 1500) for s in scores))


def run():
    cases = {}
    for key in product(TARGETS, SCRIPTS, WAIT, SCHEDULES):
        result = stop(*key)
        if result != replay(*key):
            raise ValueError(f"Replay disagrees at {key}")
        cases[key] = result
    assert len(cases) == 960
    return cases


def number(value):
    if isinstance(value, F):
        return Decimal(value.numerator) / Decimal(value.denominator)
    return Decimal(value)


@lru_cache(maxsize=None)
def log_gain(d, s):
    return number(F(d, 1) / s).ln()


def table(columns, records):
    def cell(value):
        if isinstance(value, (F, Decimal)):
            return format(number(value), ".9f")
        return str(value)
    lines = [columns.replace(" ", "\t")]
    for row in records:
        assert len(row) == len(columns.split())
        lines.append("\t".join(map(cell, row)))
    return "\n".join(lines) + "\n"


def trace(cases):
    # Exact fractions make the full sample available without storing another copy.
    for (d, script, wait, (q, miss, include)), r in cases.items():
        yield (script, ms(wait), d, q, int(miss), int(include),
               *map(str, (r.event, r.handler, *r.positions)))


def interval(values):
    return min(values), max(values)


def scores(cases):
    for d, script, wait, c in product(TARGETS, SCRIPTS, WAIT, range(4)):
        stops = [cases[d, script, wait, s].positions[c] for s in SCHEDULES]
        err = [pos - d for pos in stops]
        logs = [log_gain(d, pos) for pos in stops]
        n = len(stops)
        yield (script, ms(wait), d, CLOCKS[c], n,
               sum(x < 0 for x in err), err.count(0), sum(x > 0 for x in err),
               *interval(err), sum(err) / n, sum(map(abs, err)) / n,
               *interval(logs), sum(logs) / n)


def fits(cases):
    for script, wait, c, (d1, d2) in product(SCRIPTS, WAIT, range(4), ENDPOINTS):
        slopes, offsets, residuals = [], [], []
        for s in SCHEDULES:
            x, y = (cases[d, script, wait, s].positions[c] for d in (d1, d2))
            b = (y - x) / (d2 - d1)
            slopes.append(b)
            offsets.append(1000 * (x - b * d1) / SPEED)
            if (d1, d2) == (12, 28):
                residuals.append(cases[20, script, wait, s].positions[c] - (x + y) / 2)
        yield (script, ms(wait), CLOCKS[c], d1, d2, len(slopes),
               *interval(slopes), *interval(offsets),
               *(interval(residuals) if residuals else ("-", "-")))


def rivals():
    for wait in WAIT:
        yield "late", wait, "growing", wait
        yield "late", wait, "hitch", wait
    yield "fixed", 0, "on", 3


def wins(cases):
    comparisons = [("on", wait, "early", wait) for wait in WAIT] + list(rivals())
    for (left, a, right, b), d, c in product(comparisons, TARGETS, range(4)):
        counts = Counter()
        for s in SCHEDULES:
            x = abs(cases[d, left, a, s].positions[c] - d)
            y = abs(cases[d, right, b, s].positions[c] - d)
            counts[(x > y) - (x < y)] += 1
        yield (left, ms(a), right, ms(b), d, CLOCKS[c],
               counts[-1], counts[0], counts[1])


def age(record, step):
    def round_time(t):
        if not step:
            return t
        return (1000 * t / step + F(1, 2)) // 1
    return round_time(record.handler) - round_time(record.event)


def matching(cases):
    for (left, a, right, b), (d1, d2), c in product(rivals(), ENDPOINTS, range(4)):
        counts = Counter()
        for s in SCHEDULES:
            pair = [(cases[d, left, a, s], cases[d, right, b, s]) for d in (d1, d2)]
            match = all(x.positions[c] == y.positions[c] for x, y in pair)
            if d1 == 12:
                change = cases[20, left, a, s].positions[c] != cases[20, right, b, s].positions[c]
                counts["change"] += change
                counts["new"] += match and change
            if match:
                counts["same"] += 1
                for step in (0, 1, 100):
                    flags = [age(x, step) != age(y, step) for x, y in pair]
                    counts[step] += any(flags)
                    counts[step, "first"] += flags[0]
                    counts[step, "second"] += flags[1]
        yield (left, ms(a), right, ms(b), CLOCKS[c], d1, d2,
               len(SCHEDULES), counts["same"],
               counts["change"] if d1 == 12 else "-", counts["new"] if d1 == 12 else "-",
               counts[0], counts[1], counts[100], counts[100, "first"], counts[100, "second"])


def tables(cases):
    return {
        "scores.tsv": table(
            "script wait_ms target_m clock n short exact past min_m max_m mean_m "
            "mean_abs_m min_ln_gain max_ln_gain mean_ln_gain", scores(cases)),
        "fits.tsv": table(
            "script wait_ms clock d1_m d2_m n slope_min slope_max offset_min_ms "
            "offset_max_ms residual_min_m residual_max_m", fits(cases)),
        "wins.tsv": table(
            "left left_ms right right_ms target_m clock left_wins ties right_wins", wins(cases)),
        "rivals.tsv": table(
            "left left_ms right right_ms clock d1_m d2_m n same_ends different20 "
            "same_ends_different20 split_exact split_1ms split_100ms first_100ms second_100ms",
            matching(cases)),
    }


def audit(cases):
    assert len(SCHEDULES) == 16
    # Check every equal handler time, including endpoint matches by construction.
    for left, a, right, b in rivals():
        for d, schedule in product(TARGETS, SCHEDULES):
            x, y = (cases[d, script, w, schedule] for script, w in ((left, a), (right, b)))
            hitch = right == "hitch" and d == 20
            difference = 2 * P if hitch else 0
            assert y.handler - x.handler == difference
            assert y.positions[1] - x.positions[1] == SPEED * difference
    for _, _, _, _, _, _, left, tie, right in wins(cases):
        assert left + right + tie == len(SCHEDULES)
    for r in matching(cases):
        assert r[8] == (16 if r[4] == "drawn" else 0)
        assert r[11] == r[12] == r[13] == r[15] == r[8]
        assert r[14] == (r[8] if r[0] == "fixed" else 0)
    # Compare timestamp rounding at exact half steps and just below them.
    assert age(Stop(F(0), F(1, 20), ()), 100) == 1
    assert age(Stop(F(0), F(49, 1000), ()), 100) == 0


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--write", action="store_true", help="refresh only the tables and diagram")
    mode.add_argument("--cases", action="store_true", help="print 960 exact cases as TSV")
    args = parser.parse_args()
    cases = run()
    audit(cases)
    if args.cases:
        print(table("script wait_ms target_m phase_quarters miss include event_s handler_s "
                    "event_m drawn_m shown0_m shown2_m", trace(cases)), end="")
        return

    from figure import diagram
    with localcontext() as ctx:
        ctx.prec = 40
        files = tables(cases)
        files["stops.svg"] = diagram(cases, SCHEDULES)
    for name, expected in files.items():
        path = HERE / name
        if args.write:
            path.write_text(expected, encoding="utf-8", newline="\n")
        else:
            actual = path.read_text(encoding="utf-8")
            if actual != expected:
                diff = unified_diff(actual.splitlines(True), expected.splitlines(True),
                                    fromfile=name, tofile="rebuilt")
                raise SystemExit("".join(diff)[:1500] or f"Mismatch in {name}")

    rows = [r for r in matching(cases) if r[4] == "drawn"]
    print("960 stop cases checked by two calculations")
    print("Equal pairs of recorded stops", sum(r[8] for r in rows), "of", sum(r[7] for r in rows))
    print("Pairs split by the 20 m stop", sum(r[10] for r in rows if r[5] == 12),
          "of", sum(r[8] for r in rows if r[5] == 12))
    print("Pairs split by ages at 100 ms resolution", sum(r[13] for r in rows))
    print("Target / wait in ms / closer on time / tie / closer early")
    for r in wins(cases):
        if r[0] == "on" and r[5] == "drawn":
            print(r[4], r[1], *r[6:])
    print("Rebuilt" if args.write else "Verified", ", ".join(files))


if __name__ == "__main__":
    main()
