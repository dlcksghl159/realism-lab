"""Independent, standard-library replay of arm reach and blade displacement."""

from itertools import combinations
import json
from math import sin, cos, hypot, dist
from pathlib import Path

HERE = Path(__file__).parent
SIDES = (-1, 1)


def sub(a, b):
    return tuple(x - y for x, y in zip(a, b, strict=True))


def add(a, b, scale=1):
    return tuple(x + scale * y for x, y in zip(a, b, strict=True))


def turn(p, x, y, z):
    # Independently compose the shoulder offset about Z, then X, then Y.
    a, b, c = p[4], p[3], p[2]
    u, v, w = x * cos(a) - y * sin(a), x * sin(a) + y * cos(a), z
    middle = v * cos(b) - w * sin(b)
    far = v * sin(b) + w * cos(b)
    return (
        p[7] + u * cos(c) + far * sin(c),
        p[0] + 0.178 + middle,
        p[6] - u * sin(c) + far * cos(c),
    )


def arms(p):
    # Wrist centre from the keyed grip and weapon angles.
    az, e, roll = p[11:14]
    along = (sin(az) * cos(e), sin(e), cos(az) * cos(e))
    slope = (-sin(az) * sin(e), cos(e), -cos(az) * sin(e))
    cross = (cos(az), 0, -sin(az))
    top = add(tuple(k * sin(roll) for k in slope), cross, -cos(roll))
    right = add(add(p[8:11], top, 0.081), along, -0.008)
    return sub(right, turn(p, -0.222, 0.283, 0)), sub(p[14:17], turn(p, 0.222, 0.283, 0))


def miss(x, a, b):
    return max(x - a - b + 0.0001, abs(a - b) + 0.0001 - x, 0.0)


def legs(p):
    for sign, x, z in ((-1, -0.227, 0.237), (1, 0.251, -0.262)):
        d = hypot(
            p[7] + sign * 0.099 * cos(p[1]) - x,
            p[0] - 0.02 - 0.104,
            p[6] - sign * 0.099 * sin(p[1]) - z,
        )
        yield miss(d, 0.423, 0.415)


def mm(v):
    return round(v * 1000, 3)


def measure(p, offsets=None):
    wanted = arms(p)
    right, left = wanted if offsets is None else offsets
    radius = hypot(*right)
    hand = [miss(hypot(*u), 0.307, 0.263) for u in (right, left)]
    length = min(0.5699, max(0.0441, radius))
    # Same blade rotation in both paths, so tip displacement equals wrist displacement.
    tip = dist(tuple(v * length / radius for v in right), wanted[0])
    return [*hand, *legs(p)], tip


def check(raw, records, keys=None, local=False):
    if keys:
        for k, p in raw.items():
            e, _ = measure(p)
            assert [mm(x) for x in e] == [round(x, 3) for x in keys[k]]
    for (a, b), row in zip(combinations(raw, 2), records, strict=True):
        start, end = raw[a], raw[b]
        worst = phase = over = inside = hurt = 0
        missed = [0] * 4
        peaks = [0] * 4
        for tick in range(65):
            u = tick / 64
            p = add(start, sub(end, start), u)
            q = None
            if local:
                q = [
                    add(left, sub(right, left), u)
                    for left, right in zip(arms(start), arms(end), strict=True)
                ]
            errors, d = measure(p, q)
            if d > worst + 1e-9:
                worst, phase = d, tick
            if 0 < tick < 64:
                for i, x in enumerate(errors):
                    missed[i] += x > 1e-8
                    peaks[i] = max(peaks[i], x)
                over += d > 0.03
                inside += max(errors[:2]) > 1e-8
                hurt += max(errors) > 1e-8
        expected = [a, b, *missed, *map(mm, peaks), inside, hurt, mm(worst), phase, over]
        assert expected == [round(x, 3) if isinstance(x, float) else x for x in row], (expected, row)


def read(name):
    return json.loads((HERE / name).read_bytes())


if __name__ == "__main__":
    results = read("reach.json")
    before = read("rough.json")
    after = read("adjusted.json")
    check(before, results["direct"], results["first"])
    check(after, results["revised"], results["edited"])
    check(after, results["relative"], local=True)
    print("Arm and leg residuals, blade drift and peak phases agree on three sets of 190 pairs.")
