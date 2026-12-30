"""Original one-pivot animation test. Quaternion order is X, Y, Z, W."""

import json
from collections import Counter
from fractions import Fraction as F
from itertools import product
from math import acos, atan2, cos, degrees, hypot, isfinite, radians, sin, sqrt

TURNS = (-80, -40, -20, 0, 20, 40, 80)
MOUNTS = tuple(range(-170, 171, 20))
BANKS = (-120, -60, 0, 60, 120)
INTERVALS = (1, 2, 4)
STEPS = 16
EPS = 1e-6
IDENTITY = (0.0, 0.0, 0.0, 1.0)


def wrap(angle):
    return (angle + 180) % 360 - 180


def sprite(angle):
    """Nearest octant, with exact halfway cases rounding upward."""
    return 45 * (((angle + F(45, 2)) // 45) % 8)


def planar():
    tally = Counter()
    for world, mount in product(TURNS, MOUNTS):
        local = wrap(world - mount)
        tally["cases"] += 1
        tally["winding"] += world != mount + local
        for t, where in ((F(0), "start"), (F(1, 2), "mid"), (F(1), "end")):
            a = t * (mount + local)
            b = t * world
            tally[where, "backward"] += abs(wrap(a - b)) > 90
            tally[where, "sprites"] += abs(wrap(sprite(a) - sprite(b))) > 90
    return tally


def inspect_angles(mount, local):
    mount, local = wrap(F(mount)), wrap(F(local))
    goal = wrap(mount + local)
    if -180 in (mount, local, goal):
        raise ValueError(
            "A half turn needs an explicit direction. Try a nearby pair or write an intermediate key."
        )
    half = (mount + local) / 2
    desired = goal / 2
    correction = wrap(desired - mount / 2)
    return "\n".join(
        (
            f"Shortest world turn    {goal} degrees",
            f"Separate turns in total   {mount + local} degrees",
            f"Midpoint nose difference   {abs(wrap(half - desired))} degrees",
            f"Midpoint local key for the shortest world path   {correction} degrees",
            "Angles start at zero. Preserve authored spins with explicit intermediate poses.",
        )
    )


def axis(index, angle):
    q = [0.0, 0.0, 0.0, cos(radians(angle) / 2)]
    q[index] = sin(radians(angle) / 2)
    return tuple(q)


def mul(a, b):
    x, y, z, w = a
    i, j, k, r = b
    return (
        w * i + r * x + y * k - z * j,
        w * j + r * y + z * i - x * k,
        w * k + r * z + x * j - y * i,
        w * r - x * i - y * j - z * k,
    )


def inverse(q):
    x, y, z, w = q
    return -x, -y, -z, w


def normalized(q):
    length = hypot(*q)
    return tuple(x / length for x in q)


def slerp(a, b, u):
    """Choose the sign separately for this pair of local keys."""
    dot = sum(x * y for x, y in zip(a, b, strict=True))
    if abs(dot) < 1e-12:
        raise ValueError("Unspecified half-turn direction")
    if dot < 0:
        b = tuple(-x for x in b)
        dot = -dot
    angle = acos(min(1.0, dot))
    if angle < 1e-8:
        left, right = 1 - u, u
    else:
        left, right = sin((1 - u) * angle), sin(u * angle)
    return normalized(tuple(left * x + right * y for x, y in zip(a, b, strict=True)))


def errors(actual, reference):
    """Unsigned pose, forward-axis and roof-axis differences in degrees."""
    x, y, z, w = mul(inverse(reference), actual)
    return (
        degrees(2 * atan2(hypot(x, y, z), abs(w))),
        degrees(2 * atan2(hypot(y, z), hypot(x, w))),
        degrees(2 * atan2(hypot(x, z), hypot(y, w))),
    )


def poses(parent, target, intervals):
    """Keep the same parent. Author local orientations at the selected key instants."""
    if intervals < 1 or STEPS % intervals:
        raise ValueError("Key intervals must divide sample steps")
    samples = STEPS // intervals
    frames = [slerp(IDENTITY, parent, i / STEPS) for i in range(STEPS + 1)]
    wanted = [slerp(IDENTITY, target, i / STEPS) for i in range(STEPS + 1)]
    keys = [mul(inverse(frames[j]), wanted[j]) for j in range(0, STEPS + 1, samples)]
    for i, (frame, reference) in enumerate(zip(frames, wanted, strict=True)):
        k = min(intervals - 1, i // samples)
        u = (i - k * samples) / samples
        actual = mul(frame, slerp(keys[k], keys[k + 1], u))
        yield actual, reference


def trace(yaw, mount, bank, intervals):
    parent = axis(1, mount)
    target = mul(axis(1, yaw), axis(0, bank))
    return [errors(a, b) for a, b in poses(parent, target, intervals)]


def sweep():
    """For every path preserve the three sampled maxima and the endpoint check."""
    rows = {}
    for y, m, b, n in product(TURNS, MOUNTS, BANKS, INTERVALS):
        data = trace(y, m, b, n)
        peaks = tuple(max(v) for v in zip(*data, strict=True))
        ends = max(*data[0], *data[-1])
        rows[y, m, b, n] = (peaks, ends)
    return rows


def summary(rows, intervals, condition=lambda y, m, b: True):
    records = [v for (y, m, b, n), v in rows.items() if n == intervals and condition(y, m, b)]
    peaks = [s[0] for s in records]
    return dict(
        cases=len(records),
        wrong=sum(s[1] > EPS for s in records),
        over=tuple(sum(a > 90 + EPS for a in vals) for vals in zip(*peaks, strict=True)),
        maximum=tuple(max(vals) for vals in zip(*peaks, strict=True)),
        nonzero=sum(p[0] > EPS for p in peaks),
    )


def dot(a, b):
    return sum(x * y for x, y in zip(a, b, strict=True))


def aligned(a, b):
    v = dot(a, b)
    if abs(v) < 1e-12:
        raise ValueError("A half turn needs a specified path")
    return b if v > 0 else tuple(-x for x in b)


def midpoint_angle(p0, p1, c0, c1):
    """Closed form developed after the sweep. Endpoints must have unit length."""
    p1 = aligned(p0, p1)
    c1 = aligned(c0, c1)
    p, c = dot(p0, p1), dot(c0, c1)
    s = dot(mul(p0, c0), mul(p1, c1))
    if abs(s) < 1e-12:
        raise ValueError("The endpoint product is a half turn")
    if s < 0:
        return 180.0
    cosine = (1 + p + c + s) / sqrt(2 * (1 + p) * (1 + c) * (1 + s))
    return degrees(2 * acos(min(1.0, cosine)))


def measure_rig(p0, p1, c0, c1):
    """Compare two animation paths and find the compensating local key at half time."""
    parent = slerp(p0, p1, 0.5)
    actual = mul(parent, slerp(c0, c1, 0.5))
    goal = slerp(mul(p0, c0), mul(p1, c1), 0.5)
    return errors(actual, goal), normalized(mul(inverse(parent), goal))


def read_pair(raw, name):
    if not isinstance(raw, list) or len(raw) != 2:
        raise ValueError(f"{name} needs two rotation keys")
    values = []
    for row in raw:
        if (
            not isinstance(row, list)
            or len(row) != 4
            or any(type(v) not in (float, int) or not isfinite(v) for v in row)
        ):
            raise ValueError(f"Expected four finite numbers for each {name} key")
        if abs(hypot(*row) - 1) > 0.0001:
            raise ValueError(f"Use unit quaternions for {name}")
        values.append(normalized(row))
    return values


def read_rig(text):
    raw = json.loads(text)
    if not isinstance(raw, dict) or raw.keys() != {"parent", "local"}:
        raise ValueError("Expected parent and local arrays")
    return (*read_pair(raw["parent"], "parent"), *read_pair(raw["local"], "local"))


def inspect_rig(text):
    rig = read_rig(text)
    (angle, nose, roof), key = measure_rig(*rig)
    return "\n".join(
        (
            f"Difference at the midpoint in degrees    pose {angle:.4f}    nose {nose:.4f}    roof {roof:.4f}",
            "Midpoint local key for the shortest world path, XYZW",
            json.dumps([round(v, 10) for v in key]),
            "This checks halfway only. Preserve an intended spin with explicit intermediate poses.",
        )
    )


def sweep_table(rows):
    lines = [
        "| Local keys | Endpoint failures | Pose over 90° | Nose over 90° | Roof over 90° | Worst sampled pose |",
        "| ---: | ---: | ---: | ---: | ---: | ---: |",
    ]
    for n in INTERVALS:
        result = summary(rows, n)
        cells = [n + 1, result["wrong"], *result["over"], f"{result['maximum'][0]:.2f}°"]
        lines.append("| " + " | ".join(map(str, cells)) + " |")
    return "\n".join(lines)
