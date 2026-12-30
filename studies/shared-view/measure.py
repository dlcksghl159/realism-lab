"""Regenerate one measured TSV to stdout, e.g. python -S measure.py centers."""

import sys
from collections import Counter
from itertools import groupby, product
from math import dist
from statistics import mean

sys.dont_write_bytecode = True

from edges import edge_table  # noqa: E402
from fixture import (  # noqa: E402
    BOUNDED,
    DEPTHS,
    DISCRETE,
    LANES,
    OFFSETS,
    RULES,
    WIDTHS,
    Fixture,
    halfwidth,
    moving,
    recipients,
    required_shift,
    span,
    stress,
)
from follow import expanded_scan  # noqa: E402
from join import Rule, dot, move  # noqa: E402
from raster import PHASES, QUARTERS, area, runs, sampled, spans  # noqa: E402

EPS = 1e-7


def number(f):
    """Stable decimal summaries. All classifications use the unrounded values."""
    return f"{0 if abs(f) < 0.5e-6 else f:.6f}".rstrip("0").rstrip(".")


def tsv(rows):
    def cell(x):
        return number(x) if isinstance(x, float) else str(x)

    return "".join("\t".join(map(cell, row)) + "\n" for row in rows)


def counts(multiplicities):
    counter = Counter(multiplicities)
    if set(counter) - set(range(4)):
        raise ArithmeticError("unexpected multiplicity")
    return [counter[i] for i in range(4)]


def centers():
    yield ("rule", "z_m", "zero", "one", "two", "three", "q0_x_px@weight", "min_slope", "change")
    for rule, z in product(RULES, DEPTHS):
        j = Fixture(z).join(rule)
        marks = j.contributions((0, LANES[z]))
        locations = ",".join(f"{number(m.position[0])}@{number(m.weight)}" for m in sorted(marks))
        rates = (j.min_slope, j.deformation) if rule.ramp else ("-", "-")
        yield (
            rule.name,
            z,
            *counts(len(j.contributions(p)) for p in span(z)),
            locations or "-",
            *rates,
        )


def ranges(indices):
    parts = []
    for _, group in groupby(enumerate(indices), lambda it: it[1] - it[0]):
        values = [i for _, i in group]
        parts.append(str(values[0]) if len(values) == 1 else f"{values[0]}..{values[-1]}")
    return ",".join(parts) or "-"


def motion():
    yield ("rule", "z_m", "zero", "one", "two", "three", "count_ne_1", "zero_slope", "over_budget")
    for rule, z in product(RULES, DEPTHS):
        joins = [f.join(rule) for f in moving(z)]
        multiplicities = [len(j.contributions((0, LANES[z]))) for j in joins]
        yield (
            rule.name,
            z,
            *counts(multiplicities),
            ranges(i for i, k in enumerate(multiplicities) if k != 1),
            ranges(i for i, j in enumerate(joins) if rule.ramp and j.min_slope == 0),
            ranges(i for i, j in enumerate(joins) if rule.ramp and j.deformation > 0.5),
        )


def placements(j, point):
    """Compare three guesses. 'once' evaluates a blend at the input position."""
    return {
        "mid": point,
        "once": move(point, j.delta, -j.rule.weight(dot(point, j.normal))),
        "solve": j.pin(point),
    }


def pins():
    yield ("rule", "z_m", "method", "off", "mean_px", "peak_px", "max_return_px")
    for rule, z in product(BOUNDED, DEPTHS):
        j = Fixture(z).join(rule)
        errors = {}
        for q in span(z):
            (mark,) = j.contributions(q)
            for method, proposed in placements(j, q).items():
                errors.setdefault(method, []).append(
                    (dist(mark.position, proposed), dist(j.chart(proposed), q))
                )
        for method, pairs in errors.items():
            offsets, roundtrips = zip(*pairs)
            yield (
                rule.name,
                z,
                method,
                sum(x > EPS for x in offsets),
                mean(offsets),
                max(offsets),
                max(roundtrips),
            )


def raster():
    yield (
        "rule",
        "z_m",
        "phase_px",
        "empty",
        "lost_positive",
        "one_run",
        "two_runs",
        "three_runs",
        "min_width",
        "max_width",
        "width_q0",
        "samples_q0",
    )
    for rule, z in product(DISCRETE, DEPTHS):
        f = Fixture(z)
        j = f.join(rule)
        widths = {iq: area(spans(j, iq / 4)) for iq in QUARTERS}
        for phase in PHASES:
            scan = sampled(rule, f.delta, phase)
            n = counts(runs(indices) for indices in scan.values())
            yield (
                rule.name,
                z,
                phase / 2,
                n[0],
                sum(widths[iq] > 0 and not indices for iq, indices in scan.items()),
                *n[1:],
                min(widths.values()),
                max(widths.values()),
                widths[0],
                len(scan[0]),
            )


def widths():
    yield ("eye_cm", "pin_m", "max_abs_shift_px", "linear_half_px", "cubic_half_px")
    for cm, anchor in product(OFFSETS, DEPTHS):
        peak = required_shift(anchor, cm)
        yield cm, anchor, float(peak), halfwidth("linear", peak), halfwidth("cubic", peak)


def profiles(kind, width):
    for f, normal in stress():
        w = width or halfwidth(kind, required_shift(f.anchor, f.cm))
        yield f, f.join(Rule(kind, w), normal)


def variants():
    for kind, width in product(("linear", "cubic"), (*WIDTHS, None)):
        yield kind, width, (f"{kind}{width}" if width else f"{kind}_fit")


def stress_rows():
    """All trials on request. The compact publication stores only summaries."""
    yield (
        "rule",
        "eye_cm",
        "pin_m",
        "z_m",
        "nx",
        "ny",
        "half_px",
        "shift_px",
        "normal_px",
        "min_slope",
        "change",
    )
    for kind, w, name in variants():
        for f, j in profiles(kind, w):
            yield (
                name,
                f.cm,
                f.anchor,
                f.z,
                *j.normal,
                j.rule.half,
                float(f.delta),
                j.d,
                j.min_slope,
                j.deformation,
            )


def sweep():
    yield (
        "rule",
        "cases",
        "fold",
        "zero_slope",
        "over_budget",
        "over_72",
        "min_slope",
        "max_change",
    )
    for kind, width, name in variants():
        joins = [j for _, j in profiles(kind, width)]
        yield (
            name,
            len(joins),
            sum(j.min_slope < 0 for j in joins),
            sum(j.min_slope == 0 for j in joins),
            sum(j.deformation > 0.5 for j in joins),
            sum(j.rule.half > 72 for j in joins),
            min(j.min_slope for j in joins),
            max(j.deformation for j in joins),
        )


def roles():
    yield ("sides", "need", "method", "shown", "missing", "extra", "right_count_wrong_owner")
    for sides, needed, policies in recipients():
        for name, shown in policies.items():
            need, sent = set(needed), set(shown)
            yield (
                sides,
                needed,
                name,
                shown,
                len(need - sent),
                len(sent - need),
                int(len(sent) == len(need) and sent != need),
            )


TABLES = {
    "centers": centers,
    "motion": motion,
    "pins": pins,
    "raster": raster,
    "widths": widths,
    "sweep": sweep,
    "roles": roles,
    "phase": expanded_scan,
    "edges": edge_table,
}


def tables():
    return {f"{name}.tsv": tsv(build()) for name, build in TABLES.items()}


if __name__ == "__main__":
    choices = {**TABLES, "expanded": stress_rows}
    if len(sys.argv) != 2 or sys.argv[1] not in choices:
        raise SystemExit(f"choose one table from {', '.join(choices)}")
    sys.stdout.buffer.write(tsv(choices[sys.argv[1]]()).encode("utf-8"))
