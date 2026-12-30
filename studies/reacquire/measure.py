"""Emit plain TSV to stdout. The default run aggregates matched policy comparisons."""

import argparse
from dataclasses import dataclass, field, fields
from math import dist, isfinite

from geometry import returns, sweep
from replay import E, OUTPUTS, RULES, T, X, Case, cases, flags, run

EPS = 0.000001  # in mm for the room tip, pixels otherwise
DEMO = Case("free", "offset", "broken", 0, 30, "staggered", "held", "late")


def error(i, a, b):
    if a.value is None or b.value is None:
        return None
    return dist(a.value, b.value) * (1000 if i == 2 else 1)


@dataclass(slots=True)
class Metric:
    """One output, one policy. Missing geometry has no numeric error."""

    tracked: int = 0  # required by the oracle
    estimated: int = 0
    compared: int = 0
    missing: int = 0
    extra: int = 0
    promoted: int = 0
    demoted: int = 0
    displaced: int = 0
    total: float = 0.0
    peak: float = 0.0
    ideal_sum: float = 0.0
    ideal_peak: float = 0.0

    @property
    def wrong_state(self):
        return self.missing + self.extra + self.promoted + self.demoted

    def count(self, i, expected, actual, ideal):
        self.tracked += expected.state == T
        self.estimated += expected.state == E
        if actual.state == X:
            self.missing += expected.state != X
            return None
        if expected.state == X:
            self.extra += 1
            return None
        self.compared += 1
        self.promoted += expected.state == E and actual.state == T
        self.demoted += expected.state == T and actual.state == E
        residual = error(i, expected, actual)
        deviation = error(i, ideal, actual)
        if not isfinite(residual) or not isfinite(deviation):
            raise ValueError("non-finite comparison")
        self.displaced += residual > EPS
        self.total += residual
        self.peak = max(self.peak, residual)
        self.ideal_sum += deviation
        self.ideal_peak = max(self.ideal_peak, deviation)
        return residual

    def absorb(self, other):
        for col in fields(self):
            name = col.name
            a, b = getattr(self, name), getattr(other, name)
            setattr(self, name, max(a, b) if name.endswith("peak") else a + b)


@dataclass(slots=True)
class Score:
    outputs: tuple = field(default_factory=lambda: tuple(Metric() for _ in OUTPUTS))
    rows: int = 0
    bad_key: int = 0
    bad_key_compared: int = 0
    same_ring_bad_key: int = 0
    same_ring_bad_state: int = 0
    same_ring_bad_pen: int = 0
    bearing_without_ring: int = 0
    exact_estimated_ring: int = 0

    def count(self, f, rule):
        key, actual = f.choices[rule]
        self.rows += 1
        self.bad_key += key != f.key
        residuals = [
            stat.count(i, f.expected[i], actual[i], f.ideal[i])
            for i, stat in enumerate(self.outputs)
        ]
        ring, _, pen, _ = residuals
        self.bad_key_compared += ring is not None and key != f.key
        self.bearing_without_ring += actual[0].state == X and actual[1].state == T
        if ring is not None and actual[0].state == E:
            self.exact_estimated_ring += error(0, actual[0], f.ideal[0]) <= EPS
        if ring is not None and ring <= EPS:
            self.same_ring_bad_key += key != f.key
            self.same_ring_bad_state += actual[0].state != f.expected[0].state
            self.same_ring_bad_pen += pen is not None and pen > EPS

    def absorb(self, other):
        self.rows += other.rows
        self.bad_key += other.bad_key
        self.bad_key_compared += other.bad_key_compared
        self.same_ring_bad_key += other.same_ring_bad_key
        self.same_ring_bad_state += other.same_ring_bad_state
        self.same_ring_bad_pen += other.same_ring_bad_pen
        self.bearing_without_ring += other.bearing_without_ring
        self.exact_estimated_ring += other.exact_estimated_ring
        for a, b in zip(self.outputs, other.outputs):
            a.absorb(b)


def measure(c):
    scores = {rule: Score() for rule in RULES}
    for frame in run(c):
        for rule, score in scores.items():
            score.count(frame, rule)
    return scores


def aggregate(rows):
    totals = {rule: Score() for rule in RULES}
    for scores in rows:
        for rule, score in scores.items():
            totals[rule].absorb(score)
    return totals


def row(*values):
    def cell(v):
        if v is None:
            return "NA"
        if isinstance(v, float):
            return f"{v:.6f}"
        return str(v)

    return "\t".join(cell(v) for v in values) + "\n"


def ledger(scores, c=None, header=True):
    """Key counts are run-level values repeated on the four output rows."""
    parts = []
    if header:
        parts.append(
            row(
                *(Case._fields if c else ()),
                "policy",
                "targets",
                "wrong_key",
                "wrong_key_ring_pair",
                "same_ring_wrong_key",
                "same_ring_wrong_state",
                "same_ring_wrong_pen",
                "T_bearing_no_ring",
                "E_ring_on_path",
                "output",
                "unit",
                "required_T",
                "required_E",
                "compared",
                "missing",
                "extra",
                "E_as_T",
                "T_as_E",
                "displaced",
                "mean",
                "peak",
                "mean_to_path",
                "peak_to_path",
            )
        )
    for rule, total in scores.items():
        for name, m in zip(OUTPUTS, total.outputs):
            parts.append(
                row(
                    *(c or ()),
                    rule,
                    total.rows,
                    total.bad_key,
                    total.bad_key_compared,
                    total.same_ring_bad_key,
                    total.same_ring_bad_state,
                    total.same_ring_bad_pen,
                    total.bearing_without_ring,
                    total.exact_estimated_ring,
                    name,
                    "mm" if name == "pen" else "px",
                    m.tracked,
                    m.estimated,
                    m.compared,
                    m.missing,
                    m.extra,
                    m.promoted,
                    m.demoted,
                    m.displaced,
                    m.total / m.compared if m.compared else None,
                    m.peak if m.compared else None,
                    m.ideal_sum / m.compared if m.compared else None,
                    m.ideal_peak if m.compared else None,
                )
            )
    return "".join(parts)


def signature(readings):
    return "".join(r.state for r in readings)


def trace():
    def stamp(key):
        return "NA" if key is None else f"{key[0]}.{key[1]}"

    lines = [
        row(
            "k",
            "target_ms",
            "view_PO",
            "hand_PO",
            "basis",
            "paired_key",
            "arrival_key",
            "paired_RBPG",
            "arrival_RBPG",
            "ring_to_path_px",
            "pen_to_path_mm",
            "guide_to_path_px",
        )
    ]
    for f in run(DEMO):
        correct, paired = f.choices["paired"]
        last, arrival = f.choices["arrival"]
        location = "initial" if f.k < 9 else "unknown" if f.k < 18 else "calibrated"
        lines.append(
            row(
                f.k,
                10 * f.k,
                *flags(DEMO, f.k),
                location,
                stamp(correct),
                stamp(last),
                signature(paired),
                signature(arrival),
                *(error(i, paired[i], f.ideal[i]) for i in (0, 2, 3)),
            )
        )
    return "".join(lines)


def levers():
    text = row(
        "offset_mm",
        "yaw_deg",
        "shifted",
        "pen_mm",
        "max_ring_px",
        "guide_left_px",
        "guide_center_px",
        "guide_right_px",
    )
    return text + "".join(row(*r) for r in sweep())


def recovery():
    text = row(
        "motion_mm",
        "method",
        "grip_gap_mm",
        "wrist_lag_mm",
        "pen_lag_mm",
        "ring_step_px",
        "ring_lag_px",
    )
    return text + "".join(row(*r) for r in returns())


def main():
    short = {"trace": trace, "sweep": levers, "recovery": recovery}
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("table", nargs="?", default="totals", choices=(*short, "totals", "runs"))
    table = p.parse_args().table
    if table in short:
        print(short[table](), end="")
    elif table == "runs":
        for i, c in enumerate(cases()):
            print(ledger(measure(c), c, header=i == 0), end="")
    else:
        print(ledger(aggregate(map(measure, cases()))), end="")


if __name__ == "__main__":
    main()
