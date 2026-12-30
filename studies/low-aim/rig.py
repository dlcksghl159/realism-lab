"""Original prop study. World units are metres, seconds and degrees. Z is up."""

from dataclasses import dataclass
from math import atan2, cos, degrees, dist, hypot, radians, sin, tan

HEIGHT = 1.50
SIDE = 0.18
BARREL = 0.32
RADIUS = 0.05
STOP = 75.0
SWIVEL = 35.0
FADE = 0.50
SPEED = 2.0
TAKES = ("turn", "copy", "stop", "swivel")
Point = tuple[float, float, float]


def advance(p, v, length):
    return tuple(a + length * b for a, b in zip(p, v))


def direction(a, b):
    length = dist(a, b)
    return tuple((y - x) / length for x, y in zip(a, b))


def horizontal(deg):
    return cos(radians(deg)), sin(radians(deg)), 0.0


def mix(a, b, u):
    return tuple((1 - u) * x + u * y for x, y in zip(a, b))


def separation(a, b):
    """Angle between unit vectors. Avoid loss of precision near parallel."""
    return degrees(2 * atan2(dist(a, b), hypot(*(x + y for x, y in zip(a, b)))))


def ease(x):
    return x * x * (3 - 2 * x)


def foot(t, side):
    """One straight run. Each shoe stays at its world contact for 220 ms."""
    stride = 0.64
    contact = 0.22
    phase = (t + (0.32 if side < 0 else 0)) % stride
    start = t - phase
    u = max(0.0, (phase - contact) / (stride - contact))
    x = SPEED * (start + contact / 2 + stride * ease(u))
    return x, side * 0.09, 0.14 * sin(u * radians(180)) ** 2


@dataclass(frozen=True)
class Track:
    hub: Point
    legs: float
    mark: Point
    feet: tuple[Point, Point]

    @property
    def reach(self):
        return dist(self.hub[:2], self.mark[:2])

    @property
    def bearing(self):
        if self.reach == 0:
            return 0.0
        dx, dy = (self.mark[i] - self.hub[i] for i in (0, 1))
        yaw = (degrees(atan2(dy, dx)) - self.legs) % 360
        # Use the left branch at an exact rear tie, including roundoff.
        return yaw - 360 if yaw > 180 + 1e-10 else min(yaw, 180)

    def on_floor(self, turn):
        return advance((*self.hub[:2], 0.0), horizontal(self.legs + turn), self.reach)

    def socket(self, turn, side=SIDE):
        return advance(self.hub, horizontal(self.legs + turn + 90), side)


def cross(t):
    return Track((SPEED * t, 0, HEIGHT), 0.0, (0, 0, 0), (foot(t, 1), foot(t, -1)))


def shot(legs=0, azimuth=135, dip=60, radius=None):
    """Orient a frozen stride and independently place a mark by world azimuth."""
    if radius is None:
        radius = 0.0 if dip == 90 else HEIGHT / tan(radians(dip))
    mark = advance((0, 0, 0), horizontal(azimuth), radius)
    forward, left = horizontal(legs), horizontal(legs + 90)
    feet = tuple(
        advance(advance((0, 0, z), forward, x), left, y) for x, y, z in cross(0).feet
    )
    return Track((0, 0, HEIGHT), legs, mark, feet)


@dataclass(frozen=True)
class Pose:
    turn: float
    axis: Point

    def spot(self, track, side=SIDE):
        """Extend the visible barrel from its tip, stopping at the floor."""
        tip = advance(track.socket(self.turn, side), self.axis, BARREL)
        if tip[2] <= 0 or self.axis[2] >= 0:
            raise ValueError("No forward floor crossing")
        return advance(tip, self.axis, -tip[2] / self.axis[2])

    def miss(self, track, side=SIDE):
        return dist(self.spot(track, side), track.mark)

    def swivel(self, track):
        neutral = direction(track.socket(self.turn), track.on_floor(self.turn))
        return separation(neutral, self.axis)


def light(track, turn, side=SIDE, limit=180.0):
    """Swing the beam toward the mark in the plane of the two directions."""
    source = track.socket(turn, side)
    axis = direction(source, track.mark)
    rest = direction(source, track.on_floor(turn))
    angle = separation(axis, rest)
    if angle > limit:
        # Spherical interpolation. Both rays point down, ruling out opposition.
        a, b = sin(radians(angle - limit)), sin(radians(limit))
        axis = direction((0, 0, 0), advance(tuple(x * a for x in rest), axis, b))
    return Pose(turn, axis)


def aim(track, take, side=SIDE):
    turn = track.bearing
    if take == "turn":
        return light(track, turn, side)
    if take == "copy":
        return Pose(turn, direction(track.hub, track.mark))
    turn = min(STOP, max(-STOP, turn))
    if take == "stop":
        return Pose(turn, direction(track.socket(turn, side), track.on_floor(turn)))
    if take == "swivel":
        turn *= ease(min(1, track.reach / FADE))
        return light(track, turn, side, SWIVEL)
    raise ValueError(take)


def between(a, b, u):
    """Linear chest turn and normalized linear blend of world lamp directions."""
    axis = mix(a.axis, b.axis, u)
    return Pose((1 - u) * a.turn + u * b.turn, direction((0, 0, 0), axis))
