"""Check the Wake camera capture independently. Python 3.10+, standard library."""

import argparse
import csv
import sys
from math import cos, exp, expm1, fsum, isfinite, log, pi, radians, sin, sqrt, tan
from pathlib import Path

sys.dont_write_bytecode = True
from figure import turn  # noqa: E402


HERE = Path(__file__).resolve().parent
RATES = (12, 24, 30, 60, 120)
PERIOD = 4
K = log(2) / 0.125
JOINS = (0.25, 1.75, 2.0, 2.25, 3.75)
TRACK = "hz tick target_m curve_m a_m b_m"
SCREEN = (
    "tick_24hz height_m side_a_px side_b_px perspective_a_px perspective_b_px "
    "centered_side_a_px centered_side_b_px centered_perspective_a_px "
    "centered_perspective_b_px"
)


def require(ok, detail):
    if not ok:
        raise ValueError(detail)


def load(name, header, count):
    with (HERE / name).open(encoding="utf8", newline="") as f:
        table = list(csv.reader(f, delimiter="\t", strict=True))
    require(len(table) == count + 1 and table[0] == header.split(), name)
    for i, line in enumerate(table[1:], 2):
        row = tuple(map(float, line))
        require(len(row) == len(table[0]) and all(map(isfinite, row)), (name, i))
        yield row


def target(t):
    """Reflect the outbound distance law about the turn at two seconds."""
    u = min(t, PERIOD - t)
    if u < 0.25:
        return -1.75 + 4 * u**2
    if u < 1.75:
        return 2 * (u - 1)
    return 1.75 - 4 * (2 - u) ** 2


def weighted(path, start, end, joins, n):
    """Three input histories over one interval. Return only their contributions."""
    require(n > 0 and n % 2 == 0, "Use an even number of subdivisions")
    x0, x1 = path(start), path(end)
    edges = [start, *(t for t in joins if start < t < end), end]
    parts = []
    for lo, hi in zip(edges, edges[1:]):
        h = (hi - lo) / n
        # Composite Simpson integration. Split first so even a change of
        # acceleration between two camera samples lies on a panel edge.
        for i in range(n + 1):
            t = lo + h * i
            w = 1 if i in (0, n) else 4 if i % 2 else 2
            q = (h / 3) * w * K * exp(K * (t - end))
            line = x0 + (x1 - x0) * (t - start) / (end - start)
            parts.append((q * path(t), q * x1, q * line))
    return tuple(map(fsum, zip(*parts)))


def periodic(rate, n):
    """Sum the previous cycle and a geometric tail, without stepping a camera."""
    size = PERIOD * rate
    weights = [exp(-K * i / rate) / -expm1(-K * PERIOD) for i in range(size)]
    inputs = [weighted(target, i / rate, (i + 1) / rate, JOINS, n) for i in range(size)]
    channels = tuple(zip(*inputs))
    for i in range(size):
        # U[i-1] ends now. U[i-2] decays for one step, and so on.
        yield (
            target(i / rate),
            *(
                fsum(signal[i - 1 - j] * w for j, w in enumerate(weights))
                for signal in channels
            ),
        )


def integration_bound(rate, n):
    """A bound in exact arithmetic for a complete periodic camera position."""
    # On each piece the input is at most quadratic. Its magnitude, speed,
    # and acceleration are at most 1.75, 2, and 8 in the corresponding units.
    fourth = K * (K**4 * 1.75 + 4 * K**3 * 2 + 6 * K**2 * 8)
    h = 1 / rate
    per_step = fourth * h * (h / n) ** 4 / 180
    return per_step / -expm1(-K * h)


def distance(a, b):
    return max(abs(x - y) for x, y in zip(a, b, strict=True))


def rms(values):
    return sqrt(fsum(x * x for x in values) / len(values))


def closer(a, b, epsilon):
    if abs(abs(a) - abs(b)) <= epsilon:
        return "tie"
    return "A" if abs(a) < abs(b) else "B"


def score(table, test, rate, unit, pairs):
    a, b = zip(*pairs)
    epsilon = 1e-6  # in the output unit, either millimetres or pixels
    wins = [closer(x, y, epsilon) for x, y in pairs]
    table.append(
        [
            test,
            rate,
            unit,
            len(a),
            f"{rms(a):.5f}",
            f"{rms(b):.5f}",
            wins.count("A"),
            wins.count("B"),
            wins.count("tie"),
        ]
    )
    return wins


def verify_track(scores):
    raw = iter(load("track.tsv", TRACK, PERIOD * sum(RATES)))
    active = []
    blend = [["hz", "ticks", "target_fraction", "gap_rms_mm", "peak_vs_mix_mm"]]
    direct = 1 - (K / 24) / expm1(K / 24)
    residual = refinement = gap = 0.0
    for rate in RATES:
        rows = []
        z = K / rate
        ratio = z / expm1(z)
        models = zip(periodic(rate, 64), periodic(rate, 128), strict=True)
        for i, (rough, fine) in enumerate(models):
            hz, tick, x, ref, a, b = next(raw)
            require((hz, tick) == (rate, i), (rate, i))
            captured = (x, ref, a, b)
            residual = max(residual, distance(captured, fine))
            refinement = max(refinement, distance(rough, fine))
            gap = max(gap, abs((x - a) - ratio * (x - b)))
            rows.append(captured)
        for name, j in (("curve", 1), ("buoy", 0)):
            pairs = [(1000 * (r[2] - r[j]), 1000 * (r[3] - r[j])) for r in rows]
            winners = score(scores, name, rate, "mm", pairs)
            expected = "B" if name == "curve" else "A"
            require(winners == [expected] * len(rows), (rate, name))
        # Exploratory display treatment after deriving the ratio. No feedback.
        drawn = [b + direct * (x - b) for x, _, _, b in rows]
        desired = [ref + direct * (x - ref) for x, ref, _, _ in rows]
        lag = rms([x - d for (x, *_), d in zip(rows, drawn, strict=True)])
        peak = distance(drawn, desired)
        blend.append(
            [
                rate,
                len(rows),
                f"{direct:.9f}",
                f"{lag * 1000:.5f}",
                f"{peak * 1000:.5f}",
            ]
        )
        if rate == 24:
            active = rows
            require(distance(drawn, (r[2] for r in rows)) < 1e-9, "24 Hz blend")
    for detail, value in [
        ("camera capture", residual),
        ("quadrature refinement", refinement),
        ("ratio", gap),
    ]:
        require(value <= 1e-9, (detail, value))
        print(f"{detail} maximum difference {value:.3g} m")
    bound = max(integration_bound(rate, 128) for rate in RATES)
    print(f"Quadrature bound before rounding {bound:.3g} m")
    return active, blend


def height(x, t):
    """Independent bisection on the default single wave to check the projection input."""
    k = pi / 2
    lo, hi = x - 1, x + 1
    for _ in range(55):
        u = (lo + hi) / 2
        phase = k * u - 5 * pi * t / 4
        if u - (0.65 / k) * sin(phase) < x:
            lo = u
        else:
            hi = u
    return 0.2 * cos(phase)


def project(x, y, a, b):
    """Signed horizontal offset in pixels from the center of the image."""
    w, h = 1030, 726
    scale = min(w / 3.06, h / 2.69)
    focal = (h / 2) / tan(radians(27) / 2)
    yaw, pitch = 0.15, 0.095
    for centered in (False, True):
        shift = 0 if centered else 0.27 * (w / h - 0.8) * 1.35
        for camera in (a, b):
            yield (x - camera) * scale - (0 if centered else 0.037 * w)
        for camera in (a, b):
            dx = x - camera - shift
            depth = 4.95 - dx * sin(yaw) * cos(pitch) - (y - 0.675) * sin(pitch)
            require(depth > 0, "Projection behind camera")
            yield focal * cos(yaw) * dx / depth


def verify_screen(scores, active):
    frames = []
    for i, row in enumerate(load("screen.tsv", SCREEN, 192)):
        tick, y, *offsets = row
        x, _, a, b = active[i % len(active)]
        require(tick == i, i)
        require(abs(y - height(x, i / 24)) < 1.01e-7, ("height", i))
        require(distance(project(x, y, a, b), offsets) < 1e-6, ("projection", i))
        frames.append(offsets)
    winners = []
    for j, label in enumerate(("side", "perspective", "side_zero", "perspective_zero")):
        pairs = [row[2 * j : 2 * j + 2] for row in frames]
        winners.append(score(scores, label, 24, "px", pairs))
    side, shot, zero_side, zero_shot = winners
    require(zero_shot == zero_side == ["A"] * len(frames), "Zero-offset control")
    switches = sum(a != b for a, b in zip(side, shot))
    require(switches == 8 and (side[48], shot[48]) == ("A", "B"), "Turn in frame")
    print("Different side and perspective winners", switches)
    return frames


def transfer():
    """Same target endpoints and endpoint velocities, different time of movement."""
    span, acceleration = 0.25, 8
    q = span / 4
    length = acceleration * q**2
    table = [
        ["move", "target_mm", "curve_mm", "a_mm", "b_mm", "a_miss_mm", "b_miss_mm"]
    ]
    choices = []
    for name, start in (("early", 0), ("late", 2 * q)):

        def path(t):
            u = max(0, min(2 * q, t - start))
            if u < q:
                return acceleration * u**2 / 2
            return length - acceleration * (2 * q - u) ** 2 / 2

        marks = [start, start + q, start + 2 * q]
        require(path(0) == 0 and path(span) == length, "Transfer endpoints")
        ref, a, b = weighted(path, 0, span, marks, 128)
        # Integrating the two constant accelerations gives this final gap.
        # Any remaining stationary time decays it by an additional factor.
        stop_gap = acceleration * (expm1(-K * q) / K) ** 2
        gap = stop_gap * exp(-K * (span - start - 2 * q))
        require(abs(length - gap - ref) < 1e-9, "Split acceleration")
        # These estimates can only use the endpoints.
        z = span * K
        require(abs(a - length * (1 - exp(-z))) < 1e-9, "Held endpoint")
        require(abs(b - length * (1 + expm1(-z) / z)) < 1e-9, "Linear input")
        values = [length, ref, a, b, abs(a - ref), abs(b - ref)]
        table.append([name, *(f"{1000 * v:.5f}" for v in values)])
        choices.append(closer(a - ref, b - ref, 1e-9))
    require(choices == ["A", "B"], "Movement timing")
    print("Early and late movement winners", *choices)
    return table


def main(write):
    static = weighted(lambda t: 1.25, 0, 0.25, [], 128)
    for value in static:
        require(abs(value + 0.75 * exp(-K * 0.25) - 1.125) <= 1e-9, "Stationary target")
    scores = [
        [
            "test",
            "hz",
            "unit",
            "ticks",
            "a_rms",
            "b_rms",
            "a_nearer",
            "b_nearer",
            "ties",
        ]
    ]
    track, blend = verify_track(scores)
    screen = verify_screen(scores, track)
    for i in [42, 48]:
        print(f"Offset at {i / 24:.2f} s", *[f"{x:+.2f}" for x in screen[i][:4]], "px")
    outputs = {"turn.svg": turn(screen[48])}
    for name, rows in [
        ("scores.tsv", scores),
        ("interval.tsv", transfer()),
        ("blend.tsv", blend),
    ]:
        outputs[name] = "".join("\t".join(map(str, row)) + "\n" for row in rows)
    for name, text in outputs.items():
        path = HERE / name
        if write:
            path.write_bytes(text.encode("utf8"))
        require(path.read_text(encoding="utf8") == text, name)
    print("Wake camera study verified")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--write", action="store_true", help="update tables and diagram"
    )
    main(parser.parse_args().write)
