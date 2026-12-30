"""Compare six plants in their final composited frames. Python 3.10+."""

from collections import defaultdict
import gzip
import itertools
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
ORDER = ("hue", "shape", "edge", "star")
# Full scale, then the four possible starting pixels for a two-pixel stride.
PHASES = (None, (0, 0), (1, 0), (0, 1), (1, 1))
LIMITS = (24, 48, 72)
AREAS = (2, 4, 8)


def gray(rgb):
    """Half-up rounded encoded luma approximation. Keep this separate from linear luminance."""
    r, g, b = rgb >> 16, rgb >> 8 & 255, rgb & 255
    return (54 * r + 183 * g + 19 * b + 128) // 256


def largest(points):
    """Four-connected area. A single corner does not link regions."""
    pending = set(points)
    best = 0
    while pending:
        group = [pending.pop()]
        for x, y in group:
            for pt in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
                if pt in pending:
                    group.append(pt)
                    pending.remove(pt)
        best = max(best, len(group))
    return best


def sites(points, phase, cutoff):
    for x, y, delta in points:
        if delta < cutoff:
            continue
        if phase is None:
            yield (x, y)
        elif (x % 2, y % 2) == phase:
            yield (x // 2, y // 2)


def test(pairs=None):
    if pairs is None:
        pairs = json.loads(gzip.decompress((HERE / "pairs.json.gz").read_bytes()))
    assert (pairs["width"], pairs["height"]) == (384, 216)
    assert tuple(pairs["policies"]) == ORDER
    inks = pairs["inks"]
    assert inks[0] == 0 and len(inks) == len(set(inks))
    assert all(0 < c <= 0xffffff for c in inks[1:])
    values = list(map(gray, inks))
    rows = []
    for case in pairs["cases"]:
        slot = case["i"]
        loc = pairs["plants"][slot]
        assert 0 <= slot < 6 and loc["x"] == 42 + slot * 60
        layer = case["layer"]
        data = case["details"]
        assert len({r[0] for r in data}) == len(data)
        assert all(len(r) == 7 and all(0 < c < len(inks) for c in r[2:]) for r in data)
        assert all(-25 <= r[0] % 384 - loc["x"] < 25 and
                   -30 <= r[0] // 384 - loc["y"] < 22 for r in data)
        tag = [r for r in data if r[1] != 0]
        assert bool(tag) == (layer != "none")
        for index, policy in enumerate(ORDER, start=3):
            edited = sum(r[3] != r[index] for r in data)
            missing = sum(r[1] != r[index] for r in tag)
            new = sum(r[1] == r[3] and r[1] != r[index] for r in tag)
            if layer == "front":
                assert missing == new == 0
            changes = [(r[0] % 384, r[0] // 384, abs(values[r[index]] - values[r[2]]))
                       for r in data if r[2] != r[index]]
            if not case["normal"] and policy == "hue":
                assert all(delta == 0 for _, _, delta in changes)
            areas = {(u, t): largest(sites(changes, u, t)) for u in PHASES for t in LIMITS}
            rows.append(dict(slot=slot, reverse=case["reverse"], wind=case["wind"],
                             normal=case["normal"], layer=layer, policy=policy, areas=areas,
                             edited=edited, missing=missing, new=new, tag=len(tag)))
    return rows


def rank(rows, reverse, normal, layer, intensity, area):
    still = layer == "clear"
    groups = defaultdict(list)
    for r in rows:
        if r["reverse"] != reverse or r["normal"] != normal:
            continue
        if still:
            if r["wind"] or r["layer"] != "none":
                continue
        elif r["layer"] != layer:
            continue
        groups[r["policy"]].append(r)

    def score(policy):
        batch = groups[policy]
        region = [(r, ph, r["areas"][ph, intensity]) for r in batch
                  for ph in ((None,) if still else PHASES)]
        damaged = sum(bool(r["missing"]) for r in batch)
        lost = sum(r["missing"] for r in batch)
        footprint = sum(r["edited"] for r in batch)
        failures = sum(n < area for r, _, n in region)
        minimum = min(n for r, ph, n in region)
        total = sum(n for r, ph, n in region)
        return [len(batch), damaged, lost, footprint, len(region), failures, minimum, total]

    stats = {p: score(p) for p in ORDER}

    def cost(p):
        count, damaged, lost, footprint, tests, failures, minimum, total = stats[p]
        return bool(damaged), failures, footprint, ORDER.index(p)

    return stats, min(ORDER, key=cost)


def summary(rows):
    yield "branch paint layer difference cells policy frames damaged hidden edits checks misses min_area sum_area chosen".split()
    for rev, normal, layer, cutoff, area in itertools.product(
            (False, True), (False, True), ("clear", "none", "behind", "front"), LIMITS, AREAS):
        stats, picked = rank(rows, rev, normal, layer, cutoff, area)
        for policy, row in stats.items():
            yield ["other" if rev else "first", "sunny" if normal else "matched",
                   layer, cutoff, area, policy, *row, int(picked == policy)]


def tsv(table):
    return "".join("\t".join(map(str, row)) + "\n" for row in table)


if __name__ == "__main__":
    print(tsv(summary(test())), end="")
