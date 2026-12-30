# SPDX-License-Identifier: MIT
"""Scripted contact replay. No engine, dependencies or file writes."""

from dataclasses import dataclass
from math import cos, fsum, hypot, isclose, radians, sin
from pathlib import Path


DT = .01
EARLY, LATE = 8, 6
TAKEOFF, GRAVITY = 6.0, 20.0
BRUSH = 50
LIMIT = cos(radians(45))
EPS = 1e-10
OFFSETS = range(-10, 11)
POLICIES = ("Any upward face", "Normalized average", "One walkable face")


def check(ok, reason):
    if not ok:
        raise AssertionError(reason)


def dot(a, b):
    return fsum(x * y for x, y in zip(a, b))


def scaled(k, v):
    return tuple(k * x for x in v)


def plus(*vectors):
    return tuple(fsum(axis) for axis in zip(*vectors))


def unit(v):
    return scaled(1 / hypot(*v), v)


@dataclass(frozen=True)
class Frame:
    up: tuple
    side: tuple

    def normal(self, degrees):
        theta = radians(degrees)
        return plus(scaled(cos(theta), self.up), scaled(sin(theta), self.side))


def frames():
    for sign in (-1, 1):
        yield Frame((0, -1), (sign, 0))
    for yaw in range(0, 360, 30):
        yield Frame((0, 1, 0), (cos(radians(yaw)), 0, sin(radians(yaw))))


def supports(policy, frame, normals, velocity, lift):
    # All faces of this contact sample share a translation along up.
    relative = plus(velocity, scaled(-lift, frame.up))
    hits = [unit(n) for n in normals if hypot(*n) > EPS]
    hits = [n for n in hits if dot(relative, n) <= EPS]
    if not hits:
        return False
    if policy == "Any upward face":
        return any(dot(n, frame.up) > EPS for n in hits)
    if policy == "Normalized average":
        total = plus(*hits)
        return hypot(*total) > EPS and dot(unit(total), frame.up) >= LIMIT - EPS
    if policy == "One walkable face":
        return any(dot(n, frame.up) >= LIMIT - EPS for n in hits)
    raise ValueError(policy)


@dataclass(frozen=True)
class Jump:
    tick: int
    press: int
    support: int
    speed: float


class Controller:
    def __init__(self, policy, frame, early=EARLY, late=LATE):
        self.policy = policy
        self.frame = frame
        self.early = early
        self.late = late
        self.held = False
        self.press = None
        self.support = None

    def step(self, tick, held, normals=(), velocity=None, lift=0.0):
        if held and not self.held:
            self.press = tick
        self.held = held
        if self.press is not None and tick - self.press > self.early:
            self.press = None
        if velocity is None:
            velocity = scaled(0, self.frame.up)
        if supports(self.policy, self.frame, normals, velocity, lift):
            self.support = (tick, lift)
        if self.support is not None and tick - self.support[0] > self.late:
            self.support = None
        if self.press is None or self.support is None:
            return None
        last_tick, inherited = self.support
        event = Jump(tick, self.press, last_tick, TAKEOFF + inherited)
        self.press = self.support = None
        return event


def flat_battery(policy, frame):
    passed = 0
    for landing in (False, True):
        for press in OFFSETS:
            c = Controller(policy, frame)
            actual = None
            for t in range(-10, 12):
                on_floor = t >= 0 if landing else t <= 0
                actual = c.step(t, t >= press, (frame.up,) if on_floor else ())
                if actual:
                    break
            if landing:
                at = max(press, 0)
                expected = Jump(at, press, at, 6) if press >= -8 else None
            else:
                expected = Jump(press, press, min(press, 0), 6) if press <= 6 else None
            check(actual == expected, (policy, landing, press, actual, expected))
            passed += 1

    # A fresh air press after a committed jump cannot spend grace again.
    for again in range(2, 11):
        c = Controller(policy, frame)
        events = []
        for t in range(22):
            v = scaled(6 - t * DT * GRAVITY if t else 0, frame.up)
            event = c.step(t, t in (0, again), (frame.up,) if t == 0 else (), v)
            if event:
                events.append(event)
        check(events == [Jump(0, 0, 0, 6)], (policy, again, events))
        passed += 1
    return passed


def descent(policy, frame, angles, offset, early=EARLY, late=LATE):
    """After one takeoff, supply one tick of contact until the next takeoff."""
    c = Controller(policy, frame, early, late)
    first = c.step(0, True, (frame.up,))
    check(first == Jump(0, 0, 0, 6), "Initial jump")
    for t in range(1, BRUSH + 21):
        normals = tuple(frame.normal(a) for a in angles) if t == BRUSH else ()
        v = scaled(first.speed - GRAVITY * t * DT, frame.up)
        event = c.step(t, t == BRUSH + offset, normals, v)
        if event:
            return event
    return None


def sweep(policy, frame, angles, expected):
    symbols = []
    for offset in OFFSETS:
        result = descent(policy, frame, angles, offset)
        want = None
        if expected and -8 <= offset <= 6:
            want = Jump(50 + max(0, offset), 50 + offset, 50, 6)
        check(result == want, (policy, frame, angles, offset, result, want))
        symbols.append("." if not result else "B" if offset < 0 else "C" if offset > 0 else "X")
    return "".join(symbols)


def movement(frame):
    # Frictionless projection for the one-face brush. Up is a signed axis.
    impact = scaled(TAKEOFF - GRAVITY * BRUSH * DT, frame.up)
    n = frame.normal(60)
    slide = plus(impact, scaled(-min(0, dot(impact, n)), n))
    check(isclose(dot(impact, frame.up), -4), "Incoming vertical speed")
    check(isclose(dot(slide, frame.up), -3) and abs(dot(slide, n)) < EPS, "Slide")
    for policy, expected in zip(POLICIES, (6, -3, -3)):
        event = descent(policy, frame, (60,), 0)
        out = event.speed if event else dot(slide, frame.up)
        check(isclose(out, expected), (policy, "Vertical speed"))

    # The very same press either survives until a landing or elapses in air.
    for landing, next_press, expected in (
            (57, None, Jump(57, 50, 57, 6)),
            (58, None, Jump(58, 50, 58, 6)),
            (59, None, None),
            (62, 63, Jump(63, 63, 63, 6))):
        c = Controller(POLICIES[-1], frame)
        check(c.step(0, True, (frame.up,)) == Jump(0, 0, 0, 6), "Launch")
        result = None
        for t in range(1, 72):
            v = scaled(TAKEOFF - GRAVITY * t * DT, frame.up)
            faces = ()
            if t == BRUSH:
                faces = (n,)
            elif t > BRUSH:
                v = plus(slide, scaled(-GRAVITY * (t - BRUSH) * DT, frame.up))
                if t >= landing:
                    faces = (frame.normal(25),)
                    if t > landing:
                        v = None
            result = c.step(t, t == BRUSH or t == next_press, faces, v)
            if result:
                break
        check(result == expected, ("Landing", landing, result, expected))

    c = Controller(POLICIES[-1], frame)
    event = c.step(0, True, (frame.up,), scaled(1, frame.up), lift=2)
    check(event == Jump(0, 0, 0, 8), "Inherit rising support velocity once")
    check(c.step(1, False, (frame.up,), scaled(7.8, frame.up), lift=2) is None,
          "Separating from rising support")
    check(c.step(2, True) is None, "Stale support restored grace")

    # A steep touch can coincide with authentic grace from an earlier ledge.
    for delay in (2, 7):
        c = Controller(POLICIES[-1], frame)
        c.step(0, False, (frame.up,))
        for t in range(1, delay):
            c.step(t, False)
        event = c.step(delay, True, (n,), scaled(-delay * GRAVITY * DT, frame.up))
        expected = Jump(2, 2, 0, 6) if delay == 2 else None
        check(event == expected, "Only the old ledge may authorize this press")

    for early, late, expected in ((8, 0, 9), (0, 6, 7), (0, 0, 1)):
        for policy, faces in ((POLICIES[0], (60,)), (POLICIES[-1], (30, 70))):
            count = sum(descent(policy, frame, faces, p, early, late) is not None
                        for p in OFFSETS)
            check(count == expected, ("Reduced timing", early, late, faces, count))


def run(frame):
    for pair, degrees in (((-60, 60), 0), ((30, 70), 50)):
        direction = unit(plus(*(frame.normal(a) for a in pair)))
        check(isclose(dot(direction, frame.up), cos(radians(degrees))),
              ("Mean normal", pair))

    rows = []
    traces = []
    for policy, valid in zip(POLICIES, ((True, True, True), (False, True, False),
                                       (False, False, True))):
        flat = flat_battery(policy, frame)
        counts = []
        for angles, allowed in zip(((60,), (-60, 60), (30, 70)), valid):
            trace = sweep(policy, frame, angles, allowed)
            if len(angles) == 2:
                check(trace == sweep(policy, frame, angles[::-1], allowed), "Face order")
            counts.append(len(trace) - trace.count("."))
            if angles == (60,):
                traces.append(trace)
        rows.append((policy, flat, *counts))

    for angle in (0, 25, 44.9, 45, 45.1, 60, 90, 180):
        for scale in (.2, 1, 3):
            face = scaled(scale, frame.normal(angle))
            ok = supports(POLICIES[-1], frame, (face,), scaled(-4, frame.up), 0)
            check(ok == (angle <= 45), ("Threshold", angle, scale))
    movement(frame)
    return rows, traces


def main():
    results = [run(f) for f in frames()]
    check(len(results) == 14 and all(r == results[0] for r in results), "Orientation")
    rows, traces = results[0]
    doc = Path(__file__).with_name("README.md").read_text(encoding="utf-8").splitlines()
    for row, trace in zip(rows, traces):
        line = "| " + " | ".join(map(str, row)) + " |"
        check(line in doc, f"Readme table mismatch {line}")
        check(trace in doc, f"Readme timing mismatch {trace}")
        print(line, trace)
    print("PASS  2 mirrored 2D directions and 12 headings in 3D")


if __name__ == "__main__":
    main()
