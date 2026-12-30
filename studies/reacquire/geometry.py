"""Rigid maps, a pinhole and two small controls. Right handed, metres, forward -Z."""

from dataclasses import dataclass
from itertools import product
from math import cos, dist, radians, sin

Point = tuple[float, float, float]
Matrix = tuple[Point, Point, Point]
Pixel = tuple[float, float]
ZERO = (0.0, 0.0, 0.0)
FORWARD = (0.0, 0.0, -1.0)
IDENTITY = ((1.0, 0.0, 0.0), (0.0, 1.0, 0.0), (0.0, 0.0, 1.0))
TIP = (0.06, -0.02, -0.13)  # pen tip in joint coordinates
GUIDE = (0.18, -0.08, -0.55)  # fixed room point
FOCAL = 520.0  # px
CENTER = (480.0, 320.0)


def plus(a, b):
    return a[0] + b[0], a[1] + b[1], a[2] + b[2]


def minus(a, b):
    return a[0] - b[0], a[1] - b[1], a[2] - b[2]


def dot(a, b):
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]


def rotate(m, p):
    return dot(m[0], p), dot(m[1], p), dot(m[2], p)


def transpose(m):
    a, b, c = m
    return (a[0], b[0], c[0]), (a[1], b[1], c[1]), (a[2], b[2], c[2])


def multiply(a, b):
    x, y, z = transpose(b)
    return tuple((dot(r, x), dot(r, y), dot(r, z)) for r in a)


@dataclass(frozen=True, slots=True)
class Pose:
    """A_from_B @ B_from_C maps a point expressed in C into A."""

    position: Point = ZERO
    axes: Matrix = IDENTITY

    def point(self, p: Point) -> Point:
        return plus(self.position, rotate(self.axes, p))

    def __matmul__(self, child: "Pose") -> "Pose":
        return Pose(self.point(child.position), multiply(self.axes, child.axes))

    def inverse(self) -> "Pose":
        back = transpose(self.axes)
        return Pose(rotate(back, minus(ZERO, self.position)), back)


def pose(x=0.0, y=0.0, z=0.0, *, yaw=0.0, pitch=0.0, roll=0.0):
    """Angles in degrees, rotation Y @ X @ Z on column vectors."""
    cy, sy = cos(radians(yaw)), sin(radians(yaw))
    cx, sx = cos(radians(pitch)), sin(radians(pitch))
    cz, sz = cos(radians(roll)), sin(radians(roll))
    ry = ((cy, 0, sy), (0, 1, 0), (-sy, 0, cy))
    rx = ((1, 0, 0), (0, cx, -sx), (0, sx, cx))
    rz = ((cz, -sz, 0), (sz, cz, 0), (0, 0, 1))
    return Pose((x, y, z), multiply(ry, multiply(rx, rz)))


def project(p: Point) -> Pixel:
    """Continuous image coordinates. Never clamp a bad projection to the viewport."""
    if not -p[2] > 0.05:
        raise ValueError("outside the test frustum in depth")
    ratio = FOCAL / -p[2]
    return CENTER[0] + ratio * p[0], CENTER[1] - ratio * p[1]


def advance(room_from_app, old_offset, change, new_offset):
    """Carry an external calibration across a known natural origin change."""
    return room_from_app @ old_offset.inverse() @ change @ new_offset


@dataclass(frozen=True, slots=True)
class Alignment:
    tip: Point
    tip_pixel: Pixel
    guide_pixel: Pixel


def alignment(offset_mm, yaw, shift, eye_x=0.0):
    """Reconstruct one observation through the correct and unadjusted bases."""
    offset = pose(offset_mm / 1000)
    change = pose(*shift, yaw=yaw)
    # Construct the new device output directly from the two natural frames.
    app_from_room = (change @ offset).inverse()
    app_from_hand = app_from_room @ Pose(minus(GUIDE, TIP))
    app_from_eye = app_from_room @ pose(eye_x)

    def draw(base):
        tip = (base @ app_from_hand).point(TIP)
        eye = (base @ app_from_eye).inverse()
        return Alignment(tip, project(eye.point(tip)), project(eye.point(GUIDE)))

    return draw(advance(offset, offset, change, offset)), draw(offset @ change)


OFFSETS = (-250, -80, 0, 80, 250)
YAWS = (-60, -15, 0, 15, 60)
SHIFTS = (ZERO, (0.12, 0.0, 0.09))
EYES = (-0.032, 0.0, 0.032)


def sweep():
    for dx, yaw, shift in product(OFFSETS, YAWS, SHIFTS):
        pair = [alignment(dx, yaw, shift, x) for x in EYES]
        tips = [1000 * dist(a.tip, b.tip) for a, b in pair]
        rings = [dist(a.tip_pixel, b.tip_pixel) for a, b in pair]
        markers = [dist(a.guide_pixel, b.guide_pixel) for a, b in pair]
        yield (dx, yaw, int(shift != ZERO), max(tips), max(rings), *markers)


def mix(a, b):
    return tuple(0.75 * x + 0.25 * y for x, y in zip(a, b))


def returns():
    """First draw after a change during absence. The wrist has no physical rotation."""
    old = pose(0.25)
    new = pose(*SHIFTS[1], yaw=60) @ old
    before = old.inverse().point(GUIDE)
    rebased = (new.inverse() @ old).point(before)
    for motion_mm in (0, 120):
        target = plus(GUIDE, (motion_mm / 1000, 0.0, 0.0))
        after = new.inverse().point(target)
        raw = new.point(mix(before, after))
        converted = new.point(mix(rebased, after))
        for name, tip, displayed_wrist in (
            ("direct", target, minus(target, TIP)),
            ("raw pen", raw, minus(target, TIP)),
            ("transported pen", converted, minus(target, TIP)),
            ("transported pair", converted, minus(converted, TIP)),
        ):
            yield (
                motion_mm,
                name,
                1000 * dist(plus(displayed_wrist, TIP), tip),
                1000 * dist(minus(target, TIP), displayed_wrist),
                1000 * dist(target, tip),
                dist(project(GUIDE), project(tip)),
                dist(project(target), project(tip)),
            )
