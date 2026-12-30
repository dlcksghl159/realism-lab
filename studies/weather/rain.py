"""Moving shelter experiment. Rational distances and times, one final RMS root."""

from fractions import Fraction as F
from itertools import product
from math import prod, sqrt
from typing import NamedTuple


Vec = tuple[F, F]  # x, z
ZERO = (F(0), F(0))
H = F(12, 5)
ROOF = (F(3, 5), F(3, 5))   # Half widths
DECK = (F(3), F(12, 5))
FALL = (3, 6)
SHUTTER = F(1, 30)
EYE = (F(0), F(9, 5), F(-6))
RULES = ("vertical", "world", "camera", "deck", "split", "delay", "buffer", "history")


class Shot(NamedTuple):
    name: str
    u: Vec
    deck: Vec
    camera: Vec
    before: Vec = ZERO
    ramp: F = F(0)
    time: F = F(0)


RIGHT = (F(1), F(0))
RIDE = (F(2), F(0))
BASE = (
    Shot("calm", ZERO, ZERO, ZERO),
    Shot("gust", RIGHT, ZERO, ZERO),
    Shot("ride", RIGHT, RIDE, RIDE),
    Shot("pier", RIGHT, RIDE, ZERO),
    Shot("dolly", RIGHT, RIDE, (F(1), F(2))),
)
FINAL = (F(0), F(3, 2))
BRAKE = Shot("brake", ZERO, ZERO, ZERO, (F(12, 5), F(0)), F(4, 5), F(1, 10))
BEND = Shot("bend", (F(1, 2), F(3, 4)), FINAL, FINAL, RIDE, F(3, 5), F(1, 20))
RESERVED = (BRAKE, BEND)


def require(ok, message):
    if not ok:
        raise ValueError(message)


def plus(a, b):
    return (a[0] + b[0], a[1] + b[1])


def minus(a, b):
    return (a[0] - b[0], a[1] - b[1])


def scale(a, k):
    return (a[0] * k, a[1] * k)


def position(s, t):
    """Actual platform center, with zero at the end of a change in speed."""
    if not s.ramp or t >= 0:
        return scale(s.deck, t)
    q = max(t, -s.ramp)
    accel = scale(minus(s.deck, s.before), 1 / s.ramp)
    during = plus(scale(s.deck, q), scale(accel, q * q / 2))
    return plus(during, scale(s.before, t - q))


def velocity(s, t):
    if not s.ramp or t >= 0:
        return s.deck
    if t <= -s.ramp:
        return s.before
    return plus(s.before, scale(minus(s.deck, s.before), (t + s.ramp) / s.ramp))


def travel(s, delay):
    """Independent displacement integral. Velocity is linear between knots."""
    a, b = s.time - delay, s.time
    cuts = sorted({a, b, *(x for x in (-s.ramp, F(0)) if a < x < b)})
    result = ZERO
    for l, r in zip(cuts, cuts[1:]):
        mean = scale(plus(velocity(s, l), velocity(s, r)), F(1, 2))
        result = plus(result, scale(mean, r - l))
    return result


def old_position(s, delay):
    """Eight stored poses, the latest at the query time."""
    ring = [position(s, s.time - F(i, 8)) for i in range(8)]
    k = delay * 8
    require(0 <= k <= 7, "pose history too short")
    i = min(int(k), 6)
    return plus(ring[i], scale(minus(ring[i + 1], ring[i]), k - i))


def relative(s, rule):
    return {
        "vertical": ZERO,
        "world": s.u,
        "camera": minus(s.u, s.camera),
        "deck": minus(s.u, s.deck),
    }[rule]


def predicted(s, rule, fall):
    """Center of blocked area in current deck coordinates."""
    delay = H / fall
    if rule in ("vertical", "world", "camera", "deck", "split"):
        return scale(relative(s, "deck" if rule == "split" else rule), delay)
    require(rule in ("delay", "buffer", "history"), "unknown shelter rule")
    if rule == "delay":
        delay = F(3, 5)
    past = old_position(s, delay) if rule == "buffer" else position(s, s.time - delay)
    return minus(plus(past, scale(s.u, delay)), position(s, s.time))


def actual(s, fall):
    """Translate the roof footprint forward over the drop's flight."""
    delay = H / fall
    return minus(scale(s.u, delay), travel(s, delay))


def intercepted(s, fall, point):
    """Trace a proposed deck impact back up to the earlier roof."""
    dt = H / fall
    now, then = position(s, s.time), position(s, s.time - dt)
    return all(abs(x + now[i] - s.u[i] * dt - then[i]) <= ROOF[i]
               for i, x in enumerate(point))


def overlap(dims, a, b):
    return prod(max(F(0), 2 * ROOF[i] - abs(a[i] - b[i])) for i in range(dims - 1))


def mass(size, dims):
    return prod(2 * h for h in size[:dims - 1])


def classify(s, dims, rule, fall):
    """Integrate over cells on which both classifications are constant."""
    p, a = predicted(s, rule, fall), actual(s, fall)
    partitions = []
    for i in range(dims - 1):
        d, r = DECK[i], ROOF[i]
        edges = sorted({-d, d, a[i] - r, a[i] + r, p[i] - r, p[i] + r})
        require(edges[0] == -d and edges[-1] == d, "mask left the test deck")
        partitions.append([((l + h) / 2, h - l) for l, h in zip(edges, edges[1:])])
    table = {(False, False): F(0), (False, True): F(0),
             (True, False): F(0), (True, True): F(0)}
    for cell in product(*partitions):
        point, lengths = zip(*cell)
        truth = intercepted(s, fall, point)
        blocked = all(abs(x - p[i]) <= ROOF[i] for i, x in enumerate(point))
        table[truth, blocked] += prod(lengths)
    both = overlap(dims, a, p)
    cover = mass(ROOF, dims)
    require(table[True, True] == both and table[True, False] == table[False, True] == cover - both
            and sum(table.values()) == mass(DECK, dims), "partition and overlap differ")
    return table


def image(dims, point, camera):
    depth = point[2] - camera[2]
    require(depth > 0, "drop behind camera")
    k = F(80) if dims == 2 else 480 / depth
    x, y = 480 + k * (point[0] - camera[0]), 270 - k * (point[1] - camera[1])
    require(0 < x < 960 and 0 < y < 540, "reference stroke outside picture")
    return x, y


def strokes(s, dims, rule):
    """Yield actual start, predicted start and common shutter-close position."""
    q = relative(s, rule if rule in ("vertical", "world", "deck") else "camera")
    dt = SHUTTER
    camera0 = EYE[0] - s.camera[0] * dt, EYE[1], EYE[2] - s.camera[1] * dt
    xs = (-F(9, 5), F(0), F(9, 5))
    zs = (F(0),) if dims == 2 else (-F(6, 5), F(0), F(6, 5))
    for x, z, w in product(xs, zs, FALL):
        y0 = F(3) + w * dt
        opening = x - s.u[0] * dt, y0, z - s.u[1] * dt
        guess = x - q[0] * dt, y0, z - q[1] * dt
        yield (image(dims, opening, camera0), image(dims, guess, EYE),
               image(dims, (x, F(3), z), EYE))


class Score(NamedTuple):
    streak_mse: F
    false_splash: F   # Conditioned on true cover
    erased: F         # Conditioned on true exposure
    wrong: F          # All proposed impacts
    net: F            # Change in count per proposed impact


def score(s, dims, rule):
    errors = [(a[0] - b[0])**2 + (a[1] - b[1])**2 for a, b, _ in strokes(s, dims, rule)]
    tables = [classify(s, dims, rule, w) for w in FALL]
    leak = sum(t[True, False] for t in tables) / len(FALL)
    erase = sum(t[False, True] for t in tables) / len(FALL)
    deck, cover = mass(DECK, dims), mass(ROOF, dims)
    return Score(sum(errors) / len(errors), leak / cover, erase / (deck - cover),
                 (leak + erase) / deck, (leak - erase) / deck)


def binary_floor(s, dims):
    """Minimum error over all single binary maps shared by both drop classes."""
    common = overlap(dims, actual(s, FALL[0]), actual(s, FALL[1]))
    return (mass(ROOF, dims) - common) / mass(DECK, dims)


def summary(shots):
    rows = ["case\tview\trule\trms_px\tfalse_on_cover_pct\terased_on_open_pct\twrong_pct\tnet_pct"]
    for s, dims, rule in product(shots, (2, 3), RULES):
        v = score(s, dims, rule)
        out = [s.name, f"{dims}D", rule, f"{sqrt(v.streak_mse):.6f}"]
        out.extend(f"{float(r * 100):.6f}" for r in v[1:])
        rows.append("\t".join(out))
    return "\n".join(rows) + "\n"


if __name__ == "__main__":
    print(summary(BASE + RESERVED), end="")
