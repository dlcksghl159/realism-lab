"""Audit nine archived Wake tables offline with Python 3.10+ and no dependencies."""

from bisect import bisect_right
from functools import cache
from hashlib import sha256
from itertools import product
from math import ceil, cos, dist, exp, floor, hypot, isfinite, log, pi, sin, sqrt, tau
from pathlib import Path
from re import fullmatch
from statistics import median
from types import SimpleNamespace

HERE = Path(__file__).resolve().parent
RATES = (12, 24, 30, 60, 120)
TICKS = (15, 24, 30, 60, 90)
RULES = ("coarse", "local", "slope", "bound")
SIZES = ((304, 277), (413, 359), (858, 733), (1271, 597))
COUNTS = set(
    "frames lost margin blocked clipped samples events probes_each vertices named_fails "
    "other_fails worst_tick probe count steps evaluations calls forward unresolved misses "
    "tick duration_us".split()
)
# Pin the captures, including precision, sample order and timing. Compare after
# the semantic checks to give a row-specific message whenever possible.
FINGERPRINTS = {
    "framing": "e3478fa7f728e4a0932b207c52821d125ec85374f69b5683e7f0716116b369d5",
    "history": "e506b8eedda967a93d1c9548d559cd808fade3c5ac5cb0836926e0570ee671e0",
    "microsecond": "ce985e8e54479b47ff11fa06fbe446e5061641cd6361d38acafa2d2a831f4f57",
    "peaks": "bdb45fd6ad2591ff61fd1b9c05578768d907911349e26f9b24b9a00686d28a29",
    "turns": "1829abdafa5e70c7070ed2799676cdb990a20b6d54e35e6f3c825b0e24f3948b",
    "chords": "e27d21d4526404b20989c9eb176827fd101f53acc47f5710ded76b6e33845d03",
    "forward": "9765128e1f079a62d9fa1dda05f72a14ba5dbb2753391ce7a54a4cdf400fef55",
    "refine": "c371289583b14f030108f53dc45183c1964d51dc1c669e384d3025ccbb822b9b",
    "line-cost": "8e5081eb6c4b288c108bb4b899818e7a47f9832920559e6db43f2d525423e3fc",
}


def need(ok, why):
    if not ok:
        raise ValueError(why)


class Row(SimpleNamespace):
    def check(self, ok, why):
        if not ok:
            raise ValueError(f"{self.where} {why}")

    def close(self, field, expected, tol=0):
        actual = getattr(self, field)
        self.check(
            abs(actual - expected) <= tol,
            f"{field} is {actual}, expected {expected} within {tol}",
        )

    def same(self, other, fields):
        for k in fields.split():
            self.check(getattr(self, k) == getattr(other, k), f"{k} differs from {other.where}")


def table(name, fields, keys):
    path = HERE / (name + ".tsv")
    data = path.read_bytes().replace(b"\r\n", b"\n")
    need(data.endswith(b"\n") and b"\r" not in data, f"{path.name} invalid line ending")
    need(data.isascii(), f"{path.name} expected plain ASCII")
    header, *lines = data[:-1].decode("ascii").split("\n")
    columns = fields.split()
    need(header.split("\t") == columns, f"{path.name} expected fields {fields}")
    keys = list(keys)
    need(len(lines) == len(keys), f"{path.name} expected {len(keys)} rows, found {len(lines)}")
    rows = {}
    for n, (key, line) in enumerate(zip(keys, lines), 2):
        r = Row(where=f"{path.name} line {n} {key}")
        cells = line.split("\t")
        r.check(len(cells) == len(columns), "wrong field count")
        r.check(cells[: len(key)] == list(map(str, key)), "unexpected condition or order")
        vars(r).update(zip(columns, key))
        for field, value in zip(columns[len(key) :], cells[len(key) :]):
            if field != "worst":
                if value == "-" and field in {"usage", "pilot_mm"}:
                    value = None
                else:
                    try:
                        value = int(value) if field in COUNTS else float(value)
                    except ValueError:
                        raise ValueError(f"{r.where} invalid {field} {value!r}") from None
                    r.check(isfinite(value), f"nonfinite {field}")
            setattr(r, field, value)
        rows[key] = r
    return rows


def randoms(seed):
    while True:
        seed = (1664525 * seed + 1013904223) % 2**32
        yield seed / 2**32


def framing():
    sizes = ((320, 285), (550, 736), (1030, 726), (1376, 612))
    versions = {
        # Views with lost nodes, margin violations, covered poses, min edge, max length.
        "tangent": (13531, 17606, 131299, -173.51, 1.3637),
        "span": (994, 2842, 132677, -25.67, 1.1228),
        "motion": (68, 364, 136038, -9.60, 1.1274),
        "view": (0, 0, 0, 22.73, 1.1274),
        "pin": (0, 0, 0, 19.09, 1.1274),
    }
    rows = table(
        "framing",
        "version w h kind frames lost margin blocked edge worst height extension",
        ((v, w, h, k) for v, (w, h), k in product(versions, sizes, ("side", "perspective"))),
    )
    times = [(i + 0.5) / 30 for i in range(240)]
    snapped = [floor(t * rate + 0.5) / rate for t, rate in product(times, RATES)]
    # The projected length of a given mast divided by px/m is independent of
    # the orthographic scale. Intersect intervals allowing for decimal rounding.
    groups = {"tangent": (0, 1), "span": (0, 1)}
    for (v, w, h, kind), r in rows.items():
        r.close("frames", 7 * 2 * (1 + len(RATES) + len(TICKS)) * len(times) * 2)
        r.check(0 <= r.lost <= r.margin <= r.frames, "invalid width counts")
        r.check(0 <= r.blocked <= r.frames, "invalid overlay count")
        r.check((r.edge < 0) == bool(r.lost), "center loss and edge sign disagree")
        r.close("extension", versions[v][4])
        r.check(fullmatch(r"(water|cloth|camera)/[AB]/[0-8]\.\d{4}", r.worst), "unknown pose")
        trial, _, t = r.worst.split("/")
        grid = snapped if trial == "camera" else times
        r.check(any(abs(float(t) - x) <= 0.00005001 for x in grid), "off-grid worst pose")
        if v in ("motion", "pin"):
            baseline = "span" if v == "motion" else "view"
            r.same(rows[baseline, w, h, kind], "height")
        if kind == "side":
            px = scale(w, h) if v in ("view", "pin") else min(h / 2.57, w / 2.72)
            group = "tangent" if v == "tangent" else "span"
            lo, hi = groups[group]
            groups[group] = max(lo, (r.height - 0.005) / px), min(hi, (r.height + 0.005) / px)
            r.check(0 < groups[group][0] <= groups[group][1], "inconsistent side scale")
    for v, expected in versions.items():
        part = [r for r in rows.values() if r.version == v]
        totals = tuple(
            sum(getattr(r, field) for r in part) for field in ("lost", "margin", "blocked")
        )
        need((*totals, min(r.edge for r in part)) == expected[:4], f"framing.tsv {v} totals")
    return rows


def history(views):
    clocks = [("inherited", hz) for hz in TICKS]
    clocks.extend((mode, "-") for mode in ("locked", "linear", "curve30", "curve60"))
    scores = "frames lost clipped node_px mesh_px worst length_mm seam_mm rms_mm max_mm"
    rows = table(
        "history",
        "s cross clock hidden rate frames lost clipped node_px mesh_px worst length_mm "
        "seam_mm common_mm rms_mm max_mm",
        (
            (s, c, m, h, f)
            for s, c, (m, h), f in product((62, 23, 47, 76, 89), (60, 0), clocks, RATES)
        ),
    )
    for (s, c, mode, hz, rate), r in rows.items():
        n = rate * 8
        r.close("frames", 2 * n)
        r.check(
            fullmatch(r"[AB]/\d{1,3}", r.worst) and int(r.worst[2:]) < n, "invalid worst tick"
        )
        r.check((r.node_px < 0) == bool(r.lost), "node sign")
        r.check((r.mesh_px < 0) == bool(r.clipped), "mesh sign")
        r.check(0 <= r.lost <= r.clipped <= r.frames and r.mesh_px < r.node_px, "fixture edges")
        r.check(
            0 < r.rms_mm <= r.max_mm <= sqrt(n) * r.rms_mm, "RMS or peak for one tip per tick"
        )
        r.check(720 < r.length_mm and 0 <= r.seam_mm, "length or loop mismatch")
        base = rows[s, c, mode, hz, 12]
        r.check(
            0 <= r.common_mm <= r.max_mm + base.max_mm + 2e-7, "shared-time triangle inequality"
        )
        if rate == 12 or mode.startswith("curve"):
            r.close("common_mm", 0)
        if mode == "locked":
            r.same(rows[s, c, "inherited", 30, rate], scores + " common_mm")
        # Clocks agree if every pin sample falls on a camera sample. Each
        # clock still measures common_mm against its own 12 Hz baseline.
        pin = 30 if mode == "linear" else hz
        if pin in (30, 60) and rate % pin == 0:
            r.same(rows[s, c, f"curve{pin}", "-", rate], scores)
        if mode.startswith("curve"):
            r.close("seam_mm", 0)
            fine = rows[s, c, mode, hz, 120]
            r.check(
                r.max_mm <= fine.max_mm and r.length_mm <= fine.length_mm, "nested tick maxima"
            )
            r.check(rate * r.rms_mm**2 <= 120 * fine.rms_mm**2, "nested tick energy")
        if mode == "curve60":
            r.check(r.rms_mm < rows[s, c, "curve30", "-", rate].rms_mm, "120 Hz comparison")
    case = rows[62, 60, "inherited", 90, 12]
    need([r for r in rows.values() if r.clipped] == [case], "history.tsv clipped cases")
    case.check((case.lost, case.clipped, case.worst) == (2, 4, "A/82"), "hidden-clock pilot")
    case.close("mesh_px", -7.75055)
    for version, mode in (("view", "locked"), ("pin", "curve60")):
        # These two distinct sweeps happen to share the tightest center clearance.
        gap = min(r.node_px for r in rows.values() if r.clock == mode)
        views[version, 1030, 726, "perspective"].close("edge", gap, 0.00501)
    print(
        f"Visibility checked. {len(views)} framing rows and {sum(r.frames for r in rows.values())} history views."
    )


# Fittings are coplanar. Use complex millimetres, with the vertical unit
# vector tilted by the 25 mm depth change over the 901 mm rise.
RISE = hypot(901, 25)
GOALS = (0j, complex(360, RISE), 720 + 0j)
VISITS = (
    (0, 0),
    (0.35, 1),
    (0.43, 0),
    (1.28, 2),
    (1.4, 1),
    (1.57, 2),
    (2.48, 1),
    (2.58, 0),
    (3.36, 2),
    (3.488, 0),
)


def schedules():
    finish = [(0, 0), (7.941, 1), (7.984, 0)]
    ways = {
        "finish": finish,
        "stop": finish + [(8, 2)],
        "same": [(0, 0), (0.196, 1), (0.227, 1), (0.293, 1), (0.36, 1)],
        "reverse": [(0, 0), (0.14122, 1), (0.17323, 0), (0.519432, 1), (0.60311, 0)],
        "corner": [(0, 0), (0.1033, 1), (0.161878, 2), (0.302, 0), (0.3933, 1)],
        "scripted": [],
    }
    rng = randoms(501172)
    for k in range(8):
        t = 7778000 if k % 2 else 124000
        seq = [(0, 0)]
        for _ in range(11):
            seq.append((t / 1e6, floor(3 * next(rng))))
            t += 1000 + floor(19000 * next(rng))
        ways[f"new{k}"] = seq
    return ways


class Arc:
    """Rotate into the goal-to-start direction. Time u = omega * elapsed."""

    def __init__(self, p, v, goal):
        d = p - GOALS[goal]
        self.r = abs(d)
        self.axis = d / self.r if self.r else 1
        self.w = self.r + v / self.axis

    def delta(self, u):
        z = (self.r + self.w * u) * exp(-u)
        x = z.real
        return z - (0 if x < 0 else self.r if x > self.r else x)

    def candidates(self, end):
        # Always include the endpoints and the peak of the normal component.
        yield 0.0
        yield end
        if end > 1:
            yield 1.0
        w, r = self.w, self.r
        if w.real < 0:
            # Beyond the goal the distance is |w| |u + r/w| exp(-u).
            c = r / w
            if abs(c.imag) <= 0.5:
                u = 0.5 + sqrt(0.25 - c.imag**2) - c.real
                if 0 < u < end:
                    yield u
        if w.real <= r or not r:
            return
        # Before the start, bracket positive-to-negative derivative changes.
        # Both components grow up to lo. Both shrink after u=1. The cap ends
        # by u=2*(w.real/r-1), from exp(u) >= 1+u+u^2/2.
        lo = (w.real - r) / w.real
        hi = min(1, end, 2 * (w.real - r) / r)
        if lo >= hi:
            return
        yield lo

        def slope(u):
            z = (r + w * u) * exp(-u) - r
            return (z.conjugate() * ((1 - u) * w - r)).real

        a = lo
        for i in range(1, 33):
            b = lo + (hi - lo) * i / 32
            if slope(a) > 0 >= slope(b):
                left, right = a, b
                for _ in range(48):
                    mid = (left + right) / 2
                    if slope(mid) > 0:
                        left = mid
                    else:
                        right = mid
                yield (left + right) / 2
            a = b


def track(omega, events):
    # Keep velocity divided by omega. First run the four-second lead-in.
    p = v = goal = 0j
    last = -4
    segments = {}
    for t, index in [(s - 4, i) for s, i in VISITS] + list(events or VISITS):
        u = omega * (t - last)
        step = (p - goal + v) * u
        p, v = goal + (p - goal + step) * exp(-u), (v - step) * exp(-u)
        goal, last = GOALS[index], t
        if t >= 0:
            segments[t] = Arc(p, v, index)
    if not events:
        # The scripted second half reuses the first half's states.
        segments.update({t + 4: arc for t, arc in segments.items()})
    times = list(segments)
    arcs = list(segments.values())

    def read(t):
        if t == 8 and not events:
            return 0j
        i = bisect_right(times, t) - 1
        return arcs[i].delta((t - times[i]) * omega) * arcs[i].axis

    return read, times, arcs


def search(times, arcs, omega, manual, micro=False, dense=False):
    peak = sampled = 0.0
    for j, (t, arc) in enumerate(zip(times, arcs)):
        last = j == len(times) - 1
        end = 8 if last else times[j + 1]
        gap = 0 if last and manual else 1e-6 if micro else 2**-52 * max(1, end)
        span = omega * max(0, end - t - gap)
        for u in arc.candidates(span):
            peak = max(peak, abs(arc.delta(u)))
            if dense and span:
                # Check discrete neighbors of candidate times, without
                # trusting the saved time or replaying every dense sample.
                k = floor(2048 * u / span)
                for i in (k, min(2048, k + 1)):
                    sampled = max(sampled, abs(arc.delta(i * span / 2048)))
    return peak, sampled


def legacy(read, events, rate, curve):
    # The old routine can compare two nearly zero distances on opposite sides
    # of the true peak. Keep both branches below one billionth of a mm. This
    # threshold belongs to this audit and does not change the captured search.
    def branches(lo, hi, depth):
        step = (hi - lo) / 3
        a, b = abs(read(lo + step)), abs(read(hi - step))
        best = max(a, b)
        if depth == 1:
            return {best}
        choices = set()
        if a > b or best < 1e-9:
            choices.update(branches(lo, hi - step, depth - 1))
        if a <= b or best < 1e-9:
            choices.update(branches(lo + step, hi, depth - 1))
        return {max(best, x) for x in choices}

    baseline = max(curve)
    for t, _ in events:
        baseline = max(baseline, abs(read(max(0, t - 1e-6))))
    values = {baseline}
    for i, value in enumerate(curve):
        if value < 0.001 or value < curve[(i + 1) % len(curve)] or value <= curve[i - 1]:
            continue
        scores = branches(max(0, i - 1) / rate, (i + 1) / rate, 12)
        values = {max(a, b) for a in values for b in scores}
    endpoint = max(abs(read(8)), abs(read(8 - 1e-6)))
    return values, {max(x, endpoint) for x in values}


def matches(row, field, values):
    best = min(values, key=lambda x: abs(getattr(row, field) - x))
    row.close(field, best, 6e-8)


def compare_gaps(rows, field, threshold, count, worst):
    # Distances are printed to seven decimal places in mm.
    gaps = [round(r.peak_mm - getattr(r, field), 7) for r in rows.values()]
    name = next(iter(rows.values())).where.split()[0]
    need(min(gaps) >= 0 and max(gaps) == worst, f"{name} wrong peak gap vs {field}")
    need(
        sum(x > threshold for x in gaps) == count,
        f"{name} wrong count over {threshold} vs {field}",
    )


def markers():
    header = (
        "schedule omega events samples rms_mm grid_mm previous_mm end_mm peak_mm dense_mm "
        "dense_B_mm time_s probes_each dx_mm dy_mm dz_mm"
    )
    ways = schedules()
    keys = list(product(ways, range(6, 31)))
    early, final = (table(name, header, keys) for name in ("microsecond", "peaks"))
    for key in keys:
        name, omega = key
        events = ways[name]
        read, times, arcs = track(omega, events)
        curve = [abs(read(i / 60)) for i in range(480)]
        old, end = legacy(read, events, 60, curve)
        a, b = early[key], final[key]
        a.same(b, "rms_mm grid_mm previous_mm end_mm")
        b.check(b.peak_mm >= a.peak_mm, "later cut lost a peak")
        b.close("rms_mm", sqrt(sum(x * x for x in curve) / 480), 6e-8)
        b.close("grid_mm", max(curve), 6e-8)
        matches(b, "previous_mm", old)
        matches(b, "end_mm", end)
        for r in (a, b):
            r.close("events", len(events))
            r.close("samples", 480)
            r.close("probes_each", 2049 * len(times))
            r.close("dense_B_mm", 0)
            peak, dense = search(times, arcs, omega, bool(events), r is a, True)
            r.close("peak_mm", max(peak, max(curve)), 6e-8)
            r.close("dense_mm", dense, 6e-8)
            r.check(0 <= r.time_s <= 8, "jump outside loop")
            z = read(r.time_s)
            r.close("peak_mm", abs(z), 6e-8)
            for field, value in (
                ("dx_mm", z.real),
                ("dy_mm", z.imag * 901 / RISE),
                ("dz_mm", z.imag * 25 / RISE),
            ):
                r.close(field, value, 1e-6 if r is a else 6e-8)
    compare_gaps(early, "end_mm", 0.001, 0, 0.0000584)
    compare_gaps(final, "end_mm", 0.001, 110, 0.0026509)
    compare_gaps(final, "previous_mm", 1, 25, 78.0478096)
    compare_gaps(final, "dense_mm", 0.001, 34, 0.0673092)
    for omega in range(6, 31):
        finish, stop = final["finish", omega], final["stop", omega]
        finish.close("time_s", 8)
        stop.check(8 - 3e-15 < stop.time_s < 8, "open endpoint")
        stop.same(finish, "rms_mm grid_mm peak_mm dense_mm dx_mm dy_mm dz_mm")
    pilot = final["finish", 30]
    pilot.close("grid_mm", 0)
    pilot.check(round(abs(track(30, ways["finish"])[0](7.999)), 2) == 71.83, "pilot deviation")


def turns():
    keys = (
        (w, first, last, approach, duration, phase)
        for w, first in product((6, 16, 30), (1, 2))
        for last, approach, duration, phase in product(
            (0, 3 - first), (47, 101, 175), (11, 19, 27, 42, 85), range(16)
        )
    )
    rows = table(
        "turns",
        "omega first last approach_ms duration_ms phase peak_mm peak_s grid60_mm end60_mm grid15_mm end15_mm",
        keys,
    )
    bounds = {60: [], 15: []}
    for (w, first, last, approach, duration, phase), r in rows.items():
        t = 2000000 + floor(phase * 1e6 / 960 + 0.5)
        back = t + 1000 * approach
        events = [
            (0, 0),
            (t / 1e6, first),
            (back / 1e6, 0),
            ((back + 1000 * duration) / 1e6, last),
        ]
        read, times, arcs = track(w, events)
        r.check(times[2] < r.peak_s <= 8, "jump before turn or outside loop")
        r.close("peak_mm", abs(read(r.peak_s)), 6e-8)
        r.close("peak_mm", search(times, arcs, w, True)[0], 6e-8)
        curve = [abs(read(i / 60)) for i in range(480)]
        for rate in (60, 15):
            grid = curve[:: 60 // rate]
            r.close(f"grid{rate}_mm", max(grid), 6e-8)
            values = legacy(read, events, rate, grid)[1]
            matches(r, f"end{rate}_mm", values)
            bounds[rate].append((r.peak_mm - max(values), r.peak_mm - min(values)))
        if (w, first, last, approach, duration, phase) == (6, 1, 0, 47, 85, 12):
            early = search(times, arcs, w, True, micro=True)[0]
            r.check(abs((r.end60_mm - early) - 0.0002244) < 1e-7, "2.1445 s cutoff control")
    for rate, forced, possible, worst in ((60, 50, 50, 10.3892387), (15, 206, 267, 23.1666351)):
        low, high = zip(*bounds[rate])
        for gaps, expected in ((low, forced), (high, possible)):
            need(sum(x > 1 for x in gaps) == expected, f"turns.tsv {rate} Hz branch count")
            need(abs(max(gaps) - worst) < 1e-7, f"turns.tsv {rate} Hz branch maximum")
    compare_gaps(rows, "end60_mm", 1, 50, 10.3892387)
    compare_gaps(rows, "end15_mm", 1, 214, 23.1666351)
    print(f"Marker checked. Two sets of 350 schedules and {len(rows)} interior turns.")


# Horizontal fixed-point inversion gives a second solution independent of
# the production Jacobian, line search and vertex stopping test.
def waves(s, angle, t):
    a = angle * pi / 180
    q = s / 100
    rows = [(5, q, 0.2, 0, 1, 0)]
    if angle:
        rows += [
            (8, 0.42 * (1 - q), 0.046, 1.97, cos(a), sin(a)),
            (13, 0.19 * (1 - q), 0.013, -0.47, 0.91, -0.39),
        ]
    return [
        (
            tau / 4 * (n / 5) ** 2,
            steepness,
            height,
            phase - tau * n * t / 8,
            dx / hypot(dx, dz),
            dz / hypot(dx, dz),
        )
        for n, steepness, height, phase, dx, dz in rows
    ]


def forward(wave, u, v):
    x, y, z = u, 0, v
    for k, q, height, phase, a, b in wave:
        angle = k * (u * a + v * b) + phase
        shift = q * sin(angle) / k
        x -= a * shift
        y += height * cos(angle)
        z -= b * shift
    return x, y, z


def inverse(wave, x, z=0):
    tol = 8e-13 * (1 - sum(row[1] for row in wave))
    u, v = x, z
    for _ in range(1000):
        a, y, b = forward(wave, u, v)
        if hypot(x - a, z - b) < tol:
            return u, y, v
        u += x - a
        v += z - b
    raise ValueError(f"fixed-point control did not converge at ({x}, {z})")


def forward_checks():
    keys = [(0, 0), (65, 0), (90, 0), (0, 60), (65, 60), (90, 60), (72, 37), (90, 82)]
    rows = table("forward", "s angle count height_mm label_mm world_mm steps evaluations", keys)
    for (s, angle), r in rows.items():
        r.close("count", 61 * 27)
        wave = waves(s, angle, 0)
        compression = sum(w[1] for w in wave)
        gradient = sum(w[0] * w[2] for w in wave)
        # All three columns are maxima. The inverse tolerance bounds world
        # residual and height. Rounded maxima have four significant digits.
        r.check(
            0 <= r.steps <= 48
            and r.count + r.steps <= r.evaluations <= r.count * (1 + 10 * r.steps),
            "forward work",
        )
        r.check(0 <= r.height_mm <= 1e-10 and 0 <= r.world_mm <= 1e-10, "inverse tolerance")
        r.check(r.height_mm <= gradient * r.label_mm * 1.002, "vertical sensitivity")
        r.check(
            (1 - compression) * r.label_mm <= r.world_mm * 1.002
            and r.world_mm <= (1 + compression) * r.label_mm * 1.002,
            "horizontal sensitivity",
        )
        if not compression:
            r.close("steps", 0)
            r.close("label_mm", 0)
        for i, j in product(range(61), range(27)):
            wave = waves(s, angle, 8 * ((541 * i + 11 * j) % 3247) / 3247)
            u, v = (i - 30) / 10, (j - 13) / 10
            x, y, z = forward(wave, u, v)
            r.check(dist(inverse(wave, x, z), (u, y, v)) < 1e-12, f"round trip at {i}, {j}")


def scale(w, h):
    return min(h / 2.69, w / 3.06)


@cache
def travel(rate, take):
    # Use time symmetry for the target. Solve the cyclic recurrence for
    # the target-camera gap instead of starting the camera with warm-up.
    def position(t):
        t = min(t, 4 - t)
        if t <= 0.25:
            return -1.75 + 4 * t * t
        if t <= 1.75:
            return 2 * t - 2
        return 1.75 - 4 * (2 - t) ** 2

    count = 4 * rate
    x = [position(i / rate) for i in range(count)]
    a = log(2) * 8 / rate
    decay = exp(-a)
    weight = decay if take == "A" else (1 - decay) / a

    def cycle(gap):
        for i in range(count):
            gap = decay * gap + weight * (x[i] - x[i - 1])
            yield (x[i], gap)

    prior = list(cycle(0))[-1][1] / (1 - decay**count)
    return list(cycle(prior))


def local_count(w, h, rate, take, tick):
    # Each eligible coarse cell contributes three extra vertices.
    px = scale(w, h)
    _, gap = travel(rate, take)[tick % (4 * rate)]
    center = 0.463 * w + px * gap
    left = max(0, ceil((center - 0.4 * px - 2) / 2))
    right = min(w // 2, floor((center + 0.4 * px) / 2))
    return w // 2 + 2 + 3 * (right - left + 1)


def signed_probe(r, rate, w, h, tick, dx, method, expected):
    px = scale(w, h)
    x, gap = travel(rate, r.camera)[tick % (4 * rate)]
    center = 0.463 * w + px * gap
    q = center + dx * px
    wave = waves(r.s, r.cross, tick / rate)
    truth = inverse(wave, x + dx)[1]
    # A summary row has no subdivision trace. For slope/bound, check if
    # at least one allowed dyadic span could have produced its signed value.
    depths = {"local": (2,), "fine": (2,), "slope": range(3), "bound": range(9)}
    errors = []
    for d in depths.get(method, (0,)):
        width = 2 / 2**d
        left = floor(q / width) * width
        right = left + width
        if method == "named":
            for u in (center, center - 0.34 * px, center + 0.34 * px):
                if left < u <= q:
                    left = u
                elif q < u < right:
                    right = u
        a = inverse(wave, x + (left - center) / px)[1]
        b = inverse(wave, x + (right - center) / px)[1]
        errors.append(1000 * (a + (b - a) * (q - left) / (right - left) - truth))
    r.check(
        min(abs(expected - v) for v in errors) <= 0.0400001,
        f"signed height {expected} mm exceeds vertex tolerance at tick {tick}, exact spans {errors}",
    )


def chords():
    scans = (
        ("initial", "B", (0, 35, 65, 90), ((320, 285), (390, 347), (780, 694), (1152, 728))),
        ("further", "A", (11, 42, 72, 88, 90), ((303, 281), (427, 345), (845, 661), (1376, 612))),
    )
    rules = ("uniform", "named", "local", "fine")
    keys = (
        (name, cam, w, h, s, c, rule)
        for name, cam, values, sizes in scans
        for s, c, (w, h), rule in product(values, (0, 60), sizes, rules)
    )
    rows = table(
        "chords",
        "set camera width height s cross rule frames vertices named_mm other_mm named_fails "
        "other_fails peak_px worst_tick probe signed_mm pilot_mm",
        keys,
    )
    offsets = [0, -0.34, 0.34] + [0.72 * ((j + 0.37) / 17 - 0.5) for j in range(17)]
    for (name, cam, w, h, s, c, rule), r in rows.items():
        ticks = range(0 if name == "initial" else 3, 960, 8)
        r.close("frames", len(ticks))
        base = (w // 2 + 2) * len(ticks)
        counts = {
            "uniform": base,
            "named": base + 3 * len(ticks),
            "fine": (2 * w + 5) * len(ticks),
            "local": sum(local_count(w, h, 120, cam, t) for t in ticks),
        }
        r.close("vertices", counts[rule])
        r.check(r.worst_tick in ticks and 0 <= r.probe < len(offsets), "unknown probe or tick")
        peak = max(r.named_mm, r.other_mm)
        r.close("peak_px", scale(w, h) * peak / 1000, 2.1e-9)
        r.check(
            abs(r.signed_mm) == peak == (r.named_mm if r.probe < 3 else r.other_mm),
            "worst probe and signed maximum",
        )
        for value, misses, n in ((r.named_mm, r.named_fails, 3), (r.other_mm, r.other_fails, 17)):
            r.check(
                0 <= misses <= n * r.frames and value >= 0 and (value > 1) == bool(misses),
                "1 mm miss count",
            )
        signed_probe(r, 120, w, h, r.worst_tick, offsets[r.probe], rule, r.signed_mm)
        pilot = name == "initial" and (s, c) == (90, 60)
        r.check((r.pilot_mm is not None) == pilot, "missing or unexpected pilot")
        if pilot:
            signed_probe(r, 120, w, h, 800, 0, rule, r.pilot_mm)
        if rule == "fine":
            # Both grids are identical on all 20 probes.
            r.same(
                rows[name, cam, w, h, s, c, "local"],
                "named_mm other_mm named_fails other_fails peak_px worst_tick probe signed_mm pilot_mm",
            )
        elif rule == "named":
            r.check(r.named_mm <= 0.04, "inserted vertex exceeds query budget")
    pilot = rows["initial", "B", 320, 285, 90, 60, "uniform"]
    pilot.close("pilot_mm", -9.16462579)
    pilot.close("worst_tick", 800)
    pilot.close("probe", 0)
    for name, _, _, _ in scans:
        totals = {
            rule: sum(
                r.named_fails + r.other_fails
                for r in rows.values()
                if r.set == name and r.rule == rule
            )
            for rule in rules
        }
        expected = (72, 56, 0, 0) if name == "initial" else (137, 114, 0, 0)
        need(tuple(totals.values()) == expected, f"chords.tsv {name} misses")


def estimator_controls():
    def estimate(h, y0, y1, m0, m1):
        slope = (y1 - y0) / h
        return h * max(abs(m0 - slope), abs(m1 - slope)) / 4

    for a, b in ((3, -1), (-0.7, 2), (0, 1)):
        h = 0.12
        # Curvature a*x^2, arbitrary linear part.
        gap = estimate(h, 0, a * h * h + b * h, b, 2 * a * h + b)
        need(abs(gap - abs(a) * h * h / 4) < 1e-15, "quadratic control")
    h = amp = 0.02
    k = tau / h

    def at(x):
        return amp * cos(k * x)

    gap = estimate(h, at(0), at(h), 0, -amp * k * sin(k * h))
    actual = abs((at(0) + at(h)) / 2 - at(h / 2))
    need(gap < 1e-15 and 0.039999 < actual <= amp * k * k * h * h / 8, "one wavelength control")


def refine():
    keys = (
        (camera, rate, s, c, w, h, rule)
        for (camera, rate), s, c, (w, h), rule in product(
            (("A", 12), ("B", 30)), (5, 57, 81, 87, 90), (0, 60), SIZES, RULES
        )
    )
    rows = table(
        "refine",
        "camera rate s cross w h method frames calls forward unresolved misses max_mm mean_mm "
        "tick offset_m signed_mm usage",
        keys,
    )
    for key, r in rows.items():
        coarse, local = (rows[key[:-1] + (mode,)] for mode in ("coarse", "local"))
        rate, w, h, i = r.rate, r.w, r.h, r.tick
        r.close("frames", rate * 8)
        if r.method == "coarse":
            r.close("calls", r.frames * (w // 2 + 2))
        if r.method == "local":
            r.close("calls", sum(local_count(w, h, rate, r.camera, t) for t in range(r.frames)))
        if r.method == "slope":
            r.check(r.calls <= local.calls and r.forward <= local.forward, "exceeded local grid")
            r.check(r.calls <= 1.15 * coarse.calls, "15% budget")
        if r.method == "bound":
            r.check(
                r.calls <= coarse.calls + (local.calls - coarse.calls) // 3 * 255, "depth limit"
            )
            r.check(
                r.usage is not None and r.max_mm <= r.usage + 1e-8 <= 1.00000002, "bound usage"
            )
        else:
            r.check(r.usage is None, "usage applies only to the curvature bound")
        r.check(
            r.calls >= coarse.calls
            and coarse.forward + r.calls - coarse.calls <= r.forward <= 241 * r.calls,
            "coarse queries or evaluations missing",
        )
        if r.calls == coarse.calls:
            r.same(coarse, "forward misses max_mm mean_mm tick offset_m signed_mm")
        r.close("unresolved", 0)
        r.close("max_mm", abs(r.signed_mm))
        n = 26 * r.frames
        r.check(
            0 <= i < r.frames and 0 <= r.misses <= n and bool(r.misses) == (r.max_mm > 1),
            "worst tick or threshold count",
        )
        lower = r.max_mm + max(0, r.misses - 1)
        upper = r.max_mm * r.misses + (n - r.misses) * min(1, r.max_mm)
        r.check(
            lower - 1e-8 * n <= r.mean_mm * n <= upper + 1e-8 * n, "mean outside count bounds"
        )
        phase = (137 * i + 151) % 997 / 997
        offsets = [0] + [0.72 * ((j + phase) / 25 - 0.5) for j in range(25)]
        dx = min(offsets, key=lambda x: abs(x - r.offset_m))
        r.close("offset_m", dx, 5.01e-13)
        signed_probe(r, rate, w, h, i, dx, r.method, r.signed_mm)
    expected = (
        (4804800, 18719832, 451, 10.07398176),
        (7780260, 30318806, 0, 0.70342808),
        (4810713, 18741224, 0, 0.70342808),
        (4827240, 18813815, 0, 0.74456908),
    )
    for rule, summary in zip(RULES, expected):
        part = [r for r in rows.values() if r.method == rule]
        totals = tuple(sum(getattr(r, k) for r in part) for k in ("calls", "forward", "misses"))
        need((*totals, max(r.max_mm for r in part)) == summary, f"refine.tsv {rule} totals")
    print(
        f"Strip checked. 13176 inverse controls, 288 chord rows and {sum(26 * r.frames for r in rows.values())} refinement readings."
    )


def timing():
    rng = randoms(942051)
    coarse = local = 0
    for _, (take, rate), _, _ in product(range(4), (("A", 12), ("B", 30)), range(5), range(2)):
        tick = floor(8 * rate * next(rng) + 0.5)
        for w, h in SIZES:
            coarse += w // 2 + 2
            local += local_count(w, h, rate, take, tick)
    host = ("v22.17.0", "win32", "x64")
    keys = []
    for batch in range(12):
        order = list(RULES)
        for j in range(3, 0, -1):
            k = floor(next(rng) * (j + 1))
            order[j], order[k] = order[k], order[j]
        keys.extend((*host, batch, j, rule) for j, rule in enumerate(order))
    rows = table(
        "line-cost",
        "runtime platform arch batch order rule frames vertices check_sum duration_us",
        keys,
    )
    batches = {}
    for r in rows.values():
        r.close("frames", 320)
        r.check(r.duration_us > 0, "nonpositive recorded interval")
        batches[r.batch, r.rule] = r
    for rule, count, elapsed in zip(
        RULES, (coarse, local, 114533, 114932), (94678.5, 157302, 93276, 104723)
    ):
        times = []
        for i in range(12):
            r = batches[i, rule]
            r.same(batches[0, rule], "check_sum")
            r.close("vertices", count)
            times.append(r.duration_us)
        need(median(times) == elapsed, f"line-cost.tsv {rule} batch median")
    paired = [
        batches[i, "local"].duration_us - batches[i, "slope"].duration_us for i in range(12)
    ]
    need(min(paired) > 0 and median(paired) == 62177, "line-cost.tsv paired durations")
    need(
        sum(batches[i, "slope"].duration_us < batches[i, "coarse"].duration_us for i in range(12))
        == 8,
        "line-cost.tsv coarse comparison",
    )
    print("Timing archive checked. 12 paired batches of 320 frames each. No benchmark run.")


def main():
    history(framing())
    markers()
    turns()
    forward_checks()
    chords()
    estimator_controls()
    refine()
    timing()
    for name, expected in FINGERPRINTS.items():
        data = (HERE / (name + ".tsv")).read_bytes().replace(b"\r\n", b"\n")
        need(
            sha256(data).hexdigest() == expected,
            f"{name}.tsv differs from the reviewed capture. Inspect the diff before updating the fingerprint.",
        )
    print("Wake numerical audit OK. Nine tables.")


if __name__ == "__main__":
    try:
        main()
    except (ValueError, ArithmeticError, OSError) as err:
        raise SystemExit(f"Wake numerical audit failed. {err}") from None
