"""Audit the direction information in two projected sole centers. MIT license."""

import json
from collections import Counter
from decimal import Decimal
from itertools import product
from pathlib import Path
from xml.etree import ElementTree

HERE = Path(__file__).resolve().parent
STRIDE = 24
TICKS = range(STRIDE)
EVEN = (0, 6, 12, 18)
ONE = (0, 6, 13, 18)
BOTH = (0, 6, 13, 19)
OPPOSITE = (0, 6, 13, 17)
SIX = tuple(range(0, 24, 4))
WIDE = (0, 8, 10, 12, 20, 22)
CUTS = (EVEN, ONE, BOTH, OPPOSITE)
OFFSETS = tuple(product(range(4), repeat=2))  # quarters of a pixel


def read_poses():
    source = HERE.parent / "studio" / "poses.json"
    rows = json.loads(source.read_text(encoding="utf-8"), parse_float=Decimal)
    for action in ("run", "rest"):
        poses = sorted(
            (p for p in rows if p["action"] == action), key=lambda p: p["step"]
        )
        assert [p["step"] for p in poses] == list(TICKS)
        yield poses


def markers(poses, size=None, offset=(0, 0), tagged=False):
    """Keep the near/far order only if the observer gets perfect boot identity."""

    def point(x, _y, z):
        if size is None:
            return x, z
        lens = 426 + 6 * x, 666 - 6 * z
        assert all(0 <= v < 768 for v in lens)
        return tuple(int((v * size + 192 * d) // 768) for v, d in zip(lens, offset))

    pairs = [(point(*p["near"]), point(*p["far"])) for p in poses]
    return pairs if tagged else [tuple(sorted(pair)) for pair in pairs]


def overlap(track, cut, phases=TICKS, length=None):
    """Count windows shared by forward and reverse, including multiplicity."""
    n = len(cut)
    length = n if length is None else length
    assert 1 <= length <= n and len(track) == STRIDE and len(set(cut)) == n
    forward, reverse = Counter(), Counter()
    for s in phases:
        strip = [track[(s + k) % STRIDE] for k in cut]
        for start in range(n):
            window = tuple(strip[(start + j) % n] for j in range(length))
            forward[window] += 1
            # Reverse begins at this window's end. All n entries occur once per s.
            reverse[window[::-1]] += 1
    assert forward.total() == reverse.total() == n * len(phases)
    # A single slot at ANY position has exactly the same histogram in both labels.
    for slot in range(length):
        a = Counter(w[slot] for w in forward.elements())
        b = Counter(w[slot] for w in reverse.elements())
        assert a == b
    return (forward & reverse).total()


def check_art(track):
    """The SVG uses 3 drawing units per mm. Resolve reused cards as well."""
    svg = ElementTree.parse(HERE / "order.svg")
    cards = {}
    for card in svg.findall(".//{*}g[@data-tick]"):
        pair = track[int(card.get("data-tick"))]
        circles = card.findall("{*}circle")
        assert len(circles) == 2
        for dot, (x, z) in zip(circles, pair):
            assert abs(Decimal(dot.get("cx")) - (50 + 3 * x)) <= Decimal(".005")
            assert abs(Decimal(dot.get("cy")) - (41 - 3 * z)) <= Decimal(".005")
        cards["#" + card.get("id")] = pair
    rows = svg.findall(".//{*}g[@data-cut]")
    assert len(rows) == len(CUTS)
    for row, cut in zip(rows, CUTS):
        assert tuple(map(int, row.get("data-cut").split())) == cut
        keys = [
            u.get("{http://www.w3.org/1999/xlink}href") for u in row.findall("{*}use")
        ]
        assert [cards[k] for k in keys] == [track[t] for t in cut]


def check_stance(run):
    # Source ticks are changed, but the motion parent still travels 54 mm per stride.
    step = Decimal(54) / STRIDE
    planted = run[12]["far"][0] + 12 * step
    for cut in CUTS:
        assert all(run[k]["far"][2] == 0 for k in cut[2:])
        x = [run[k]["far"][0] + tick * step for tick, k in zip(EVEN[2:], cut[2:])]
        errors = tuple(v - planted for v in x)
        expected = tuple((i - j) * step for i, j in zip(EVEN[2:], cut[2:]))
        assert errors == expected
        print(f"{cut}   far sole error {errors[0]:+.2f}, {errors[1]:+.2f} mm")


def compare_edits(run):
    """Compare fixed cuts before and after restoring the selected drawing times."""
    print("\nTwo six-card cuts at phase zero, default grid")
    print("size   extra poses   6 cards   4 ticks   24 ticks")
    for size, cut, expected in (
        (48, SIX, (0, 6, 0)),
        (48, WIDE, (0, 10, 0)),
        (24, SIX, (0, 6, 0)),
        (24, WIDE, (6, 24, 24)),
    ):
        track = markers(run, size)
        # Each drawing now starts at its recorded tick. Hold until the next.
        held = [track[max(k for k in cut if k <= j)] for j in TICKS]
        counts = (
            overlap(track, cut, (0,)),
            overlap(held, TICKS, (0,), 4),
            overlap(held, TICKS, (0,)),
        )
        assert counts == expected, (size, cut, counts)
        assert (track[0] == track[10]) == (size == 24)
        poses = (4, 16) if cut == SIX else (10, 22)
        a, b, c = counts
        print(f"{size:4} {str(poses):>13}    {a}/6      {b:2}/24     {c:2}/24")


def main():
    if not __debug__:
        raise RuntimeError("Run without -O to enable the checks")
    run, rest = read_poses()
    exact = markers(run)
    check_art(exact)
    boots = markers(run, tagged=True)
    assert all(boots[k] == boots[k + 12][::-1] for k in range(12))
    assert len(set(exact)) == 12 and exact[:12] == exact[12:]
    assert len(set(markers(rest, tagged=True))) == 1
    assert overlap(markers(rest, tagged=True), EVEN) == 96
    assert overlap(boots, (0, 12)) == 48
    assert overlap(boots, EVEN) == 0
    # Keep each trial in chronological order and replace any one drawing.
    # A single opposite pair suffices to hide reversal on a four-card cycle.
    for i, replacement in product(range(4), TICKS):
        cut = EVEN[:i] + (replacement,) + EVEN[i + 1 :]
        if cut == tuple(sorted(set(cut))):
            assert overlap(exact, cut, (0,)) == 4
    spread = [abs(a[0] - b[0]) for a, b in exact]
    for extreme, wanted in ((min, [4, 16]), (max, [10, 22])):
        phases = [k for k in TICKS if spread[k] == extreme(spread)]
        assert phases == wanted
        print(f"Horizontal separation {extreme(spread)} mm at {phases}")

    print("\nFull strips shared by the two orders")
    print("ticks             phase 0   pooled    48 px    24 px")
    for cut, expected in zip(
        CUTS, [(4, 96, 96, 96), (4, 96, 96, 96), (0, 96, 96, 96), (0, 0, 16, 64)]
    ):
        counts = (
            overlap(exact, cut, (0,)),
            overlap(exact, cut),
            overlap(markers(run, 48), cut),
            overlap(markers(run, 24), cut),
        )
        assert counts == expected, (cut, counts)
        print(
            f"{str(cut):17} {counts[0]:3}/4    {counts[1]:3}/96   {counts[2]:3}/96   {counts[3]:3}/96"
        )
    for s, i in product(TICKS, range(4)):
        assert exact[(s + BOTH[i]) % 24] == exact[(s + 6 + BOTH[(1 - i) % 4]) % 24]
    assert markers(run, 24)[6] == markers(run, 24)[17] == ((12, 20), (14, 19))
    print()
    check_stance(run)
    compare_edits(run)

    print("\nGrid offsets with any overlap out of 16 (all phases)")
    print("size   opposite   tagged four   even six")
    for size, expected in [(48, [3, 0, 0]), (24, [14, 0, 1])]:
        cases = [(OPPOSITE, False), (EVEN, True), (SIX, False)]
        hits = [
            sum(overlap(markers(run, size, d, tag), cut) > 0 for d in OFFSETS)
            for cut, tag in cases
        ]
        assert hits == expected, (size, hits)
        print(f"{size:4} {hits[0]:10} {hits[1]:13} {hits[2]:10}")

    print("\nAll 24 poses, default grid. Shared windows per 24 entries")
    for size, expected in [(48, [24, 2, 0, 0]), (24, [24, 10, 2, 0])]:
        counts = [overlap(markers(run, size), TICKS, (0,), m) for m in range(1, 5)]
        assert counts == expected, (size, counts)
        print(f"{size} px, lengths 1 to 4   {counts}")


if __name__ == "__main__":
    main()
