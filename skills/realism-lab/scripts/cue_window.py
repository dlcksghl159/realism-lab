"""Find which visible frames distinguish two repeating game cues.

Short loops only. Each character is 0 or 1, or ? for an unknown. Each
visible range includes its first frame and excludes its end. Hidden time
still advances both loops. Only known opposing states witness a difference.
"""

import argparse
from collections import defaultdict
import json
from math import gcd, lcm
import re


def read(loop, hold):
    if not loop or set(loop) - set("01?") or type(hold) is not int or hold < 1:
        raise ValueError("Use a nonempty 01? sequence and a positive integer hold")
    return "".join(s * hold for s in loop)


def compare(a, b, windows, hold=1):
    """Enumerate all start pairs. The same captured frame is removed from both."""
    a, b = read(a, hold), read(b, hold)
    times = []
    for start, stop in windows:
        if (
            type(start) is not int
            or type(stop) is not int
            or start < 0
            or stop <= start
        ):
            raise ValueError("Use nonempty ranges of nonnegative frames")
        if times and start <= times[-1]:
            raise ValueError("List visible ranges in order without overlaps")
        times.extend(range(start, stop))
    if not times:
        raise ValueError("Include at least one visible frame")

    def marked(loop):
        for k in range(len(loop)):
            off, on = 0, 0
            for t in times:
                state = loop[(t + k) % len(loop)]
                off = (off << 1) | (state == "0")
                on = (on << 1) | (state == "1")
            yield off, on

    def decode(bits):
        return [t for j, t in enumerate(reversed(times)) if bits & (1 << j)][::-1]

    # Off and on are distinct masks so '?' never witnesses a difference.
    left, right = set(), set()
    period = gcd(len(a), len(b))
    other = list(marked(b))
    exact, synced = 0, 0
    smallest = len(times) + 1
    witness = None
    lost = defaultdict(list)
    for i, (lo, hi) in enumerate(marked(a)):
        for j, (zero, one) in enumerate(other):
            conflict = (hi & zero) | (lo & one)
            n = conflict.bit_count()
            if n == 0:
                left.add(i)
                right.add(j)
                exact += 1
                synced += (i - j) % period == 0
            elif n == 1:
                lost[times[-conflict.bit_length()]].append((i, j))
            if n < smallest:
                smallest = n
                witness = dict(start_a=i, start_b=j, frames=decode(conflict))
    losses = []
    for frame, pairs in sorted(lost.items()):
        losses.append(
            dict(
                frame=frame,
                added_pairs=len(pairs),
                added_a=len({i for i, j in pairs} - left),
                added_b=len({j for i, j in pairs} - right),
                added_synced=sum((i - j) % period == 0 for i, j in pairs),
                example=list(pairs[0]),
            )
        )
    return dict(
        ticks_a=len(a),
        ticks_b=len(b),
        visible=len(times),
        unresolved_a=len(left),
        unresolved_b=len(right),
        pairs=exact,
        synced=synced,
        common_period=lcm(len(a), len(b)),
        minimum=smallest,
        closest=witness,
        losses=losses,
    )


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("a", help="first sequence")
    parser.add_argument("b", help="second sequence")
    parser.add_argument("ranges", nargs="+", help="visible frames, e.g. 0:12 18:30")
    parser.add_argument("--hold", type=int, default=1, help="frames per character")
    parser.add_argument("--json", action="store_true")
    args = parser.parse_args()
    if any(not re.fullmatch(r"[0-9]+:[0-9]+", s) for s in args.ranges):
        parser.error("Use visible ranges such as 0:12 18:30")
    try:
        windows = [tuple(map(int, s.split(":"))) for s in args.ranges]
        r = compare(args.a, args.b, windows, args.hold)
    except ValueError as e:
        parser.error(str(e))
    if args.json:
        print(json.dumps(r, indent=2))
        return
    print(
        f"Unresolved starts  A {r['unresolved_a']}/{r['ticks_a']}  B {r['unresolved_b']}/{r['ticks_b']}"
    )
    print(f"Unresolved pairs  {r['pairs']}/{r['ticks_a'] * r['ticks_b']}")
    print(f"Same clock  {r['synced']}/{r['common_period']}")
    w = r["closest"]
    print(
        f"Fewest differences  {r['minimum']} of {r['visible']} observations at A {w['start_a']}, B {w['start_b']}"
    )
    if w["frames"]:
        print("Opposing frames  " + ", ".join(map(str, w["frames"])))
    print("Frames whose omission allows another pair  " + str(len(r["losses"])))
    for item in r["losses"]:
        print(
            f"  Omit {item['frame']}  +{item['added_pairs']} pairs, +{item['added_a']} starts on A, +{item['added_b']} on B"
        )
    print("A recorded difference does not establish that a player noticed it.")


if __name__ == "__main__":
    main()
