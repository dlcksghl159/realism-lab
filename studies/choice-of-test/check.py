"""Check the constructed parcel comparison offline. No observations from players."""

import argparse
from collections import Counter
from fractions import Fraction as F
from itertools import combinations, product
from pathlib import Path
import sys

sys.dont_write_bytecode = True
from chart import diagram
sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "skills" / "realism-lab" / "scripts"))
from first_try import Counts, HISTORIES, PARCELS, compare, difference, parse


HERE = Path(__file__).resolve().parent
DEADLINE = 10
GAIN = 2
Time = int | None
Schedule = tuple[Time, ...]
Trace = dict[tuple[str, str], Schedule]


def require(ok: bool, message: str):
    if not ok:
        raise ValueError(message)


def scripts() -> Trace:
    """Read the paired inputs from the published plan, preserving script order."""
    plan = (HERE / "plan.md").read_text("utf8")
    table = {key: [] for key in product(("A", "B"), PARCELS)}
    for row in plan.splitlines():
        if not row.startswith("| "):
            continue
        cells = [s.strip() for s in row.strip("|").split("|")]
        if not cells[0].isdigit():
            continue
        script, kind, a, b = cells
        group = "match" if kind == "Match" else "other"
        require(kind in ("Match", "Nonmatch"), "Unexpected script kind")
        require(int(script) == 1 + len(table["A", "match"]) + len(table["A", "other"]),
                "Out-of-order script")
        for version, text in (("A", a), ("B", b)):
            tick = None if text == "—" else int(text)
            require(tick is None or 3 <= tick < 20, "Script outside sweep horizon")
            table[version, group].append(tick)
    require(len(table["A", "match"]) == 6 and len(table["A", "other"]) == 4,
            "Expected six matches and four other parcels")
    return {k: tuple(v) for k, v in table.items()}


def shift(times: Schedule, gain: int) -> Schedule:
    return tuple(t - gain if t is not None else None for t in times)


def accepted(t: Time, deadline: int) -> bool:
    return t is not None and 0 <= t < deadline


def count(times: Schedule, deadline: int) -> Counts:
    require(all(t is None or 0 <= t < 20 for t in times), "Command outside observation")
    hits = sum(accepted(t, deadline) for t in times)
    late = sum(t is not None and t >= deadline for t in times)
    return Counts(len(times), hits, late, times.count(None), 0)


def success_mean(times: Schedule, deadline: int) -> str:
    subset = [t for t in times if accepted(t, deadline)]
    return str(F(sum(subset), len(subset))) if subset else "—"


def delta(a: Schedule, b: Schedule, d: int) -> F:
    return F(count(b, d).accepted, len(b)) - F(count(a, d).accepted, len(a))


def split_tests(a: Schedule, b: Schedule, d: int, gain: int) -> list[tuple[str, F, F]]:
    """One execution order per script. Denominators change with the question."""
    cases = []
    n = len(a)
    require(n == len(b) and n % 2 == 0, "Unbalanced scripts")
    for b_first in combinations(range(n), n // 2):
        a1 = b1 = a2 = b2 = 0
        for i, (ta, tb) in enumerate(zip(a, b)):
            if i in b_first:
                b1 += accepted(tb, d)
                a2 += accepted(None if ta is None else ta - gain, d)
            else:
                a1 += accepted(ta, d)
                b2 += accepted(None if tb is None else tb - gain, d)
        first = F(b1 - a1, n // 2)
        pooled = F(b1 + b2 - a1 - a2, n)
        cases.append((" ".join(str(i + 1) for i in b_first), first, pooled))
    return cases


def average(xs: list[F]) -> F:
    return sum(xs, F()) / len(xs)


def verify_counts(raw: Trace):
    """Exercise the worksheet reader on known cases and malformed copies in memory."""
    lines = (HERE.parents[1] / "skills" / "realism-lab" / "scripts" / "first_try.tsv").read_text("utf8").splitlines()
    blank = parse(lines)
    require(all(not c.assigned for c in blank.values()), "Worksheet must start empty")
    require(compare(blank).count("no comparison") == 6, "Unassigned is not a zero rate")

    def sample(history, p):
        times = raw[history[-1], p]
        return count(shift(times, GAIN if len(history) == 2 else 0), DEADLINE)

    records = [lines[0]]
    for h, p in product(HISTORIES, PARCELS):
        c = sample(h, p) if h not in ("AA", "BB") else Counts(0, 0, 0, 0, 0)
        records.append("\t".join(map(str, (h, p, c.assigned, c.accepted, c.late, c.silent, 0))))
    run = parse(records)
    require(run["AB", "match"] == sample("AB", "match"), "Second position lost")
    require("B minus A -1/6" in compare(run), "First attempts must stay separate")
    require("AB minus BA 1/3" in compare(run), "Switch order is reversed")
    run["B", "match"] = Counts(6, 3, 0, 0, 3)
    require("B minus A [-1/6, 1/3]" in compare(run), "Missing outcomes lost")
    require("B 3..6/6" in compare(run), "Missing opportunities dropped")
    for bad in [
        lines[1:], lines[:-1], lines + [lines[-1]],
        [*lines[:-1], "BA\tother\t1\t1\t0\t0\t0"],
        [*lines[:-1], "BA\tother\t2\t0\t1\t0\t0"],
        [*lines[:-1], "BA\tother\t1\t-1\t0\t2\t0"],
        [*lines[:-1], "BA\tother\t1\t0\t0\t0\t1\textra"],
        [*lines[:-1], "BA\twrong\t0\t0\t0\t0\t0"],
    ]:
        try:
            parse(bad)
        except ValueError:
            continue
        raise ValueError("Invalid worksheet accepted")


def uncertainty(a: Schedule, b: Schedule) -> tuple[F, F]:
    """Erase the outcomes of late B matches only. Enumerate all completions."""
    ca, cb = count(a, DEADLINE), count(b, DEADLINE)
    masked = Counts(cb.assigned, cb.accepted, 0, cb.silent, cb.late)
    lo, hi = difference(ca, masked)
    possibilities = [
        F(cb.accepted + sum(bits), cb.assigned) - F(ca.accepted, ca.assigned)
        for bits in product((0, 1), repeat=masked.unknown)
    ]
    require((lo, hi) == (min(possibilities), max(possibilities)), "Incomplete range")
    require(lo < 0 < hi, "The erased rows must leave the lead unresolved")
    return lo, hi


def report(raw: Trace) -> str:
    a, b = raw["A", "match"], raw["B", "match"]
    a2, b2 = shift(a, GAIN), shift(b, GAIN)
    d = DEADLINE
    require(count((0, d - 1, d, 19, None), d) == Counts(5, 2, 2, 1, 0),
            "The closing tick is late")
    require(not accepted(-1, d), "Early command counted")
    require(delta(a, b, d) < 0 < delta(a2, b2, d), "Planned lead did not change")
    require(delta(a2, b, d) < 0, "Same-version exception did not change the lead")
    require(success_mean((None, d), d) == "—", "Undefined mean needs no value")

    rows = [
        "# Exact results for the scripted parcels",
        "",
        "Each version in [the plan](plan.md) has six matches and "
        "four nonmatches. Each script can be replayed in both orders. These are "
        "constructed opportunities, with no player data.",
        "",
        "## Full replay",
        "",
        "Tick 10 closes the gate. The mean is over accepted matches only.",
        "",
        "| History | Accepted matches | Late matches | Mean tick on accepted matches | "
        "Accepted nonmatches | Silent nonmatches |",
        "| --- | ---: | ---: | ---: | ---: | ---: |",
    ]
    for h in ("A", "B", "AB", "BA"):
        gain = 0 if len(h) == 1 else GAIN
        t = shift(raw[h[-1], "match"], gain)
        m = count(t, d)
        o = count(shift(raw[h[-1], "other"], gain), d)
        require(o == Counts(4, 1, 0, 3, 0), "Nonmatch control changed")
        rows.append(f"| {h} | {m.accepted}/{m.assigned} | {m.late} | {success_mean(t, d)} "
                    f"| {o.accepted}/{o.assigned} | {o.silent} |")
    ordered_ab, ordered_ba = delta(a, b2, d), delta(a2, b, d)
    rows += [
        "",
        "Read a two-letter history at its last letter. AB is B on the second encounter "
        "after A. All contrasts are differences in accepted match fractions, B minus A.",
        "",
        "| Question | Difference |",
        "| --- | ---: |",
        f"| B first against A first | {delta(a, b, d)} |",
        f"| B after A against A first | {ordered_ab} |",
        f"| B first against A after B | {ordered_ba} |",
        f"| Equal weight on the two mixed orders | {(ordered_ab + ordered_ba) / 2} |",
        f"| BB against AA with the common gain | {delta(a2, b2, d)} |",
        f"| BB against AA with zero gain on BB alone | {delta(a2, b, d)} |",
        "",
        "## Boundary sweep",
        "",
        "Fractions below use all matches. Positive favors B. Each gain column gives "
        "the equal-order contrast when that many ticks are saved on the second encounter.",
        "",
        "| Closing tick | First only | Gain 0 | Gain 1 | Gain 2 | Gain 3 |",
        "| ---: | ---: | ---: | ---: | ---: | ---: |",
    ]
    for deadline in range(8, 15):
        first = delta(a, b, deadline)
        cells = [deadline, first]
        for g in range(4):
            ab = delta(a, shift(b, g), deadline)
            ba = delta(shift(a, g), b, deadline)
            pooled = (ab + ba) / 2
            require(pooled == (first + delta(a, b, deadline + g)) / 2, "Shift identity")
            near_a = sum(t is not None and deadline <= t < deadline + g for t in a)
            near_b = sum(t is not None and deadline <= t < deadline + g for t in b)
            require(pooled == first + F(near_b - near_a, 2 * len(a)), "Boundary counts")
            require(g != 0 or pooled == first, "Unexpected zero-gain change")
            trials = split_tests(a, b, deadline, g)
            require(len(trials) == 20, "Missing split")
            require(average([row[1] for row in trials]) == first, "First split mean")
            require(average([row[2] for row in trials]) == pooled, "Pooled split mean")
            cells.append(pooled)
        rows.append("| " + " | ".join(map(str, cells)) + " |")

    trials = split_tests(a, b, d, GAIN)
    rows += [
        "",
        "## One order per match script",
        "",
        "Assign three scripts to B first, the remainder to A first. Each script then "
        "gets the other version. Every one of the 20 assignments has equal weight. "
        "The first comparison has three observations per version. Pooling both "
        "positions gives six per version. The nonmatch check stays separate.",
        "",
        "| Comparison | A leads | Ties | B leads | Mean difference |",
        "| --- | ---: | ---: | ---: | ---: |",
    ]
    for i, name in enumerate(("First only", "Both positions"), 1):
        values = [r[i] for r in trials]
        hist = Counter((v > 0) - (v < 0) for v in values)
        require(all(hist[s] for s in (-1, 0, 1)), "Expected opposite leads and ties")
        rows.append(f"| {name} | {hist[-1]} | {hist[0]} | {hist[1]} | {average(values)} |")

    lo, hi = uncertainty(a, b)
    rows += [
        "",
        "| Scripts on B first | First only | Both positions |",
        "| --- | ---: | ---: |",
        *(f"| {ids} | {first} | {pooled} |" for ids, first, pooled in trials),
        "",
        "## Missing outcomes and action controls",
        "",
        "If all three late B outcomes on first matches disappear, the retained "
        "rows alone give 3/3 on B. Retain all six assignments and mark three "
        f"unknown. Across all eight completions, B minus A runs from {lo} to {hi}. "
        "Known late commands count as misses in the full replay.",
        "",
        "| Control | Accepted matches | Accepted nonmatches |",
        "| --- | ---: | ---: |",
    ]
    for label, t in (("Always at tick 1", 1), ("Always silent", None)):
        m, o = count((t,) * 6, d), count((t,) * 4, d)
        require((m.accepted, o.accepted) == ((6, 4) if t else (0, 0)), "Control failed")
        rows.append(f"| {label} | {m.accepted}/6 | {o.accepted}/4 |")
    return "\n".join(rows) + "\n"


def figure(raw: Trace) -> str:
    def panel(version, gain):
        ticks = shift(raw[version, "match"], gain)
        return ticks, count(ticks, DEADLINE).accepted

    return diagram([
        ("A   Above parcel", panel("A", 0), panel("A", GAIN), "B"),
        ("B   Beside ticket", panel("B", 0), panel("B", GAIN), "A"),
    ], DEADLINE)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    output = parser.add_mutually_exclusive_group()
    output.add_argument("--report", action="store_true", help="Print regenerated Markdown")
    output.add_argument("--svg", action="store_true", help="Print regenerated SVG")
    args = parser.parse_args()
    raw = scripts()
    verify_counts(raw)
    expected = report(raw)
    chart = figure(raw)
    if args.report or args.svg:
        sys.stdout.buffer.write((expected if args.report else chart).encode("utf8"))
        return
    actual = (HERE / "results.md").read_text("utf8")
    require(actual == expected, "results.md differs from --report")
    require((HERE / "ticks.svg").read_text("utf8") == chart, "ticks.svg differs from --svg")
    print("OK: 10 input scripts, 28 boundary cases x 20 order assignments, "
          "8 completions, action controls, worksheet, results.md and ticks.svg")


if __name__ == "__main__":
    main()
