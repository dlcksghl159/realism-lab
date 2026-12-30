"""Rebuild the tracking comparisons in memory. Python 3.10+, no assets."""

import argparse
import csv
import sys
from decimal import Decimal, localcontext
from difflib import unified_diff
from fractions import Fraction
from itertools import cycle, pairwise, product
from math import exp, expm1, floor, fsum, hypot, isclose, log, pi
from pathlib import Path
from struct import Struct
from typing import NamedTuple

# The default replay must work from a read-only checkout without creating a cache.
sys.dont_write_bytecode = True
from track import Axis, Curve, chord, drive, moments, segment, window  # noqa: E402

SNAPSHOT = Path(__file__).with_name("results.md")
HZ = 72000  # All display times and event times are integer multiples of this tick.
MS = HZ // 1000
END = 2 * HZ
K = log(2) / 0.080
LIMIT = 40
SCALE = 100
ROUTES = {
    "reverse": [(0, 6), (515, -6), (959, 0), (1250, 3), (1537, 0)],
    "pulse": [
        (0, 6),
        (77, 0),
        (132, -6),
        (287, 3),
        (483, 0),
        (505, -6),
        (547, 6),
        (722, 0),
        (903, -3),
        (1127, 0),
    ],
}
PHASES = range(16)
RATES = ("24", "30", "60", "120", "144", "uneven", "gap")


def close(actual, expected, tol=1e-10):
    if not isclose(actual, expected, abs_tol=tol, rel_tol=0.0):
        raise ValueError(f"Expected {expected} +/- {tol}, got {actual}")


def frames(rate):
    if rate == "uneven":
        t = 0
        for ms in cycle([8, 17, 11, 33, 12, 27, 9]):
            t = min(END, t + ms * MS)
            yield t
            if t == END:
                return
    else:
        step = HZ // (60 if rate == "gap" else int(rate))
        for t in range(step, END + 1, step):
            if rate != "gap" or not 26 * step < t < 32 * step:
                yield t


def acceleration_changes(events):
    """Construct the reference once, without any frame boundaries or filter state."""
    velocity = Fraction(0)
    for (tick, goal), (stop, _) in pairwise([*events, (END, 0)]):
        if velocity == goal:
            continue
        accel = LIMIT if goal > velocity else -LIMIT
        duration = min(Fraction(stop - tick, HZ), (goal - velocity) / accel)
        velocity += accel * duration
        yield tick / HZ, accel
        yield float(Fraction(tick, HZ) + duration), -accel


def reference(changes, t):
    """Sum each acceleration change's response directly from rest at time t."""
    positions, velocities, cameras = [], [], []
    for start, a in changes:
        if start >= t:
            break
        r = t - start
        positions.append(0.5 * a * r**2)
        velocities.append(a * r)
        cameras.append(a * (0.5 * r**2 - r / K + (1 - exp(-K * r)) / K**2))
    return Axis(fsum(positions), fsum(velocities), fsum(cameras))


class Sample(NamedTuple):
    seconds: float
    x_m: float
    speed_m_s: float
    end_speed_x_m: float
    mean_speed_x_m: float
    camera_m: float
    newest_camera_m: float
    chord_camera_m: float


def replay(route, rate, phase):
    events = [((ms + phase) * MS, goal) for ms, goal in ROUTES[route]]
    changes = list(acceleration_changes(events))
    state = Axis()
    end_x = mean_x = newest = line = chord_bound = 0.0
    prior = cursor = index = goal = 0
    for now in frames(rate):
        x0 = state.x
        while cursor < now:
            if index < len(events) and cursor == events[index][0]:
                goal = events[index][1]
                index += 1
            stop = min(now, events[index][0]) if index < len(events) else now
            h = (stop - cursor) / HZ
            old_v = state.v
            (state,) = drive((state,), (goal,), h, LIMIT, K)
            # Both alternatives get the same velocities and the same input splits.
            end_x += h * state.v
            mean_x += h * (old_v + state.v) / 2
            cursor = stop
        h = (now - prior) / HZ
        newest += -expm1(-K * h) * (state.x - newest)
        line = chord(line, x0, state.x, h, K)
        chord_bound += -expm1(-K * h) * (LIMIT * h**2 / 8 - chord_bound)
        close(line, state.c, chord_bound + 1e-12)
        prior = now
        oracle = reference(changes, now / HZ)
        close(state.x, oracle.x)
        close(state.v, oracle.v)
        close(state.c, oracle.c)
        yield Sample(now / HZ, state.x, state.v, end_x, mean_x, state.c, newest, line)


def run_peaks(route, rate, phase):
    peaks = [0.0] * 4
    for _, x, _, end, mean, camera, newest, line in replay(route, rate, phase):
        for i, d in enumerate((end - x, mean - x, newest - camera, line - camera)):
            peaks[i] = max(peaks[i], SCALE * abs(d))
    return peaks


def window_cases(dimension):
    for side, margin, speed in product(
        (-1, 1), (0, 0.25, 1, 3, 5, 12), (0.25, 0.5, 1, 1.5, 2, 3, 4)
    ):
        if dimension == "2D":
            for brake in (20, 40, 60):
                x = Curve(side * (60 - margin) / SCALE, side * speed, -side * brake)
                yield x, Curve(1 / SCALE), 60
        else:
            for vz, az in product((-1, 0, 1), (10, 20, 50)):
                x = Curve(side * (216 - margin) * 4 / 540, side * speed)
                unit = Curve(4 / 540, vz / 540, az / 540)
                yield x, unit, 216


def window_errors(x, unit, edge, h):
    # Compute in eye coordinates. Check invariance to a second, arbitrary split.
    eye = window(0, x, unit, h, -edge, edge)
    cut = h * 0.37
    mid = window(0, x, unit, cut, -edge, edge)
    close(eye, window(mid, x.after(cut), unit.after(cut), h - cut, -edge, edge))

    # A separate dense replay clips in screen coordinates, with no turn detection.
    sampled = 0.0
    count = 256
    for i in range(1, count + 1):
        t = h * i / count
        px = (x.at(t) - sampled) / unit.at(t)
        sampled += (px - min(edge, max(-edge, px))) * unit.at(t)
    bound = (abs(x.a) + edge * abs(unit.a)) * (h / count) ** 2 / 8
    close(eye, sampled, bound + 1e-12)

    # All test cases start with eye zero and the marker inside the interval.
    last_px = x.at(h) / unit.at(h)
    end_only_px = min(edge, max(-edge, last_px))
    final_px = (x.at(h) - eye) / unit.at(h)
    return abs(final_px - end_only_px), abs(eye - sampled) / unit.at(h)


def clock_offsets(hz):
    """One second after warm-up. Construct the rendered and physics poses separately."""
    dt = Fraction(1, 60)
    for frame in range(hz, 2 * hz):
        t = Fraction(frame, hz)
        index, remainder = divmod(t, dt)
        alpha = remainder / dt
        current = 6 * index * dt
        previous = 6 * (index - 1) * dt
        drawn = previous * (1 - alpha) + current * alpha
        delayed_eye = 6 * (t - dt)
        yield (drawn - current) * SCALE, (drawn - delayed_eye) * SCALE


def storage_test(origin, hz):
    """Two independent 1 s tests, rounding only the stored positions to binary32."""
    fp = Struct("<f")

    def store(x):
        return fp.unpack(fp.pack(x))[0]

    actor = camera = origin
    for _ in range(hz):
        actor = store(actor + 6 / hz)
        follow = segment(Axis(origin + 1, 0, camera), 0, 1 / hz, K)
        camera = store(follow.c)
    return actor - origin, SCALE * (origin + 1 - camera)


def checks():
    # Independent high-precision evaluation guards the short-interval series.
    with localcontext() as ctx:
        ctx.prec = 70
        for z in (1e-15, 1e-9, 0.00099999, 0.001, 0.08, 1, 16, 800):
            d = Decimal(z)
            f = (1 - (-d).exp()) / d
            a, b = moments(z)
            close(a, float(f), 2e-15)
            close(b, float((1 - f) / d), 2e-13)
    close(segment(Axis(2), 0, 0.080, K).c, 1)
    close(chord(0, 2, 2, 0.080, K), 1)
    close(chord(2, 0, 0.4, 0.1, K), segment(Axis(0, 4, 2), 0, 0.1, K).c)
    close(drive((Axis(0, 6),), (0,), 0.2, LIMIT, K)[0].x, 0.45)
    close(drive((Axis(0, 6),), (-6,), 0.15, LIMIT, K)[0].v, 0)
    close(drive((Axis(0, 6),), (-6,), 0.30, LIMIT, K)[0].x, 0)
    close(window(0, Curve(0, 4, -16), Curve(0.01), 0.5, -10, 30), 0.1)
    close(storage_test(2**20, 144)[0], 0)
    close(storage_test(2**20, 144)[1], SCALE)

    # The same acceleration budget must work in a non-axis-aligned plane.
    start = (Axis(1.59, 1, 1.59), Axis(), Axis(4, 0, 4))
    goal = (1, 2.5, 5)
    limit = hypot(25, 50)
    for q, h in product((0, 0.5, 1, 1.5), (0.0, 0.037, 0.1, 0.21)):
        plain = drive(start, goal, h, limit, K)
        led = drive(start, goal, h, limit, K, q / K)
        split = start
        for ratio in (0.07, 0.62, 0.31):
            split = drive(split, goal, h * ratio, limit, K, q / K)
        close(led[1].x, (led[2].x - 4) / 2)
        close(led[2].x, 4 + (25 * h**2 if h < 0.1 else 0.25 + 5 * (h - 0.1)))
        close(led[2].v, min(5, 50 * h))
        for s, a, b in zip(plain, led, split):
            close(a.x, b.x)
            close(a.v, b.v)
            close(a.c, b.c)
            close(a.c, (1 - q) * s.c + q * s.x)

    # The two counterexamples and an invalid depth hidden between valid ends.
    for x, unit, edge, expected in (
        (Curve(0.55, 3, -60), Curve(0.01), 60, 0.025),
        (Curve(1.59, 1), Curve(4 / 540, 0, 50 / 540), 216, 0.015),
    ):
        close(window(0, x, unit, 0.1, -edge, edge), expected)
        close(window(0, x, unit, 0.05, -edge, edge), expected)
    try:
        window(0, Curve(0), Curve(1, -6, 12), 1, -50, 50)
    except ValueError:
        pass
    else:
        raise ValueError("The path crosses the camera plane")


def report():
    checks()
    yield "# Matched tracking results"
    yield ""
    yield "Generated by [check.py](check.py). See the [protocol](README.md) and [window proof](window.md)."
    yield ""
    yield "## Motion and follow"
    yield ""
    yield "Worst absolute difference in pixels at a displayed time, over 32 runs per row. Each column has its own maximum. The last column counts paired runs where the chord reduced the peak camera error by over 1e-8 px."
    yield ""
    yield "| Cadence | Samples | End speed | Mean speed | Newest target | Chord | Chord bound | Lower peak |"
    yield "| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |"
    for rate in RATES:
        runs = [run_peaks(route, rate, phase) for route, phase in product(ROUTES, PHASES)]
        times = [0, *frames(rate)]
        longest = max(b - a for a, b in pairwise(times)) / HZ
        bound = LIMIT * SCALE * longest**2 / 8
        n = (len(times) - 1) * len(runs)
        wins = sum(p[2] - p[3] > 1e-8 for p in runs)
        columns = " | ".join(f"{max(column):.4f}" for column in zip(*runs))
        yield f"| {rate} | {n} | {columns} | {bound:.4f} | {wins} |"
    yield ""
    yield "One reversal over 100 ms, accelerating at -40 m/s squared from 3 m/s. The actor and camera start together at zero."
    yield ""
    yield "| Filter | Camera (px) | Absolute error (px) |"
    yield "| --- | ---: | ---: |"
    s = segment(Axis(0, 3), -LIMIT, 0.1, K)
    close(s.x, 0.1)
    for method, camera in (
        ("Known path", s.c),
        ("Newest target", -expm1(-K * 0.1) * s.x),
        ("Chord", chord(0, 0, s.x, 0.1, K)),
    ):
        yield f"| {method} | {SCALE * camera:.4f} | {SCALE * abs(camera - s.c):.4f} |"
    yield ""
    yield "## Lead and motion prediction"
    yield ""
    yield "Steady motion at 6 m/s. The last column gives steady camera amplitude as a fraction of a sinusoidal target amplitude at 8 Hz. These are continuous analytic responses."
    yield ""
    yield "| Lead (ms) | Signed gap (px) | 8 Hz gain |"
    yield "| ---: | ---: | ---: |"
    for q in (0, 0.5, 1, 1.5):
        w = 2 * pi * 8
        gain = hypot(K, w * q) / hypot(K, w)
        yield f"| {1000 * q / K:.2f} | {(1 - q) * 6 * SCALE / K:.3f} | {gain:.4f} |"
    yield ""
    yield "The actor starts at 6 m/s and requests -6 m/s. Predict 200 ms ahead. Each row changes the command back to 6 m/s at the stated time. All distances are in metres."
    yield ""
    yield "| Reverse for (ms) | Net displacement | Constant velocity error | Held command error |"
    yield "| ---: | ---: | ---: | ---: |"
    start = (Axis(0, 6),)
    predicted = drive(start, (-6,), 0.2, LIMIT, K)[0].x
    close(predicted, 0.4)
    for ms in (25, 50, 75, 100, 125, 150, 175, 200):
        turn = drive(start, (-6,), ms / 1000, LIMIT, K)
        x = drive(turn, (6,), (200 - ms) / 1000, LIMIT, K)[0].x
        yield f"| {ms} | {x:.3f} | {abs(x - 1.2):.3f} | {abs(x - predicted):.3f} |"
    yield ""
    yield "## Screen window"
    yield ""
    yield "Final marker difference in pixels from using the last position alone. Counts exclude differences within 1e-8 px of the threshold. The last column checks the analytic result against 256 equal steps."
    yield ""
    yield "| View | Interval (ms) | Cases | Changed | Over 1 px | Peak (px) | Dense check peak (px) |"
    yield "| --- | ---: | ---: | ---: | ---: | ---: | ---: |"
    for kind, h in product(("2D", "3D"), (1 / 60, 1 / 24, 0.1)):
        values = [window_errors(*case, h) for case in window_cases(kind)]
        diffs, dense = zip(*values)
        changed = sum(d > 1e-8 for d in diffs)
        large = sum(d > 1 + 1e-8 for d in diffs)
        yield f"| {kind} | {1000 * h:.3f} | {len(values)} | {changed} | {large} | {max(diffs):.4f} | {max(dense):.7f} |"
    yield ""
    yield "## Mixed clocks"
    yield ""
    yield "At 6 m/s and 100 px/m with 60 physics updates per second, aim directly at the latest physics pose and draw the actor between the previous and latest poses. Each row covers one second of steady travel. The last column uses the same rendered pose for both."
    yield ""
    yield "| Display Hz | Min offset (px) | Max offset (px) | Rounded positions | Matched positions |"
    yield "| ---: | ---: | ---: | ---: | ---: |"
    for hz in (30, 60, 90, 120, 144):
        offsets, same_time = zip(*clock_offsets(hz))
        rounded = {floor(d + Fraction(1, 2)) for d in offsets}
        matched = {floor(d + Fraction(1, 2)) for d in same_time}
        close(max(map(abs, same_time)), 0, 0)
        yield f"| {hz} | {float(min(offsets)):.3f} | {float(max(offsets)):.3f} | {len(rounded)} | {len(matched)} |"
    yield ""
    yield "## Position storage"
    yield ""
    yield "Round the stored position to binary32 after every step. Advance an actor at 6 m/s for one second. Separately, move a camera toward a static target one metre ahead for one second."
    yield f"The continuous model leaves a gap of {SCALE * exp(-K):.5f} px at {SCALE} px/m."
    yield ""
    yield "| Start (m) | Update Hz | Actor travel (m) | Camera gap (px) |"
    yield "| ---: | ---: | ---: | ---: |"
    for base, hz in product((0, 4096, 2**20), (24, 60, 144)):
        travel, gap = storage_test(base, hz)
        yield f"| {base} | {hz} | {travel:.6f} | {gap:.5f} |"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    outputs = parser.add_mutually_exclusive_group()
    outputs.add_argument("--report", action="store_true", help="print recalculated tables")
    outputs.add_argument("--runs", action="store_true", help="print paired peak errors in CSV")
    outputs.add_argument(
        "--trace", nargs=3, metavar=("ROUTE", "RATE", "PHASE"), help="print a CSV trace"
    )
    args = parser.parse_args()
    if args.runs:
        writer = csv.writer(sys.stdout, lineterminator="\n")
        writer.writerow(
            ("route", "rate", "phase_ms", "end_px", "mean_px", "newest_px", "chord_px")
        )
        for route, rate, phase in product(ROUTES, RATES, PHASES):
            writer.writerow((route, rate, phase, *run_peaks(route, rate, phase)))
        return
    if args.trace:
        route, rate, phase = args.trace
        if route not in ROUTES or rate not in RATES or phase not in map(str, PHASES):
            parser.error(f"Choose {list(ROUTES)}, {RATES}, and a phase of 0 to 15 ms")
        writer = csv.writer(sys.stdout, lineterminator="\n")
        writer.writerow(Sample._fields)
        writer.writerows(replay(route, rate, int(phase)))
        return
    actual = "\n".join(report()) + "\n"
    if args.report:
        sys.stdout.write(actual)
        return
    expected = SNAPSHOT.read_text(encoding="utf-8")
    if expected != actual:
        sys.stderr.writelines(
            unified_diff(
                expected.splitlines(True), actual.splitlines(True), "results.md", "recomputed"
            )
        )
        raise SystemExit(1)
    print("Verified tracking, motion prediction, screen windows and pose timing")


if __name__ == "__main__":
    main()
