"""Read-only controls for the nine exported tables and the original drawings."""

import json
import re
import sys
from collections import Counter
from math import asin, cos, expm1, fsum, hypot, isfinite, nextafter, sin, sqrt, tau
from pathlib import Path
from xml.etree import ElementTree

sys.dont_write_bytecode = True

from figures import drawings, tables  # noqa: E402
from ink import ImageOval  # noqa: E402
from measure import (  # noqa: E402
    HEADERS,
    bend,
    bend_rows,
    corner,
    corner_ink,
    measurements,
    report,
    warp_rows,
)
from strokes import (  # noqa: E402
    A,
    B,
    BOARDS,
    G,
    SCALE,
    TICKS,
    TOL,
    Stroke,
    bracket,
    cross,
    crossed,
    distance,
    panel,
    panel_phase,
    projected_phase,
    require,
    update_times,
)

HERE = Path(__file__).resolve().parent
SIZES = {
    "clock": 20,
    "frames": 480,
    "fit": 288,
    "warp": 6,
    "bend": 72,
    "corner": 48,
    "ink": 384,
    "wide": 12,
    "border": 61,
}


def near(a, b, tol=1e-8):
    require(abs(a - b) <= tol, f"{a} differs from {b} by more than {tol}")


def check_exports(data):
    require(set(data) == set(SIZES) == set(HEADERS), "table set")
    for name, rows in data.items():
        file = HERE / (name + ".tsv")
        require(len(rows) == SIZES[name], f"{name} row count")
        actual = file.read_text(encoding="ascii")
        expected = report(name, rows)
        if actual == expected:
            continue
        # Allow one last printed unit for platforms with a different libm.
        got, want = actual.splitlines(), expected.splitlines()
        require(actual.endswith("\n") and len(got) == len(want), f"{file.name} line count")
        require(got[0] == want[0], f"{file.name} header")
        for i, (a, b) in enumerate(zip(got[1:], want[1:]), 2):
            if a == b:
                continue
            left, right = a.split("\t"), b.split("\t")
            require(len(left) == len(right), f"{file.name} line {i} columns")
            for field, x, y in zip(HEADERS[name].split(), left, right):
                if x == y:
                    continue
                msg = f"{file.name} line {i} {field} expected {y}, found {x!r}"
                require("." in y and re.fullmatch(r"-?(?:0|[1-9][0-9]*)\.[0-9]{7}", x), msg)
                try:
                    ok = isfinite(float(x)) and abs(float(x) - float(y)) < 1.01e-7
                except ValueError:
                    ok = False
                require(ok, msg)


def check_clocks(data):
    marks = {r[:3]: r[3:] for r in data["clock"]}
    timing = position = 0.0
    times = {i / 240 for i in range(241)}
    for rate in (4, 8, 12, 24, 30, 60):
        for phase in range(4):
            times.update(update_times(rate, phase, False))
    for shape, names in BOARDS.items():
        for view in names:
            job = Stroke(shape, view)
            finer = Stroke(shape, view, 8192)
            oval = ImageOval(job) if shape == "oval" else None
            # Independent polygon length and derivative checks.
            pts = [job.point(job.span * i / 16384) for i in range(16385)]
            near(
                fsum(abs(a - b) for a, b in zip(pts, pts[1:])), job.clock("distance").mass, 0.0001
            )
            for i in range(129):
                q = job.span * i / 128
                p, d, dd = panel(shape, q)
                y, a, b = job.projected(q)
                z = 1 + job.h * p.real
                near(y, job.point(q))
                near(cross(a, b), SCALE**2 * job.c * cross(d, dd) / z**3, 1e-7)
                require(abs(b) <= job.bound + 1e-8, "second derivative bound")
                if oval:
                    near(oval.point(oval.angle(q)), y)
                    near(oval.original(oval.angle(q)), q)
            for kind, v, rule in marks:
                if (kind, v) != (shape, view):
                    continue
                base, high = job.clock(rule), finer.clock(rule)
                mark = job.span / 4
                timing = max(timing, 1000 * abs(base.at(mark) - high.at(mark)))
                for t in times:
                    q = base.parameter(t)
                    near(base.at(q), t, 1e-10)
                    position = max(position, abs(job.point(q) - job.point(high.parameter(t))))
                    if rule in ("panel", "steeper"):
                        near(panel_phase(shape, rule, q), t)
                    if rule == "screen" and oval:
                        near(projected_phase(q, job.h), t)
                    if shape == "spiral" and view == "flat" and rule == "distance":
                        near(expm1(G * q) / 4, t)
                cue, shift, peak, ratio, _ = marks[shape, view, rule]
                require(abs(shift) <= peak + 1e-7 and ratio >= 1, "profile bounds")
                if rule == "distance":
                    near(ratio, 1)
                if oval and rule == "screen":
                    near(cue, 250 - 1000 * asin(job.h * A) / tau, 1e-6)
    require(position < 0.001 and timing < 0.001, "clock refinement")
    for rows, refined in ((data["warp"], warp_rows(8192)), (data["bend"], bend_rows(8192))):
        for original, new in zip(rows, refined, strict=True):
            for a, b in zip(original, new, strict=True):
                if isinstance(a, float):
                    near(a, b, 0.001)
                else:
                    require(a == b, "refined classification")
    spiral = marks["spiral", "tilt", "screen"]
    require(abs(spiral[1]) < 1 and spiral[2] > 44, "spiral cue control")
    print(f"Clock refinement. Peak tip change {position:.3g} px, cue change {timing:.3g} ms.")


def check_alias(data):
    fitted = {r[:4]: r[4:] for r in data["fit"]}
    # The four quadrants have equal length by reflection. At pi/4 the
    # normal gap to the first chord has this analytic maximum.
    gap = (sqrt(2) - 1) * SCALE / sqrt(1 / A**2 + 1 / B**2)
    board = Stroke()
    for i in range(5):
        near(board.sample(i / 4, "distance")[2], board.sample(i / 4, "panel")[2])
    for method in ("panel", "distance", "screen"):
        beta, r2, lo, hi = fitted["flat", method, 4, 0]
        near(beta, 1 / 3)
        near(r2, 1)
        require(lo <= gap <= hi, "diamond gap")
    require(fitted["flat", "panel", 4, 2][0] is None, "constant predictor")
    require(0.014 < fitted["flat", "distance", 60, 0][0] < 0.015, "distance estimate")
    for (_, method, _, _), (beta, r2, lo, hi) in fitted.items():
        require(lo <= hi <= lo + 0.0025001, "fit gap")
        if method == "screen" and beta is not None:
            near(beta, 1 / 3)
            near(r2, 1)
    for parameter, rule, cue, peak, tip in data["warp"]:
        if rule == "panel":
            near(cue, 250)
            near(peak, 0)
            near(tip, 0)
        if parameter == "warped" and rule == "raw":
            near(peak, 650 / tau)
            require(tip > 179, "raw parameter control")


def check_intervals(data):
    remaining = Counter()
    for name in ("frames", "bend"):
        for record in data[name]:
            key = record[:-8] if name == "frames" else record[:4]
            n, step, lo, hi, miss, maybe, count, limit = record[len(key) : len(key) + 8]
            hz, phase, skip = key[-3:]
            require(n == hz + (phase != 0) - skip and step > 0, (name, key))
            require(0 <= lo <= hi <= lo + 0.0025001 and 0 <= miss + maybe <= n, (name, key))
            require(count >= n and limit <= TOL + 1e-12, (name, key))
            if maybe:
                remaining[key] = maybe
    keys = set()
    for item in data["border"]:
        key, idx = item[:6], item[6]
        old_lo, old_hi, lo, hi = item[7:]
        require((key, idx) not in keys, ("duplicate interval", key))
        keys.add((key, idx))
        require(old_lo <= TOL < old_hi and lo <= hi <= lo + 1.01e-5 and hi <= TOL, key)
        remaining[key] -= 1
    require(not any(remaining.values()), "missing threshold checks")
    for shape, n, bad in (("oval", 11016, 3710), ("spiral", 7344, 3980)):
        group = [r for r in data["frames"] if r[0] == shape]
        require(sum(r[6] for r in group) == n and sum(r[10] for r in group) == bad, shape)
    # A complete S crosses the midpoint exactly and reaches its largest
    # segment distance at |q|=1/sqrt(3).
    lo, hi = bracket(bend, -1, 1, 720)
    require(lo <= 120 * 2 / (3 * sqrt(3) * sqrt(1.25)) <= hi and lo > 41, "inflection")
    sample = next(r for r in data["bend"] if r[:4] == ("panel", 24, 2, 1))
    require(sample[-3] < TOL < sample[-2], "midpoint missed an actual frame")
    for rule, hz, phase, skip, hits, gap, vin, vout in data["corner"]:
        require(
            (gap > 1e-7) == (hits == 0) and (vin == vout == 0) == (rule == "quintic"), "corner"
        )
        times = update_times(hz, phase, skip, 33)
        extra = 0
        for a, b in zip(times, times[1:]):
            line = corner_ink(a, b, rule)
            extra += len(line) - 2
            for i in range(17):
                p = corner(a + (b - a) * i / 16, rule)
                require(
                    min(distance(p, x, y) for x, y in zip(line, line[1:])) < 1e-8, "corner split"
                )
        require(extra == int(not hits), "missing corner insertion")
    for method in ("linear", "quintic"):
        require(sum(row[0] == method and row[4] == 0 for row in data["corner"]) == 7, method)


def check_oval_intervals(data):
    # Independent gap formula for the original uncut chords. Only valid
    # where all perpendicular feet fall inside the finite segment.
    views = {name: ImageOval(Stroke("oval", name)) for name in BOARDS["oval"]}
    refined = {row[:7]: row[-2:] for row in data["border"] if row[0] == "oval"}
    for row in data["frames"]:
        shape, name, rule, hz, phase, skip = row[:6]
        if shape != "oval":
            continue
        curve = views[name]
        a, b = curve.x, curve.y
        times = update_times(hz, phase, skip)
        if rule == "panel":
            angles = [curve.angle(t * tau) for t in times]
        elif rule == "screen":
            angles = [t * tau for t in times]
        else:
            angles = [curve.angle(curve.job.sample(t, rule)[0]) for t in times]
        gaps = []
        for i, (left, right) in enumerate(zip(angles, angles[1:])):
            require(curve.forward(left, right), ("finite oval chord", row[:6], i))
            mid = (left + right) / 2
            # Project onto the normal (b cos(mid), a sin(mid)).
            gap = 2 * a * b * sin((right - left) / 4) ** 2 / hypot(b * cos(mid), a * sin(mid))
            gaps.append(gap)
            key = row[:6] + (i,)
            if key in refined:
                lo, hi = refined.pop(key)
                require(lo - 1e-9 <= gap <= hi + 1e-9, ("refined oval gap", key))
        lo, hi, misses = row[8:11]
        require(lo - 1e-9 <= max(gaps) <= hi + 1e-9, ("oval maximum", row[:6]))
        require(sum(gap > TOL for gap in gaps) == misses, ("oval misses", row[:6]))
    require(not refined, "unverified oval border")


def check_ink(data):
    cov = {r[:6]: r[12] for r in data["frames"] if r[0] == "oval"}
    for row in data["ink"]:
        (
            view,
            rule,
            hz,
            phase,
            skip,
            n,
            base,
            simple,
            guard,
            tests,
            forced,
            depth,
            gap,
            lo,
            hi,
            error,
        ) = row
        require(n <= min(base, simple, guard) and tests == 2 * guard - n, "split counts")
        require(0 <= forced <= tests and depth <= 20, "split guard")
        require(
            lo - 1e-9 <= gap <= hi + 1e-9 and hi - lo <= 0.0025001, "independent panel bracket"
        )
        require(gap <= TOL and error < 1e-8, "ink bound or endpoint")
        if view in BOARDS["oval"]:
            require(cov["oval", view, rule, hz, phase, skip] == base, "baseline edges")
    for initial, expected in ((True, (30877, 17063, 15412)), (False, (14192, 3850, 4302))):
        group = [r for r in data["ink"] if (r[0] in BOARDS["oval"]) == initial]
        require(tuple(sum(r[j] for r in group) for j in (6, 7, 8)) == expected, "vertex totals")
    for m, w, forward, est, lo, hi in data["wide"]:
        if forward:
            require(lo - 1e-9 <= est <= hi + 1e-9, "forward midpoint")
        if m == 25 and w == 80:
            require(not forward and lo - est > 4, "finite segment control")
    job = Stroke("oval", "far")
    for name, pair in (("flat", (71, 56)), ("far", (55, 56))):
        [match] = [r for r in data["ink"] if r[:5] == (name, "panel", 24, 0, 1)]
        require(match[7:9] == pair, ("matched edge counts", name))
    curve = ImageOval(job)
    cuts = [job.sample(i / 24)[0] for i in range(25)]
    for method, expected in ((job.ink, 144), (curve.uniform, 56), (curve.ink, 56)):
        lines = [method(a, b) for a, b in zip(cuts, cuts[1:])]
        require(sum(len(s) - 1 for s in lines) == expected, "example count")
        for i, s in enumerate(lines):
            require((s[0], s[-1]) == (job.point(cuts[i]), job.point(cuts[i + 1])), "tip mismatch")


def check_events():
    marker = TICKS // 4
    marks = (marker - 1, marker, marker, marker + 1, 14880, 16800)
    jitter = nextafter(0.25, 1)
    late = 0
    for hz in (24, 30, 60):
        for phase in range(4):
            for skip in (0, 1):
                times = update_times(hz, phase, skip, target=25)
                ticks = [round(t * TICKS) for t in times]
                require(all(k / TICKS == t for k, t in zip(ticks, times)), "tick grid")
                got = [(i, b) for a, b in zip(ticks, ticks[1:]) for i in crossed(marks, a, b)]
                due = [(i, min(b for b in ticks if b >= m)) for i, m in enumerate(marks)]
                require(got == due, ("lost, repeated or late cue", hz, phase, skip))
                raw = next(t for t in times if t >= jitter)
                late += int(raw > due[1][1] / TICKS)
    require(late == 3 and not crossed(marks, marker, marker), "event boundary control")
    require(list(crossed(marks, 14000, 18000)) == [4, 5], "skipped hold")


def check_art():
    for name, text in drawings(tables()).items():
        require((HERE / name).read_text(encoding="utf-8") == text, name)
        if name.endswith(".svg"):
            root = ElementTree.fromstring(text)
            require(root.findtext("{*}title") and root.findtext("{*}desc"), name)
            require(not root.findall(".//{*}image") and not root.findall(".//{*}script"), name)
        else:
            values = json.loads(text.split("const samples = ")[1].splitlines()[0])
            for part, expected in zip(values, (56, 48), strict=True):
                require(len(part["tips"]) == 25 and len(part["extra"]) == 24, name)
                require(24 + sum(map(len, part["extra"])) == expected, name)


def main():
    data = measurements()
    check_exports(data)
    check_clocks(data)
    check_alias(data)
    check_intervals(data)
    check_oval_intervals(data)
    check_ink(data)
    check_events()
    check_art()
    print(f"Pen turns OK. {sum(SIZES.values())} rows, 3 original diagrams and local replay.")


if __name__ == "__main__":
    try:
        main()
    except (ValueError, ArithmeticError, OSError) as error:
        raise SystemExit(f"Pen turns failed. {error}") from None
