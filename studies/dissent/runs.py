"""Compare infinitely repeating binary motions using exact run lengths.

A cycle starts in state 1 and alternates with 0. Integers share a time unit.
The second calculation enumerates phase cells as a check on the first.
"""

from collections import defaultdict
from math import gcd, lcm

Cycle = tuple[int, ...]


def require(ok, message):
    if not ok:
        raise ValueError(message)


def valid(a: Cycle, b: Cycle, window: int):
    for group in (a, b):
        require(group and len(group) % 2 == 0, "Need pairs of on and off times")
        require(all(type(d) is int and d > 0 for d in group), "Invalid run")
    require(type(window) is int and window > 0, "Invalid view duration")


def spans(a: Cycle, b: Cycle) -> list[tuple[int, int]] | None:
    """Open intervals of view lengths admitting a shared run with both edges.

    None means the full cycles match up to a phase shift. The same overlap
    can contain several shared runs, so a count is not a measure of time.
    """
    valid(a, b, 1)
    bounds = []
    period = lcm(len(a), len(b))
    for i, d in enumerate(a):
        for j in range(i % 2, len(b), 2):
            # Same state. To align both edges the whole run must match.
            if d != b[j]:
                continue
            extent = d
            for direction in (-1, 1):
                for offset in range(1, period + 1):
                    x = a[(i + offset * direction) % len(a)]
                    y = b[(j + offset * direction) % len(b)]
                    extent += min(x, y)
                    if x != y:
                        break
                else:
                    # The pair of run indices has returned without a mismatch.
                    return None
            bounds.append((d, extent))
    return bounds


def by_cells(a: Cycle, b: Cycle, window: int) -> tuple[bool, int]:
    """Independently count the run alignments in small cycles.

    Use the common grid of all durations. Identical clips with an internal
    change have congruent start offsets within a cell. An interior start
    covers one more cell than a start on the boundary.
    """
    valid(a, b, window)
    stride = gcd(*a, *b, window)
    size = window // stride + 1

    def expand(parts):
        run = [i for i, width in enumerate(parts) for _ in range(width // stride)]
        return "".join("10"[i % 2] for i in run), run

    def clips(s, run):
        tape = s * (2 + size // len(s))
        out = defaultdict(set)
        for start in range(len(s)):
            clip = tape[start : start + size]
            edges = [t for t in range(1, size) if clip[t] != clip[t - 1]]
            # A complete interior run starts at every change except the last.
            for t in edges[:-1]:
                out[clip, t].add(run[(start + t) % len(s)])
        return out

    (x, ix), (y, iy) = expand(a), expand(b)
    common = lcm(len(x), len(y))
    if x * (common // len(x)) in y * (2 * common // len(y)):
        return True, 0
    left, right = clips(x, ix), clips(y, iy)
    # Several matching clips may be witnesses for the same two source runs.
    pairs = {(i, j) for key in left.keys() & right.keys() for i in left[key] for j in right[key]}
    return False, len(pairs)


def compare(a: Cycle, b: Cycle, windows: tuple[int, ...]) -> tuple[int, ...]:
    """Full equivalence flag, then numbers of qualifying run alignments."""
    bounds = spans(a, b)
    counts = []
    for width in windows:
        hits = sum(d < width < end for d, end in (bounds or ()))
        require(
            by_cells(a, b, width) == (bounds is None, hits),
            "Continuous run test differs from phase enumeration",
        )
        counts.append(hits)
    return int(bounds is None), *counts
