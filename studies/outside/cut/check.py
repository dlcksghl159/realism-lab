"""Check the release files and recalculate masks using column sums and graph walks."""

from collections import Counter
from functools import lru_cache
from itertools import accumulate, product
from pathlib import Path
import re
import xml.etree.ElementTree as ET

import make
import stamps as model

ROOT = Path(__file__).resolve().parent
SIZES = (8, 12, 16, 24)
PHASES = (-2, -1, 0, 1)
SIDES = (-1, 1)
RULES = (("half", 4), ("low", 3), ("high", 5), ("diagonal", 4))


@lru_cache(maxsize=None)
def bins(n, phase):
    groups = [[] for _ in range(n)]
    for pixel in range(192):
        cell = (4 * pixel * n // 192 + phase) // 4
        if 0 <= cell < n:
            groups[cell].append(pixel)
    return [(group[0], group[-1] + 1) for group in groups]


def samples(rows):
    """Popcount each source row in vertical strips, then sum down each strip."""
    total = sum(row.bit_count() for row in rows)
    for n, px in product(SIZES, PHASES):
        columns = []
        for a, b in bins(n, px):
            strip = (1 << b) - (1 << a)
            sums = accumulate(((row & strip).bit_count() for row in rows), initial=0)
            columns.append(list(sums))
        for py in PHASES:
            boxes = [col[end] - col[start] for start, end in bins(n, py)
                     for col in columns]
            assert sum(boxes) == total, "Foreground outside the unpadded grid"
            yield (n, px, py), boxes


@lru_cache(maxsize=None)
def graph(n, diagonals):
    edges, boundary = [], []
    for y, x in product(range(n), repeat=2):
        edges.append([v*n + u for u in range(max(0, x-1), min(x+2, n))
                      for v in range(max(0, y-1), min(y+2, n))
                      if (u, v) != (x, y) and (diagonals or u == x or v == y)])
        boundary.append(min(x, y) == 0 or max(x, y) == n-1)
    return edges, boundary


def enclosed(white, n, diagonals):
    """Visit all empty cells and discard any group touching a grid edge."""
    neighbors, boundary = graph(n, diagonals)
    todo = bytearray(white)
    holes = []
    while (i := todo.find(1)) >= 0:
        todo[i] = 0
        group = [i]
        touches = False
        for j in group:
            touches |= boundary[j]
            for k in neighbors[j]:
                if todo[k]:
                    todo[k] = 0
                    group.append(k)
        if not touches:
            holes.append(group)
    return holes


def linked(rows):
    return int.from_bytes(b"".join(row.to_bytes(24, "little") for row in rows), "little")


def source_checks(sets):
    plain, grain, wide = sets
    for pair in sets:
        left, right = pair
        assert all(int(f"{a:0192b}"[::-1], 2) == b for a, b in zip(left, right))
        assert sum(r.bit_count() for r in left) == sum(r.bit_count() for r in right)
        assert all(a ^ b == x ^ y for a, b, x, y in
                   zip(left, right, model.WINDOW[-1], model.WINDOW[1]))
        # Mirroring proves the right sign has the same number of original holes.
        assert model.pockets(linked(left), 192) == [linked(model.WINDOW[-1])]
    for a, b, c in zip(plain[0], grain[0], wide[0]):
        assert b & c == b and c & a == c


def readings(rows, side, targets):
    results = {}
    for (n, px, py), counts in samples(rows):
        target = targets[side][n, px, py]
        for rule, eighths in RULES:
            white = bytes(8 * count < eighths * (192 // n)**2 for count in counts)
            groups = enclosed(white, n, rule == "diagonal")
            states = []
            for group in groups:
                x = sum(i % n + .5 for i in group) / len(group)
                toward = side * (x - n/2 - px/4)
                overlap = any(target[i] for i in group)
                if toward < 0 and not overlap:
                    states.append("wrong")
                elif toward > 0 and overlap:
                    states.append("aligned")
                else:
                    states.append("other")
            kind = "none" if not states else "many" if len(states) > 1 else states[0]
            opposite = False
            if kind == "wrong":
                opposing = targets[-side][n, px, py]
                opposite = any(opposing[i] for i in groups[0])
            results[rule, n, px, py] = kind, white, "aligned" in states, opposite
    return results


def replay():
    targets = {s: dict(samples(model.WINDOW[s])) for s in SIDES}
    joint, same, cases, errors = Counter(), Counter(), [], []
    plain = model.signs(0, "plain")
    baseline = [readings(rows, side, targets) for rows, side in zip(plain, SIDES)]
    for seed in range(64):
        sets = [plain, model.signs(seed, "grain"), model.signs(seed, "wide")]
        source_checks(sets)
        runs = [baseline] + [[readings(rows, side, targets)
                              for rows, side in zip(pair, SIDES)]
                             for pair in sets[1:]]
        for key in baseline[0]:
            rule, n, px, py = key
            for index, side in enumerate(SIDES):
                a, b, c = [run[index][key][0] for run in runs]
                survives = int(runs[2][index][key][2])
                joint[rule, n, a, b, c, survives] += 1
                for name, run in zip(("plain", "grain", "wide"), runs):
                    if run[0][key][1] == run[1][key][1]:
                        same[rule, n, name, run[index][key][0]] += 1
                if rule == "half" and (a, b, c) == ("aligned", "wrong", "aligned"):
                    cases.append((n, seed, px, py, side))
                if rule == "half" and b == "wrong":
                    opposite = int(runs[1][index][key][3])
                    errors.append((n, seed, px, py, side, opposite, c, survives))
    return joint, same, sorted(errors), (0, *min(cases))


def svg_checks(text):
    root = ET.fromstring(text)
    paths = {p.get("id"): p.get("d") for p in root.iter() if p.get("id")}

    def cells(key, size):
        bits = [0] * size
        source = paths[key]
        pattern = re.compile(r"M(\d+) (\d+)h(\d+)v(\d+)h-(\d+)z")
        assert pattern.sub("", source) == ""
        for values in pattern.findall(source):
            x, y, w, h, back = map(int, values)
            assert w == back and x + w <= size and y + h <= size
            for row in range(y, y + h):
                bits[row] |= ((1 << w) - 1) << x
        return tuple(bits)

    for name, hole, expected in (("plain", (3, 5), (106, 256, 256)),
                                 ("grain", (8, 6), (104, 106, 92)),
                                 ("wide", (3, 5), (106, 236, 152))):
        original = model.signs(11, name)[0]
        assert cells(name + "-source", 192) == original
        ink = dict(samples(original))[12, -1, -2]
        assert tuple(ink[12*y + x] for x, y in ((3, 5), (3, 6), (8, 6))) == expected
        assert cells(name + "-sample", 12) == tuple(
            sum(1 << x for x in range(12) if ink[12*y + x] >= 128) for y in range(12))
        assert cells(name + "-gap", 12) == tuple(
            1 << hole[0] if y == hole[1] else 0 for y in range(12))


def article_checks(joint, same, errors):
    article = (ROOT / "README.md").read_text(encoding="utf-8")
    one = 0
    for width in SIZES:
        counts = [Counter() for _ in range(3)]
        for (rule, n, a, b, c, flag), k in joint.items():
            if rule == "half" and n == width:
                for tally, kind in zip(counts, (a, b, c)):
                    tally[kind] += k
        assert all(sum(tally.values()) == 2048 for tally in counts)
        plain, grain, wide = counts
        single = grain["aligned"] + grain["wrong"] + grain["other"]
        one += single
        row = (plain["aligned"], single, grain["aligned"], grain["wrong"],
               wide["aligned"], wide["wrong"])
        line = f"| {width} px | " + " | ".join(f"{x:,}" for x in row) + " |"
        assert line in article, line
    assert one == 2396
    for rule, grain, wide in (("half", 84, 2), ("low", 122, 64),
                              ("high", 224, 2), ("diagonal", 172, 14)):
        rows = [(a, b, c, flag, k) for (r, n, a, b, c, flag), k in joint.items()
                if r == rule]
        assert sum(row[-1] for row in rows) == 8192
        assert sum(k for a, b, c, flag, k in rows if b == "wrong") == grain
        assert sum(k for a, b, c, flag, k in rows if c == "wrong") == wide
        lines = [line for line in article.splitlines() if line.startswith(f"| {rule} |")]
        assert len(lines) == 1 and lines[0].endswith(f"| {grain} | {wide} |")
    changed = Counter()
    for (rule, n, a, b, c, flag), k in joint.items():
        if rule != "half":
            continue
        assert a != "wrong" and (b, c) != ("aligned", "wrong")
        if b == "wrong":
            assert a == "aligned"
            changed[c, flag] += k
    assert changed == {("aligned", 1): 18, ("many", 1): 60,
                       ("none", 0): 4, ("wrong", 0): 2}
    assert same["half", 8, "plain", "none"] == 2048
    assert sum(same["half", n, "grain", "wrong"] for n in SIZES) == 0
    assert len({row[1] for row in errors}) == 22
    assert sum(abs(row[2]) == 1 for row in errors) == 80
    assert sum(row[5] for row in errors) == 12


def main():
    if not __debug__:
        raise SystemExit("Run without -O to enable the checks.")
    joint, same, errors, first = model.measure()
    assert first == (0, 12, 11, -1, -2, -1)
    assert (joint, same, errors, first) == replay(), "Independent mask counts disagree"
    outputs = {**model.tables(joint, same, errors), "stamps.svg": make.gallery(first)}
    for name, content in outputs.items():
        assert (ROOT / name).read_text(encoding="utf-8") == content, name
    svg_checks(outputs["stamps.svg"])
    article_checks(joint, same, errors)
    print("Verified all three tables, the selected gallery and four scoring rules.")


if __name__ == "__main__":
    main()
