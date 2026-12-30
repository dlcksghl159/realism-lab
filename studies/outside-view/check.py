"""Offline checks using physical rays from the eye to the panel."""

import sys
from hashlib import sha256
from math import acos, atan2, degrees, hypot, radians, tan
from pathlib import Path
from xml.etree import ElementTree

if __name__ == "__main__":
    sys.dont_write_bytecode = True

import figures
import optics as o
from rays import angle, dot, measure

HERE = Path(__file__).resolve().parent
PLAN = {
    "plan.md": "1497e5ed9491676aca29d14782c6aceecaa2e75a892b863438ff911f8ac40414",
    "question.md": "0fa28ae0cb83db7e75db7f98483aafd14108f09ea8731fc96f09cc59a800c0ff",
}
ARMS = ((-1, 0), (1, 0), (0, 1), (0, -1))


def saved(name):
    return (HERE / name).read_text(encoding="utf-8")


def need(ok, message):
    if not ok:
        raise ValueError(message)


def same(value, expected):
    need(abs(value - expected) < 1e-10, f"{value} differs from {expected}")


def ray(x, y, seat):
    # The panel in this test is 640 mm across 1280 pixels.
    return (x / 2, y / 2, seat)


def tangent(center, other):
    t = dot(center, other) / dot(center, center)
    v = tuple(y - t * x for x, y in zip(center, other, strict=True))
    return tuple(a / hypot(*v) for a in v)


def bearings(seat, x, steps):
    center = ray(x, 0, seat)
    return [
        angle(center, ray(x + i * g, j * g, seat)) for (i, j), g in zip(ARMS, steps, strict=True)
    ]


def match(seat, x, goal):
    left, right, v = o.offsets(x, o.distance(seat), goal)
    steps = (left, right, v, v)
    for g, (i, j), theta in zip(steps, ARMS, bearings(seat, x, steps), strict=True):
        same(theta, goal)
        need(g >= 40 - 1e-9, "Matched disks overlap")
        need(
            abs(x + i * g) + 44 <= 640 + 1e-9 and abs(j * g) + 44 <= 360 + 1e-9,
            "Matched disk in inset",
        )


def frame(seat, x, bounds):
    # Begin with center offsets in pixels. No inverse trigonometric formulas from optics.
    room = (596 + x, 596 - x, 316, 316)
    need(min(room) >= 44 - 1e-9, "Pixel layout exceeds the inset")
    base = bearings(seat, x, (44,) * 4)
    measured = o.angles(x, o.distance(seat), 44, 44, 44)
    for actual, expected in zip(base, (*measured, measured[-1]), strict=True):
        same(actual, expected)
    if x == 0:
        same(max(base) - min(base), 0)
    lower = bearings(seat, x, (40,) * 4)
    upper = bearings(seat, x, room)
    middle = bearings(seat, x, tuple((40 + r) / 2 for r in room))
    need(all(a < m < b for a, m, b in zip(lower, middle, upper, strict=True)), "Nonmonotone arm")
    same(bounds.low, max(lower))
    same(bounds.high, min(upper))
    need(bounds.possible == (max(lower) <= min(upper)), "Empty interval")
    if bounds.possible:
        match(seat, x, bounds.middle)
    return max(lower), min(upper)


def axes(seat):
    x = o.EDGE
    center = ray(x, 0, seat)
    # Compare both assumptions about fixation with all four directions in the
    # plane perpendicular to the eye-to-beacon ray.
    for j, (u, v) in enumerate(o.look_points(x, o.distance(seat))):
        gaze = ray(u, v, seat)
        same(angle(center, gaze), atan2(80, seat))
        toward = tangent(center, gaze)
        for k, (dx, dy) in enumerate(ARMS):
            other = tangent(center, ray(x + 44 * dx, 44 * dy, seat))
            radial = j == k // 2
            same(abs(dot(toward, other)), 1 if radial else 0)
            gap, ecc, bearing = measure(
                (1280, 720, 640),
                seat,
                (640 + x, 360),
                (640 + x + 44 * dx, 360 - 44 * dy),
                (640 + u, 360 - v),
            )
            same(ecc, atan2(80, seat))
            same(gap, angle(center, ray(x + 44 * dx, 44 * dy, seat)))
            same(bearing, radians(0 if radial else 90))


def check_points():
    # The diagonal on a centered square makes a 45 degree angle with the row.
    args = ((200, 200, 400), 200, (100, 100), (200, 100))
    gap, _, bearing = measure(*args, (150, 50))
    same(gap, radians(45))
    same(bearing, radians(45))
    need(measure(*args, (100, 100))[-1] is None, "Undefined axis")
    # At a corner the projected horizontal and vertical directions make an oblique angle.
    _, _, corner = measure((1280, 720, 640), 480, (1192, 88), (1192, 132), (997.719, 88))
    same(corner, acos(552 * 272 / (hypot(960, 552) * hypot(960, 272))))
    need(round(degrees(corner), 3) == 82.190, "Corner example")
    for bad in ((201, 100), (float("nan"), 120)):
        try:
            measure(*args, bad)
        except ValueError:
            continue
        raise ValueError("Accepted an invalid position")


def verify_layouts():
    report = []
    for seat, layout, xs, frames, common in o.rows():
        spans = [frame(seat, x, f) for x, f in zip(xs, frames, strict=True)]
        same(common.low, max(a for a, _ in spans))
        same(common.high, min(b for _, b in spans))
        if common.possible:
            for x in xs:
                match(seat, x, common.middle)
        if layout.startswith("Lens"):
            lens = int(layout.split()[1])
            need(len(xs) == 61, "Clip length")
            for i, x in enumerate(xs):
                # Convert the projected position back to a bearing and compare with the world point.
                same(atan2(x * tan(radians(lens / 2)), 640), atan2(6.9, 24 - i * 4 / 15))
            if lens == 90:
                same(xs[0], 184)
                same(xs[-1], 552)
                same(common.low, frames[0].low)
                same(common.high, frames[-1].high)
            report.append((sum(f.possible for f in frames), common.possible))
    need(
        report == [(60, False), (61, True), (61, False), (61, True), (61, True), (61, True)],
        "Clip counts",
    )
    for seat, shift in zip(o.SEATS_MM, (4, 0, 0), strict=True):
        d = o.distance(seat)
        axes(seat)
        need(o.shift(d) == shift, "First feasible shift")
        for dx in range(45):
            x = 552 - dx
            low, high = frame(seat, x, o.allowed(x, d))
            need((low <= high) == (dx >= shift), "Inward motion")


def verify_snap():
    precise, integer = o.snap_check()
    need(integer == [[43], [44], [40]], "Whole-pixel candidates")
    need([round(v, 3) for v in precise] == [42.768, 43.634, 40.335], "Fractional offsets")
    rounded = tuple(round(v) for v in precise)
    need(rounded == (43, 44, 40), "Rounded center gaps")
    actual = bearings(720, 552, (*rounded, rounded[-1]))
    need(max(actual) > min(actual), "Integer gaps matched unexpectedly")


def verify():
    shipped = HERE.parents[1] / "skills" / "realism-lab" / "scripts" / "rays.py"
    need(shipped.read_text(encoding="utf-8") == saved("rays.py"), "Update the installed calculator")
    for name, digest in PLAN.items():
        need(sha256(saved(name).encode()).hexdigest() == digest, f"Changed plan {name}")
    check_points()
    verify_layouts()
    verify_snap()
    for table in (o.edge_table(), o.track_table()):
        need(table in saved("README.md"), f"Stale table {table.splitlines()[0]}")
    for name, art in (("pair.svg", figures.pair()), ("clip.svg", figures.clip())):
        need(art == saved(name), f"Changed diagram {name}")
        need(ElementTree.fromstring(art).tag.endswith("}svg"), name)
    print("Three seats, two look points per seat, two lenses and 366 projected samples checked.")
    print("At 720 mm and 90 degrees all 61 frames allow a match. No angle works in all 61.")
    print("Physical rays, integer positions, both tables and both diagrams agree.")


if __name__ == "__main__":
    try:
        verify()
    except (ValueError, OSError, ElementTree.ParseError) as error:
        sys.exit(f"Check failed. {error}")
