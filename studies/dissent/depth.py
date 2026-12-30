"""Exploratory continuous depth and entry sweep. See stress.md."""

import argparse
from fractions import Fraction as F
from functools import cache
from itertools import combinations, product
from math import ceil, floor
import sys

if __name__ == "__main__":
    # Set this before local imports to keep the command read-only.
    sys.dont_write_bytecode = True

from runs import require
from view import A, B, HOLD, FPS, repeat

WIDTH = 120
FOCAL = 400
SPEEDS = (F(2), F(11, 5))
PITCHES = range(WIDTH, 2 * WIDTH + 1)
X, Y = repeat(A, HOLD), repeat(B, HOLD)
N = len(X)


@cache
def starts(width):
    """All pairs still identical after the first window."""
    if width == 0:
        return tuple(product(range(N), repeat=2))
    return tuple(
        (i, j) for i, j in starts(width - 1) if X[(i + width - 1) % N] == Y[(j + width - 1) % N]
    )


@cache
def collision(w, s, length):
    """Return a witness for the two exposures, if any."""
    if length >= N:
        return None
    for i, j in starts(w):
        a, b = (i + s) % N, (j + s) % N
        if (X * 2)[a : a + length] == (Y * 2)[b : b + length]:
            return i, j
    return None


def place(pitch, low, high, w, s, end):
    """A slope and entry phase realizing all four exact pixel/frame cuts.

    Each edge x with cut t requires x*q - t <= phase < x*q - t + 1.
    All four intervals overlap iff every two lower ends differ by < 1.
    """
    edges = ((0, 0), (WIDTH, w), (pitch, s), (pitch + WIDTH, end))
    for (x0, t0), (x1, t1) in combinations(edges, 2):
        dx, dt = x1 - x0, t1 - t0
        if dx == 0:
            if dt != 0:
                return None
            continue
        low = max(low, F(dt - 1, dx))
        high = min(high, F(dt + 1, dx))
    if low >= high:
        return None
    q = (low + high) / 2
    return q, max(q * x - t for x, t in edges)


def reject(pitch, speed):
    """Search all reachable frame cuts that could conceal the difference."""
    low, high = (F(FPS * z, FOCAL) / speed for z in (4, 16))
    for w in range(floor(WIDTH * low), ceil(WIDTH * high) + 1):
        if not starts(w):
            break
        first = max(w, pitch * (w - 1) // WIDTH)
        last = ceil(F(pitch * (w + 1), WIDTH))
        for s in range(first, last + 1):
            for length in (w - 1, w, w + 1):
                pair = collision(w, s % N, length)
                if pair is None:
                    continue
                found = place(pitch, low, high, w, s, s + length)
                if found is not None:
                    q, phase = found
                    depth = q * FOCAL * speed / FPS
                    return depth, phase, *pair, w, s, s + length
    return None


def verify(pitch, speed, result):
    """Reproject a rejected case directly, without any of the rounding tests."""
    z, phase, i, j, w, s, end = result
    require(4 <= z <= 16 and 0 <= phase < 1, "Witness outside the shot")
    visible = []
    for t in range(end + 1):
        x = FOCAL * speed * (t + phase) / (FPS * z)
        if 0 <= x < WIDTH or pitch <= x < pitch + WIDTH:
            visible.append(t)
            require(X[(i + t) % N] == Y[(j + t) % N], "Witness gives different pictures")
    require(visible == [*range(w), *range(s, end)], "Projection disagrees with cuts")


def sweep():
    require(N == len(Y) and not starts(N), "Need distinct cycles of the same length")
    for speed, pitch in product(SPEEDS, PITCHES):
        result = reject(pitch, speed)
        if result is not None:
            verify(pitch, speed, result)
        yield speed, pitch, result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--witnesses", action="store_true", help="List one failure per rejected spacing"
    )
    args = parser.parse_args()
    if args.witnesses:
        print("metres/s\tpitch\tdepth\tphase\tA\tB\tend1\tstart2\tend2")
    surviving = {v: [] for v in SPEEDS}
    for speed, pitch, result in sweep():
        if result is None:
            surviving[speed].append(pitch)
        elif args.witnesses:
            print(speed, pitch, *result, sep="\t")
    if not args.witnesses:
        for speed in SPEEDS:
            print(
                f"At {float(speed):g} m/s, spacings without a collision in pixels", surviving[speed]
            )


if __name__ == "__main__":
    main()
