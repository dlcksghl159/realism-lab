"""F10. Room pixels. X points right, Y points down, A is actor left."""

from math import atan2, cos, degrees, hypot, radians, sin
from geometry import add, dot, scale, sub, unit

UP = (0, -1)
KEYS = {"A": 1, "D": -1}
COMPASS = {
    "N": UP,
    "NE": (1, -1),
    "E": (1, 0),
    "SE": (1, 1),
    "S": (0, 1),
    "SW": (-1, 1),
    "W": (-1, 0),
    "NW": (-1, -1),
}
RULES = ("actor", "screen", "reversed", "copy", "previous", "early", "mirror")


def left(f):
    return f[1], -f[0]


def det(f, d):
    return f[0] * d[1] - f[1] * d[0]


def bearing(v, last):
    return unit(v) if hypot(*v) > 1e-9 else last


def step(target, side, distance=6, rule="actor", last=UP, fraction=1):
    """Compute one move relative to the current center, then turn to the mark."""
    q = (-target[0], target[1]) if rule == "mirror" else target
    f = bearing(q, last)
    d = scale(left(f), side * distance)
    if rule == "screen":
        d = -side * distance, 0
    elif rule == "reversed":
        d = scale(d, -1)
    elif rule == "copy":
        d = d[0], d[0]
    elif rule == "previous":
        d = scale(left(last), side * distance)
    elif rule in ("arc", "project") and hypot(*q) > 1e-9:
        r = hypot(*q)
        if rule == "project":
            d = sub(q, scale(unit(sub(q, d)), r))
        else:
            angle = side * distance / r
            d = add(scale(q, 1 - cos(angle)), scale(left(q), sin(angle)))
    actual = scale(d, fraction)
    face = f if rule == "early" else bearing(sub(q, actual), f)
    return d, actual, face


def angle_offset(q, side, distance):
    # Independent polar construction in the GameMaker degree convention.
    phi = degrees(atan2(-q[1], q[0])) + 90 * side
    return distance * cos(radians(phi)), -distance * sin(radians(phi))


def single_steps():
    for mark, v in COMPASS.items():
        q = scale(unit(v), 160)
        for rule in RULES:
            for key, sign in KEYS.items():
                _, d, face = step(q, sign, rule=rule)
                f = unit(q)
                desired = sub(q, d)
                wrong = (-q[0], q[1]) if rule == "mirror" else q
                yield {
                    "mark": mark,
                    "rule": rule,
                    "key": key,
                    "dx": d[0],
                    "dy": d[1],
                    "length": hypot(*d),
                    "toward": dot(f, d),
                    "left": -det(f, d),
                    "self_left": -det(unit(wrong), d),
                    "step_error": hypot(*sub(d, angle_offset(q, sign, 6))),
                    "face_error_deg": abs(degrees(atan2(det(face, desired), dot(face, desired)))),
                }


def holds():
    schedules = {str(hz): [1 / hz] * hz for hz in (30, 60, 120)}
    schedules["hitch"] = [1 / 120] * 50 + [1 / 8] + [1 / 120] * 55
    for radius in (24, 80, 160):
        for rate, ticks in schedules.items():
            for rule in ("actor", "project", "arc"):
                q = (0, -radius)
                turn = 0
                for i, dt in enumerate(ticks):
                    d, _, _ = step(q, 1, 240 * dt, rule)
                    if i == 0:
                        forward = dot(unit(q), d)
                    after = sub(q, d)
                    # Sum short signed changes to retain whole turns.
                    turn += atan2(det(q, after), dot(q, after))
                    q = after
                yield {
                    "radius": radius,
                    "rate": rate,
                    "rule": rule,
                    "ticks": len(ticks),
                    "sum_step_sq": sum((dt * 240) ** 2 for dt in ticks),
                    "range": hypot(*q),
                    "first_toward": forward,
                    "angle_deg": degrees(turn),
                    "short_deg": degrees(240 / radius - turn),
                }
