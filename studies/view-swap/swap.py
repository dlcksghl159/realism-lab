"""Pinhole inspection fixture. Camera X goes right, Y up and Z forward."""

from dataclasses import dataclass
from math import asin, atan, atan2, cos, dist, hypot, radians, sin, sqrt, tan
from typing import NamedTuple

WIDTH, HEIGHT = 960, 540
CURSOR = (600.0, 202.5)
NEAR = 0.08
CENTER = (-0.24, 0.0, 2.4)
RADIUS = 0.46
POST_Z = 0.8
STUD = (0.24, 0.0)
SIZE = 0.025


def difference(a, b):
    return tuple(x-y for x, y in zip(a, b))


def dot(a, b):
    return sum(x*y for x, y in zip(a, b))


def rotate(p, angle):
    x, y = p
    c, s = cos(angle), sin(angle)
    return c*x-s*y, s*x+c*y


def focal(vfov):
    return HEIGHT / (2*tan(vfov/2))


@dataclass(frozen=True)
class View:
    eye: tuple
    vfov: float
    yaw: float
    pitch: float

    def axes(self):
        c, s = cos(self.yaw), sin(self.yaw)
        a, b = cos(self.pitch), sin(self.pitch)
        return (c, 0, -s), (-s*b, a, -c*b), (s*a, b, c*a)

    def ray(self, cursor=CURSOR):
        x, y = cursor
        f = focal(self.vfov)
        u, v = (x-WIDTH/2)/f, (HEIGHT/2-y)/f
        return tuple(u*a+v*b+c for a, b, c in zip(*self.axes()))

    def project(self, point):
        delta = difference(point, self.eye)
        right, up, forward = self.axes()
        depth = dot(forward, delta)
        if depth < NEAR:
            raise ValueError("point at or behind the near plane")
        m = focal(self.vfov)/depth
        return WIDTH/2 + m*dot(delta, right), HEIGHT/2 - m*dot(delta, up)


def aim(eye, point, vfov, cursor=CURSOR):
    """Solve yaw and pitch for a fixed viewport location on an upright camera."""
    x, y, z = difference(point, eye)
    r = hypot(x, y, z)
    if r == 0 or not 0 < vfov < radians(180):
        raise ValueError("invalid target or field of view")
    f = focal(vfov)
    u, v = (cursor[0]-WIDTH/2)/f, (HEIGHT/2-cursor[1])/f
    length = hypot(u, v, 1)
    k = y*length/(r*hypot(1, v))
    if abs(k) >= 1 or r/length < NEAR:
        raise ValueError("no regular forward solution at this cursor and lens")
    pitch = asin(k)-atan(v)
    if abs(pitch) >= radians(90):
        raise ValueError("pitch outside the upright branch")
    yaw = atan2(x, z) - atan2(u, cos(pitch)-v*sin(pitch))
    return View(eye, vfov, yaw, pitch)


class Bar(NamedTuple):
    left: float
    right: float
    top: float
    bottom: float = -0.28

    def includes(self, x, y):
        # Count touching. The tiny margin stabilizes a hit reused on an edge.
        pad = 1e-12
        return (self.left-pad <= x <= self.right+pad and self.bottom-pad <= y <= self.top+pad)


LOW = Bar(0.12, 0.18, 0.14)
HIGH = Bar(0.12, 0.18, 0.22)
THIN = Bar(0.80*0.405/2.405, 0.80*0.412/2.412, 0.14)


class Hit(NamedTuple):
    name: str
    local: tuple

    def position(self, angle):
        if self.name == "dial":
            x, y = rotate(self.local, angle)
            return CENTER[0]+x, CENTER[1]+y, CENTER[2]
        if self.name == "bar":
            return (*self.local, POST_Z)
        raise ValueError("no anchor on an empty ray")

    def part(self):
        if self.name == "dial" and dist(self.local, STUD) <= SIZE:
            return "stud"
        return self.name


SELECTED = Hit("dial", STUD)


def at_z(eye, ray, z):
    t = (z-eye[2])/ray[2]
    return eye[0]+t*ray[0], eye[1]+t*ray[1]


def pick(view, bar, angle, cursor=CURSOR):
    """Closest hit for this two-plane scene with both surfaces ahead of the lens."""
    ray = view.ray(cursor)
    if ray[2] <= 0:
        return Hit("empty", ())
    if bar is not None:
        point = at_z(view.eye, ray, POST_Z)
        if bar.includes(*point):
            return Hit("bar", point)
    x, y = at_z(view.eye, ray, CENTER[2])
    local = rotate((x-CENTER[0], y-CENTER[1]), -angle)
    if hypot(*local) <= RADIUS:
        return Hit("dial", local)
    return Hit("empty", ())


class Route(NamedTuple):
    bar: Bar | None = LOW
    lift: float = 0.0
    side: int = 1
    turn: float = 0.0

    def eye(self, t):
        return 0.60*self.side*t, 4*self.lift*t*(1-t), -1.20*t

    def angle(self, t):
        return t*self.turn


ROUTES = {
    "open": Route(None),
    "straight": Route(),
    "lift": Route(lift=0.32),
    "left": Route(side=-1),
    "tall": Route(HIGH, 0.32),
    "thin": Route(THIN),
    "turn": Route(None, turn=radians(90)),
}


def lens(t):
    return radians(60 - 15*t)


def samples(hz, phase):
    """Include both endpoints. Offset interior samples by quarter-frame increments."""
    yield 0.0
    for j in range(1 if phase == 0 else 0, hz):
        yield (j + phase/4)/hz
    yield 1.0


class Frame(NamedTuple):
    t: float
    view: View
    angle: float
    covered: bool
    hit: Hit
    stored: Hit
    error: float


def replay(route, rule, hz=60, phase=0):
    """A cursor hit and an inspection anchor are separate records."""
    start, end = [aim(route.eye(t), SELECTED.position(route.angle(t)), lens(t)) for t in (0, 1)]
    stored = SELECTED
    for t in samples(hz, phase):
        eye, angle, fov = route.eye(t), route.angle(t), lens(t)
        feature = SELECTED.position(angle)
        if rule == "angles":
            yaw = (1-t)*start.yaw + t*end.yaw
            pitch = (1-t)*start.pitch + t*end.pitch
            view = View(eye, fov, yaw, pitch)
        elif rule == "world":
            view = aim(eye, SELECTED.position(0), fov)
        elif rule in ("pin", "replace"):
            view = aim(eye, stored.position(angle), fov)
        else:
            raise ValueError(rule)
        x, y = view.project(feature)
        if not (0 <= x < WIDTH and 0 <= y < HEIGHT):
            raise ValueError("the fixture expects an in-frame stud center")
        crossed = False
        if route.bar is not None:
            crossed = route.bar.includes(*at_z(eye, difference(feature, eye), POST_Z))
        hit = pick(view, route.bar, angle)
        if rule == "replace":
            stored = hit
        yield Frame(t, view, angle, crossed, hit, stored, dist((x, y), CURSOR))


def crossing(bar):
    """Time when the static feature ray touches each x edge on a rightward move."""
    return tuple(2*x/(0.8-x) for x in (bar.left, bar.right))


def height_factor(t):
    """Height of the sightline on the bar per metre of eye lift."""
    return 16*t*(1-t)/(3*(2+t))


def hidden_time(route):
    """Exact duration for the rightward static-target paths, including partial lifts."""
    if route.side != 1 or route.turn or route.bar is None:
        raise ValueError("requires right shoulder, static dial and a bar")
    a, b = crossing(route.bar)
    k, top = 16*route.lift, route.bar.top
    disc = (k - 3*top)**2 - 24*k*top
    if k == 0 or disc <= 0:
        return b-a
    start = (k-3*top-sqrt(disc))/(2*k)
    end = (k-3*top+sqrt(disc))/(2*k)
    return b-a-max(0, min(end, b)-max(start, a))
