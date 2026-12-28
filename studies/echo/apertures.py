"""Independent ordered-aperture model and sample approximations. All coordinates in millimetres."""

from functools import lru_cache
from itertools import product
from math import hypot

SLOTS = {
    "L": ((1000, 2500),),
    "R": ((7500, 9000),),
    "D": ((1000, 2500), (7500, 9000)),
    "W": ((2000, 8000),),
}
MARGINS = (0, 1, 3, 6, 10, 14)
STOPS = range(500, 10000, 1000)
EPS = 1e-6


def length(path):
    return sum(hypot(x - u, z - v) for (x, z), (u, v) in zip(path, path[1:]))


def valid(plan, path):
    """Intersect each face exactly and insist both crossings share an opening."""
    if any(a[0] >= b[0] for a, b in zip(path, path[1:])):
        return False
    if path[0][0] != 2000 or path[-1][0] != (2000 + len(plan) * 4000):
        return False
    pos = 1
    for wall, key in enumerate(plan, 1):
        possible = set(SLOTS[key])
        for x in [wall * 4000 - 180, wall * 4000 + 180]:
            while path[pos][0] < x:
                pos += 1
            (u, v), (s, t) = path[pos - 1], path[pos]
            den = s - u
            num = (x - u) * t + (s - x) * v
            possible = {
                (low, high) for low, high in possible if low * den <= num <= high * den
            }
        if not possible:
            return False
    return True


@lru_cache(maxsize=None)
def sequences(plan):
    return tuple(
        tuple(
            (4000 * i + face, low, high)
            for i, (low, high) in enumerate(slots, 1)
            for face in (-180, 180)
        )
        for slots in product(*(SLOTS[c] for c in plan))
    )


def taut(start, end, seq):
    """Shrink the visible slope interval. When it empties, commit one edge and restart there."""
    gates = (*seq, (end[0], end[1], end[1]))
    p = [start]
    begin = 0
    while True:
        x, z = p[-1]
        lo = hi = begin
        xlo = xhi = 1
        dlo, dhi = -1000000, 1000000
        for i in range(begin, len(gates)):
            u, a, b = gates[i]
            step, low, high = u - x, a - z, b - z
            if high * xlo < dlo * step:
                p.append(gates[lo][:2])
                begin = lo + 1
                break
            if low * xhi > dhi * step:
                p.append((gates[hi][0], gates[hi][2]))
                begin = hi + 1
                break
            if low * xlo > dlo * step:
                dlo, xlo, lo = low, step, i
            if high * xhi < dhi * step:
                dhi, xhi, hi = high, step, i
        else:
            p.append(end)
            return tuple(p)


def reference(plan, start, end):
    all_paths = [taut(start, end, s) for s in sequences(plan)]
    shortest = min(map(length, all_paths))
    best = tuple(p for p in all_paths if length(p) <= shortest + EPS)
    for p in best:
        assert valid(plan, p), (plan, p)
    return shortest, best


@lru_cache(maxsize=None)
def marks(i, c, count):
    choices = []
    for lo, hi in SLOTS[c]:
        if count == 1:
            values = [(lo + hi) // 2]
        else:
            assert (hi - lo) % (count - 1) == 0
            values = [lo + j * (hi - lo) // (count - 1) for j in range(count)]
        choices.append(
            tuple(tuple((4000 * i + face, z) for z in values) for face in (-180, 180))
        )
    return choices


def connect(paths, destinations):
    output = []
    for x, z in destinations:
        cost, path = min(
            (cost + hypot(x - shp[-1][0], z - shp[-1][1]), shp) for cost, shp in paths
        )
        output.append((cost, (*path, (x, z))))
    return output


def sample(plan, start, end, count):
    if valid(plan, [start, end]):
        return (start, end)
    paths = [(0, (start,))]
    for i, c in enumerate(plan, 1):
        new = []
        for first, last in marks(i, c, count):
            new.extend(connect(connect(paths, first), last))
        paths = new
    return connect(paths, (end,))[0][1]
