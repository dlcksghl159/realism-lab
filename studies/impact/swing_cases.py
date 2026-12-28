"""Independent scalar distance test and moving 3D fixtures. SI units."""

from pathlib import Path
import gzip
import json
from math import cos, sin, sqrt, hypot
from random import Random

HERE = Path(__file__).resolve().parent
SPANS = ("interior", "offset", "initial", "random")
COUNT = 4096
SEED = 192929


def add(x, y, t=1.0):
    return (x[0] + t * y[0], x[1] + t * y[1], x[2] + t * y[2])


def minus(x, y):
    return add(x, y, -1.0)


def dot(x, y):
    return x[0] * y[0] + x[1] * y[1] + x[2] * y[2]


def normalize(v):
    return tuple(x / hypot(*v) for x in v)


def cross(a, b):
    return (a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0])


def rotate(x, k, angle):
    # Unit quaternion applied to a point.
    s = sin(angle / 2)
    q = tuple(s * z for z in k)
    v = cross(q, x)
    return add(add(x, v, 2 * cos(angle / 2)), cross(q, v), 2.0)


def fixtures(seed=SEED):
    rng = Random(seed)

    def scalar(a, b):
        return rng.uniform(a, b)

    def rnd(size):
        return tuple(scalar(-size, size) for _ in range(3))

    def unit():
        return normalize(rnd(1))

    def digits(v):
        return [round(x, 8) for x in v]

    for i in range(COUNT):
        family = SPANS[i % 4]
        axis = unit()
        angle = scalar(-5.4, 5.4)
        start = add((0.21, 0, 0), rnd(0.1))
        end = add((scalar(0.71, 1.48), 0, 0), rnd(0.23))
        hub = rnd(3)
        move = rnd(1.26)
        travel = rnd(1.26)
        size, other = scalar(0.009, 0.08), scalar(0.027, 0.176)
        offset = tuple(x * scalar(0.07, 0.60) for x in unit())
        t = 0 if family == "initial" else scalar(0.06, 0.94)
        where = add(start, minus(end, start), scalar(0.10, 0.96))
        middle = add(add(hub, minus(move, travel), t), rotate(where, axis, angle * t))
        if family == "offset":
            middle = add(middle, unit(), scalar(1.02, 4) * (size + other))
        elif family == "random":
            middle = add(hub, rnd(1.4))
        yield dict(
            hub=digits(hub),
            move=digits(move),
            turn=round(angle, 8),
            axis=digits(axis),
            blade=dict(a=digits(start), b=digits(end), radius=round(size, 8)),
            target=dict(
                a=digits(minus(middle, offset)),
                b=digits(add(middle, offset)),
                move=digits(travel),
                radius=round(other, 8),
            ),
        )


def save(p, obj):
    payload = json.dumps(obj, separators=(",", ":"), allow_nan=False).encode()
    p.write_bytes(gzip.compress(payload, compresslevel=9, mtime=0))


def load(p):
    return json.loads(gzip.decompress(p.read_bytes()))


def clamp(x):
    return min(1.0, max(0.0, x))


def distance(a, b, c, d):
    # Minimize the squared residual over the two segment parameters.
    u, v, r = minus(b, a), minus(d, c), minus(a, c)
    aa, bb, cc = dot(u, u), dot(u, v), dot(v, v)
    ee, ff = dot(u, r), dot(v, r)
    det = aa * cc - bb * bb
    if aa == 0:
        s = 0
    elif cc == 0:
        s = clamp(-ee / aa)
    else:
        s = clamp((bb * ff - cc * ee) / det) if det > 0 else 0.0
        t = (bb * s + ff) / cc
        if t < 0:
            s = clamp(-ee / aa)
        if t > 1:
            s = clamp((bb - ee) / aa)
    t = clamp((bb * s + ff) / cc) if cc else 0.0
    diff = add(add(r, u, s), v, -t)
    return sqrt(dot(diff, diff))


def function(row):
    blade, target = row["blade"], row["target"]
    k = normalize(row["axis"])
    turn = row["turn"]
    v = minus(row["move"], target["move"])
    limit = hypot(*v) + abs(turn) * max(hypot(*blade[k]) for k in ("a", "b"))
    total = blade["radius"] + target["radius"]

    def gap(t):
        h = add(row["hub"], v, t)
        a = add(h, rotate(blade["a"], k, turn * t))
        b = add(h, rotate(blade["b"], k, turn * t))
        return distance(a, b, target["a"], target["b"]) - total

    return gap, limit


def reference(row):
    gap, speed = function(row)
    calls = 0

    def sample(t):
        nonlocal calls
        calls += 1
        return gap(t)

    def search(a, b, g0, g1):
        if g0 <= 0:
            return ["hit", a, a]
        if g1 <= 0 and b - a <= 1e-7:
            return ["hit", a, b]
        if calls >= 131072 or b - a < 1e-13:
            return ["uncertain", a, b]
        m = (a + b) / 2
        g = sample(m)
        if g > speed * (b - a) / 2 + 1e-11:
            return None
        return search(a, m, g0, g) or search(m, b, g, g1)

    result = search(0, 1, sample(0), sample(1))
    return [*(result or ["clear", None, None]), calls]


def rebuild():
    documents = {}
    for prefix, seed in [("moving", SEED), ("fresh", 192931)]:
        entries = list(fixtures(seed))
        documents[HERE / (prefix + "-cases.json.gz")] = entries
        documents[HERE / (prefix + "-truth.json.gz")] = [reference(row) for row in entries]
    return documents


if __name__ == "__main__":
    import sys

    for p, rows in rebuild().items():
        if "--write" in sys.argv:
            save(p, rows)
        elif load(p) != rows:
            raise SystemExit("Mismatch for " + p.name)
        print(p.name, len(rows))
