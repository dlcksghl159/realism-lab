"""Reconstruct the measurements. Pass one table name to print it as TSV."""

from itertools import product
from math import cos, sin, tau

from strokes import (
    A,
    B,
    BOARDS,
    RATES,
    Integral,
    Stroke,
    bracket,
    distance,
    fit,
    invert,
    require,
    sample_quality,
    update_times,
)
from ink import HEADERS as EXTRA_HEADERS, extra_checks

QUALITY = "intervals step_px low_px high_px misses undecided split_edges split_limit_px"
HEADERS = {
    "clock": "shape view rule cue_ms shift_ms max_shift_ms speed_ratio length_px",
    "frames": "shape view rule hz phase skip " + QUALITY,
    "fit": "view rule hz phase beta r2 low_px high_px",
    "warp": "parameter rule cue_ms max_shift_ms max_tip_px",
    "bend": "rule hz phase skip " + QUALITY + " midpoint_px bridge_low_px bridge_high_px",
    "corner": "rule hz phase skip hold_samples corner_px into_px_s out_px_s",
    **EXTRA_HEADERS,
}
CADENCES = tuple(product(RATES, range(4), (0, 1)))


def timings(job, rule):
    clock = job.clock(rule)
    fixed = job.clock("panel")
    mark = job.span / 4
    cue = clock.at(mark)
    speeds = []
    peak = 0.0
    for i in range(4097):
        q = job.span * (i / 4096)
        speed = abs(job.projected(q)[1]) * clock.mass / job.density(rule, q)
        speeds.append(speed)
        peak = max(peak, abs(clock.at(q) - fixed.at(q)))
    return (
        1000 * cue,
        1000 * (cue - fixed.at(mark)),
        1000 * peak,
        max(speeds) / min(speeds),
        job.clock("distance").mass,
    )


def board_rows(shape, divisions=4096):
    """Keep the spiral comparison separate from the main oval."""
    rows = {"clock": [], "frames": [], "fit": []}
    for view in BOARDS[shape]:
        job = Stroke(shape, view, divisions)
        rules = ["panel", "screen", "distance"]
        if shape == "spiral":
            rules.append("steeper")
        for rule in rules:
            key = shape, view, rule
            clock = job.clock(rule)
            rows["clock"].append((*key, *timings(job, rule)))
            for rate, phase, skip in CADENCES:
                times = update_times(rate, phase, skip)
                params = [clock.parameter(t) for t in times]
                quality = sample_quality(job.point, params, job.bound)
                rows["frames"].append((*key, rate, phase, skip, *quality))
            if shape == "oval":
                for rate, phase in product((4, 8, 12, *RATES), range(4)):
                    rows["fit"].append((view, rule, rate, phase, *fit(job, clock, rate, phase)))
    return rows


def warp_rows(n=4096):
    """Same oval. Reparameterization exposes a missing ds/du factor."""
    job = Stroke()
    rows = []
    for name, amp in (("angle", 0), ("warped", 0.65)):

        def angle(u):
            return u + amp * sin(u)

        def weight(u):
            q = angle(u)
            return (A * B) ** (1 / 3) / abs(complex(-A * sin(q), B * cos(q)))

        clocks = {
            "raw": Integral(lambda u: 1, tau, n),
            "omitted": Integral(weight, tau, n),
            "panel": Integral(lambda u: (A * B) ** (1 / 3) * (1 + amp * cos(u)), tau, n),
        }
        mark = invert(angle, tau / 4, 0, tau)
        for rule, clock in clocks.items():
            peak = tip = 0.0
            for i in range(4097):
                t = i / 4096
                mapped = angle(t * tau)
                peak = max(peak, abs(clock.at(t * tau) - mapped / tau))
                p = job.point(angle(clock.parameter(t)))
                tip = max(tip, abs(p - job.point(t * tau)))
            rows.append((name, rule, 1000 * clock.at(mark), 1000 * peak, tip))
    return rows


def bend(q):
    return complex(240 * q, 120 * q**3)


def bend_time(q):
    return 0.5 + (0.5 if q >= 0 else -0.5) * abs(q) ** (4 / 3)


def bend_rows(n=4096):
    # Distance integrated left to right with shifted domain [0,2].
    arc = Integral(lambda x: abs(complex(240, 360 * (x - 1) ** 2)), 2, n)

    def profile(q):
        return (bend_time(q) + arc.at(q + 1)) / 2

    clocks = {
        "panel": lambda t: (1 if t >= 0.5 else -1) * abs(2 * t - 1) ** 0.75,
        "distance": lambda t: arc.parameter(t) - 1,
        "mix": lambda t: invert(profile, t, -1, 1),
    }
    rows = []
    for rule, sample in clocks.items():
        for rate, phase, skip in CADENCES:
            times = update_times(rate, phase, skip)
            qs = [sample(t) if 0 < t < 1 else 2 * t - 1 for t in times]
            quality = sample_quality(bend, qs, 720)
            bridge = (None, None, None)
            for i in range(len(times) - 1):
                if times[i] < 0.5 < times[i + 1]:
                    a, b = qs[i : i + 2]
                    m = distance(bend((a + b) / 2), bend(a), bend(b))
                    bridge = m, *bracket(bend, a, b, 720)
            rows.append((rule, rate, phase, skip, *quality, *bridge))
    return rows


START, KNOT, END = complex(-210, 100), complex(-50, -110), complex(225, 100)


def corner(t, rule):
    require(0 <= t <= 1 and rule in ("linear", "quintic"), "invalid turn time or leg rule")

    def progress(u):
        return u if rule == "linear" else u**3 * (10 - 15 * u + 6 * u * u)

    if t < 0.31:
        return START + (KNOT - START) * progress(t / 0.31)
    if t > 0.35:
        return KNOT + (END - KNOT) * progress((t - 0.35) / 0.65)
    return KNOT


def corner_ink(start, end, rule):
    """Include a held corner even when no rendered frame landed on it."""
    require(start <= end, "times must be ordered")
    middle = [KNOT] if start < 0.31 and end > 0.35 else []
    return [corner(start, rule), *middle, corner(end, rule)]


def corner_rows():
    rows = []
    for rule in ("linear", "quintic"):
        for rate, phase, skip in CADENCES:
            times = update_times(rate, phase, skip, target=33)
            hits = sum(0.31 <= t <= 0.35 for t in times)
            # On each straight leg distance to a segment is convex along
            # the spatial line, so the only possible missed extremum is the bend.
            before = max(t for t in times if t <= 0.33)
            after = min(t for t in times if t >= 0.33)
            gap = distance(KNOT, corner(before, rule), corner(after, rule))
            incoming = 0.0 if rule == "quintic" else abs(KNOT - START) / 0.31
            outgoing = 0.0 if rule == "quintic" else abs(END - KNOT) / 0.65
            rows.append((rule, rate, phase, skip, hits, gap, incoming, outgoing))
    return rows


def measurements():
    rows = board_rows("oval")
    for k, v in board_rows("spiral").items():
        rows[k].extend(v)
    rows["warp"] = warp_rows()
    rows["bend"] = bend_rows()
    rows["corner"] = corner_rows()
    rows.update(extra_checks(rows["frames"]))
    return rows


def cell(x):
    if x is None:
        return "-"
    if isinstance(x, float):
        return f"{x:.7f}" if abs(x) >= 0.00000005 else "0.0000000"
    return str(x)


def report(name, rows):
    header = HEADERS[name].split()
    table = ["\t".join(header)]
    for row in rows:
        require(len(row) == len(header), (name, row))
        table.append("\t".join(cell(x) for x in row))
    return "\n".join(table) + "\n"


if __name__ == "__main__":
    import sys

    if len(sys.argv) != 2 or sys.argv[1] not in HEADERS:
        raise SystemExit("Pass one table name from " + ", ".join(HEADERS))
    name = sys.argv[1]
    print(report(name, measurements()[name]), end="")
