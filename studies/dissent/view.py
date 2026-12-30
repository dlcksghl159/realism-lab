"""Inspect two short binary display loops under a common visibility mask.

A range is START:END in displayed frames, including START and excluding END.
The hidden time advances both loops. A match requires the entire visible
sequence to agree with a single starting phase of the other loop.
"""

import argparse
from dataclasses import dataclass
from fractions import Fraction
from itertools import groupby, pairwise
from math import ceil, gcd, lcm
import re
import sys

if __name__ == "__main__":
    # Set this before local imports to keep the command read-only.
    sys.dont_write_bytecode = True

from runs import require

Windows = tuple[tuple[int, int], ...]
Trace = tuple[str, ...]
A = "1100001100000000"
B = "1100000110000000"
HOLD = 6
FPS = 60
VIEWS = {
    "one": ((0, 120),),
    "pitch160": ((0, 120), (160, 280)),
    "pitch240": ((0, 120), (240, 360)),
    "wide": ((0, 240),),
}


@dataclass(frozen=True)
class Matches:
    left: int
    right: int
    busy_left: int
    busy_right: int
    locked: int
    witness: tuple[int, int] | None


def busy(parts: Trace) -> bool:
    # Do not count changes across a gap.
    return any("01" in s and "10" in s for s in parts)


def signatures(loop: str, windows: Windows) -> list[Trace]:
    result = []
    for phase in range(len(loop)):
        result.append(
            tuple(
                "".join(loop[(phase + t) % len(loop)] for t in range(start, stop))
                for start, stop in windows
            )
        )
    return result


def measure(a: str, b: str, windows: Windows) -> Matches:
    require(all(s and set(s) <= {"0", "1"} for s in (a, b)), "Use two nonempty binary loops")
    require(windows, "Need a visible interval")
    previous = -1
    for start, stop in windows:
        require(previous < start < stop, "Use disjoint ordered ranges. Merge touching ranges.")
        previous = stop
    x, y = signatures(a, windows), signatures(b, windows)
    both = set(x) & set(y)
    active = {parts for parts in both if busy(parts)}
    period = lcm(len(a), len(b))
    locked = sum(x[t % len(a)] == y[t % len(b)] for t in range(period))
    witness = None
    if both:
        # Prefer a shared clock and internal changes when showing a concrete pair.
        choices = active or both
        witness = next(
            (
                (t % len(a), t % len(b))
                for t in range(period)
                if x[t % len(a)] == y[t % len(b)] and x[t % len(a)] in choices
            ),
            None,
        )
        if witness is None:
            i = next(i for i, u in enumerate(x) if u in choices)
            witness = i, y.index(x[i])
    return Matches(
        sum(u in both for u in x),
        sum(v in both for v in y),
        sum(u in active for u in x),
        sum(v in active for v in y),
        locked,
        witness,
    )


def whole_match(a: str, b: str):
    """Check whether any shift makes the complete periodic sequences identical."""
    n = gcd(len(a), len(b))
    return a == a[:n] * (len(a) // n) and b == b[:n] * (len(b) // n) and a[:n] in b[:n] * 2


def hidden_difference(a: str, b: str, windows: Windows, witness):
    """First disagreement inside a gap for this particular pair of starts."""
    i, j = witness

    def differs(t):
        return a[(i + t) % len(a)] != b[(j + t) % len(b)]

    for (_, off), (on, _) in pairwise(windows):
        for t in range(off, min(on, off + lcm(len(a), len(b)))):
            if differs(t):
                end = t + 1
                while end < on and differs(end):
                    end += 1
                return t, end
    return None


def expose(pixels: Windows, depth: int | None) -> Windows:
    """Project the center. All ranges use left-inclusive tests at integer frames."""
    step = Fraction(100, FPS) if depth is None else Fraction(400, depth) * Fraction(2, FPS)
    return tuple((ceil(lo / step), ceil(hi / step)) for lo, hi in pixels)


def repeat(loop, hold):
    return "".join(c * hold for c in loop)


def experiment():
    a, b = repeat(A, HOLD), repeat(B, HOLD)
    yield (
        "view",
        "opening_px",
        "spacing_px",
        "frames",
        "visible",
        "ambiguous_a",
        "ambiguous_b",
        "two_changes_a",
        "two_changes_b",
        "same_clock",
    )
    for depth in (None, 4, 8, 16):
        for pixels in VIEWS.values():
            slots = expose(pixels, depth)
            fields = ",".join(f"{i}:{j}" for i, j in slots)
            n = sum(j - i for i, j in slots)
            m = measure(a, b, slots)
            yield (
                f"{depth}m" if depth else "2D",
                pixels[0][1] - pixels[0][0],
                pixels[1][0] - pixels[0][0] if len(pixels) == 2 else "single",
                fields,
                n,
                m.left,
                m.right,
                m.busy_left,
                m.busy_right,
                m.locked,
            )


def tsv():
    return "".join("\t".join(map(str, row)) + "\n" for row in experiment())


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("a", help="First repeating state sequence")
    parser.add_argument("b", help="Second repeating state sequence")
    parser.add_argument("ranges", nargs="+", help="Visible frames START:END")
    parser.add_argument("--hold", type=int, default=1, help="Frames per input bit")
    args = parser.parse_args()
    if args.hold < 1 or any(not re.fullmatch(r"[0-9]+:[0-9]+", s) for s in args.ranges):
        parser.error("Expected positive hold and ranges such as 0:72 96:168")
    windows = tuple(tuple(map(int, s.split(":"))) for s in args.ranges)
    a, b = repeat(args.a, args.hold), repeat(args.b, args.hold)
    try:
        m = measure(a, b, windows)
    except ValueError as e:
        parser.error(str(e))
    print(
        f"Ambiguous starts on A  {m.left}/{len(a)}  including {m.busy_left} with at least two changes"
    )
    print(
        f"Ambiguous starts on B  {m.right}/{len(b)}  including {m.busy_right} with at least two changes"
    )
    print(f"Shared clock matches  {m.locked}/{lcm(len(a), len(b))}")
    if m.witness:
        i, j = m.witness
        print(f"One match starts at frames {i} in A and {j} in B")
        for (lo, hi), bits in zip(windows, signatures(a, windows)[i], strict=True):
            runs = [f"{bit} for {len(list(group))}" for bit, group in groupby(bits)]
            print(f"Visible {lo}:{hi} in frames  " + ", ".join(runs))
        if whole_match(a, b):
            print("Even full cycles can match if their starting phases are unknown.")
        else:
            gap = hidden_difference(a, b, windows, m.witness)
            if gap:
                print(f"First hidden difference for these starts  {gap[0]}:{gap[1]}")


if __name__ == "__main__":
    main()
