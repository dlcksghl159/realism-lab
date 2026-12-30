"""F12. The eye is a pose. Millimetres, Y up, forward along negative Z."""

import json
from math import cos, degrees, hypot, radians, sin, atan2
from pathlib import Path

from geometry import Pose, add, angular_gap, apply, dot, product, roll, sub, transpose, yaw

TRACE = json.loads(Path(__file__).with_name("trace.js").read_text(encoding="utf-8").split("=", 1)[1])
CABS = TRACE["cabs"]
RULES = ("seat", "head", "old", "twice", "slot", "late", "world", "frozen", "stale")
PROFILES = ("untracked", "still", "turn", "tilt")
MARK = (720, -20, -60)  # a fixed bolt in neutral seat axes, independent of the eye


def head_input(profile, i):
    if profile in ("untracked", "still"):
        return (0, 0, 0), 0, 0
    lean = TRACE["lean"][i]
    return (lean, TRACE["heave"][i], -lean / 4), TRACE["yaw"][i], 30 if profile == "tilt" else 0


def base(cab, mount):
    chassis = Pose(tuple(cab["origin"]), product(yaw(cab["yaw"]), roll(cab["bank"])))
    seat = Pose(tuple(mount["seat"]), yaw(mount["toe"]))
    return chassis @ seat


def eye(cab_id, i, profile, enabled, rule, prev=None):
    """One evaluation. Keep the live input separate from the previous mount."""
    cab = CABS[cab_id]
    old_id, old_i = prev or (cab_id, 0)
    mount = CABS[old_id] if rule == "stale" else cab
    origin = base(cab, mount)
    pos, heading, tilt = head_input(profile, i)
    head = Pose(pos, product(yaw(heading), roll(tilt))) if rule != "frozen" else Pose()
    available = (2 if rule == "slot" else mount["slot"]) == mount["slot"]
    if not enabled or not available:
        return origin @ head, available

    s = TRACE["lift"][old_i if rule == "late" else i]
    lift = Pose((0, s, 0))
    parent = origin @ lift
    if rule == "head":
        return origin @ head @ lift, True
    if rule == "old" and profile != "untracked":
        local_write = parent.inverse() @ origin @ head
        return parent @ local_write, True
    if rule == "world":
        return lift @ origin @ head, True
    if rule == "twice":
        return parent @ lift @ head, True
    return parent @ head, True


def reference(cab_id, i, profile, enabled):
    """Independent point path. Transform three endpoints to reconstruct the axes."""
    cab = CABS[cab_id]
    lean, heading, tilt = head_input(profile, i)
    s = TRACE["lift"][i] if enabled else 0

    def rotate(p, a, b, deg):
        v = list(p)
        c, t = cos(radians(deg)), sin(radians(deg))
        v[a], v[b] = c * p[a] - t * p[b], t * p[a] + c * p[b]
        return v

    def world(p):
        v = add(cab["seat"], rotate(p, 0, 2, cab["toe"]))
        v = rotate(v, 0, 1, cab["bank"])
        return add(cab["origin"], rotate(v, 0, 2, cab["yaw"]))

    def at(p):
        v = rotate(rotate(p, 0, 1, tilt), 0, 2, heading)
        return world(add(add(v, lean), (0, s, 0)))

    center = at((0, 0, 0))
    axes = tuple(sub(at(axis), center) for axis in Pose().r)
    seat_axes = tuple(sub(world(axis), world((0, 0, 0))) for axis in Pose().r)
    return Pose(center, transpose(axes)), seat_axes, world(MARK)


def sight(eye_pose, point):
    x, y, z = apply(transpose(eye_pose.r), sub(point, eye_pose.p))
    if z >= -30:
        return None
    u, v = 400 - 440 * x / z, 250 + 440 * y / z
    return (u, v) if 0 <= u < 800 and 0 <= v < 500 else None


def orders():
    # First active poses at a crest and at a rebound force an observable handoff.
    for j, (cab_id, first) in enumerate((("A", 0), ("B", 4), ("A", 8))):
        for k in range(13):
            yield j, cab_id, (first + k) % 13


def samples():
    for profile in PROFILES:
        prev = None
        for visit, cab_id, i in orders():
            ref_on, axes, mark = reference(cab_id, i, profile, True)
            ref_off = reference(cab_id, i, profile, False)[0]
            for rule in RULES:
                on, available = eye(cab_id, i, profile, True, rule, prev)
                off, _ = eye(cab_id, i, profile, False, rule, prev)
                x, y, z = apply(axes, sub(on.p, off.p))
                desired = TRACE["lift"][i]
                forward = apply(on.r, (0, 0, -1))
                heading = degrees(atan2(dot(axes[0], forward), -dot(axes[2], forward)))
                yield {
                    "profile": profile,
                    "visit": visit,
                    "cab": cab_id,
                    "frame": i,
                    "rule": rule,
                    "bound": int(available),
                    "lift": desired,
                    "dx": x,
                    "dy": y,
                    "dz": z,
                    "yaw": heading,
                    "delta_err": hypot(x, y - desired, z),
                    "on_err": hypot(*sub(on.p, ref_on.p)),
                    "off_err": hypot(*sub(off.p, ref_off.p)),
                    "rot_err_deg": max(angular_gap(on.r, ref_on.r), angular_gap(off.r, ref_off.r)),
                    "bolt": sight(on, mark),
                }
            prev = (cab_id, i)
