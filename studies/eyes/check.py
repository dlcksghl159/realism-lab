"""Read-only replay of the night loom response tests. No observers or network."""
from collections import Counter, defaultdict
from csv import DictReader
from functools import lru_cache
from itertools import product
from math import cos, floor, radians, sin, tan
from pathlib import Path
import sys

HERE = Path(__file__).resolve().parent
sys.dont_write_bytecode = True
from figure import figure
sys.path.insert(0, str(HERE.parent / "shuttle"))
from loom import Loom
from samples import W, H, TILES

VIEWS = ("flat", "turn", "hold")
RULES = ("screen", "pan", "split")
STARTS = range(4, 25, 4)
CASES = ("original", "raised", "opaque", "both")
F = 208 / tan(radians(32))


def projected_patch(n, mode, speed, raise_by, pose):
    """Independent inverse rotation and peg test against the sibling geometry."""
    t = n - 20
    center = -20 + speed * t
    theta = radians(64) * t / W if mode == "turn" else 0
    c, s = cos(theta), sin(theta)
    dx = -t if mode == "flat" else 0
    out = {}
    for x in range(W):
        q = x + .5 - W / 2 - dx
        scale = 1 / (c - s * q / F)
        station = (c * q + s * F) * scale
        i = floor(station - center) - 48
        if not 0 <= i < 3:
            continue
        for y in range(112, 128):
            v = (y + .5 - H / 2) * scale
            j = floor(v) + 1 + raise_by
            if 0 <= j < 3 and not (65 <= station < 75 and v >= 1):
                out[y * W + x] = (i, j)
    expected = {p: (floor(u) - 48, floor(v) + 1 + raise_by)
                for p, (u, v) in pose.visible["tip"].items()
                if 48 <= u < 51 and -1 <= v + raise_by < 2}
    assert out == expected
    return out


def stamps(patch, tile, shift, phase, opaque):
    """Two bits per visible pixel, one in each slant's image."""
    low, high = (0, 16) if opaque else (5, 11)
    left = right = 0
    for bit, (p, (i, j)) in enumerate(patch.items()):
        x = (p % W + phase % 4 - shift) % 4
        y = (p // W + phase // 4) % 4
        rank = tile[x + 4 * y]
        left |= (rank < (low if i == j else high)) << bit
        right |= (rank < (low if i + j == 2 else high)) << bit
    return left, right


@lru_cache(None)
def best(first, second):
    """Correct labels out of four by arbitrary lookup for this exact setting."""
    groups = defaultdict(Counter)
    for a, b in product(range(2), repeat=2):
        groups[first[a], second[b]][a == b] += 1
    return sum(max(counts.values()) for counts in groups.values())


@lru_cache(None)
def compare(a, b):
    white_a, white_b = [tuple(map(int.bit_count, pair)) for pair in (a, b)]
    h1, h2 = [(l ^ r).bit_count() for l, r in (a, b)]
    w1, w2 = [abs(l - r) for l, r in (white_a, white_b)]
    assert best(a, (0, 0)) == best((0, 0), b) == 2
    assert best(a, b) == (4 if h1 and h2 else 2)
    assert best(white_a, white_b) == (4 if w1 and w2 else 2)
    assert w1 <= h1 and w2 <= h2
    return h1, h2, w1, w2


def table(rows):
    return "".join("\t".join(map(str, row)) + "\n" for row in rows)


def boundary(pose, patch, tile, rule, phase, band):
    # The same screen pixels in the adjacent frame, before a flash or after it.
    bits = 0
    shift = pose.shifts("tip")[rule]
    for bit, p in enumerate(patch):
        _, v = pose.visible["tip"][p]
        assert -5 <= v < 0
        x = (p % W - shift + phase % 4) % 4
        y = (p // W + phase // 4) % 4
        bits |= (band or tile[x + 4 * y] < 11) << bit
    return bits


def changes(pose, patch, pair, tile, rule, phase, band):
    field = boundary(pose, patch, tile, rule, phase, band)
    return tuple((field ^ image).bit_count() for image in pair)


def aligned(patches, flashes):
    # Can one decide equality from a registered pixel-difference count?
    masks = []
    for patch, pair in zip(patches, flashes):
        if len(patch) != 9 or len(set(patch.values())) != 9:
            return None
        masks.append([sum(((bits >> k) & 1) << (i + 3 * j)
                          for k, (i, j) in enumerate(patch.values())) for bits in pair])
    return [[(a ^ b).bit_count() for b in masks[1]] for a in masks[0]]


def illustration(n):
    pose, before = (Loom(t, "flat", 4, 64) for t in (n, n-1))
    patch = projected_patch(n, "flat", 4, 3, pose)
    ordered = dict(sorted(patch.items()))
    assert list(ordered.values()) == [(i, j) for j, i in product(range(3), repeat=2)]
    rows = []
    for style, opaque, band in (("bayer", False, False), ("twill", False, False),
                                ("bayer", True, False), ("bayer", True, True)):
        tile = TILES[style]
        field = boundary(before, ordered, tile, "pan", 0, band)
        pair = stamps(ordered, tile, pose.shifts("tip")["pan"], 0, opaque)
        rows.append((field, *pair))
    return rows


def edge_test(mode, speed, poses, raw, totals, feasible):
    patches = {k: projected_patch(k, mode, speed, 3, poses[k]) for k in range(4, 36)}
    for tile, n in product(TILES, range(4, 28)):
        times = (n, n + 8)
        samples = [patches[t] for t in times]
        pair = [stamps(patch, TILES[tile], 0, 0, True) for patch in samples]
        image = compare(*pair)
        match = aligned(samples, pair)
        assert match is None or match == [[0, 4], [4, 0]]
        for rule, band in product(RULES, (False, True)):
            surface = "band" if band else "print"
            scores = []
            for phase in range(16):
                incoming, outgoing = [[changes(poses[t+d], patch, flash, TILES[tile], rule,
                                                phase, band)
                                       for t, patch, flash in zip(times, samples, pair)]
                                      for d in (-1, 1)]
                joint = [tuple(zip(a, b)) for a, b in zip(incoming, outgoing)]
                scores.append([abs(l - r) for l, r in incoming + outgoing])
                assert best(*joint) in (2, 4)
                passage = (min(image[:2]) > 0 and min(image[2:]) == 0 and best(*joint) == 2)
                if band:
                    assert passage and not any(scores[-1])
                if not passage:
                    feasible[surface, mode, speed, tile, phase].discard(n)
                for start in ("all", n % 4):
                    for origin in (("all", "shown") if not phase else ("all",)):
                        for label in ("all", tile):
                            counts = totals[surface, start, origin, label]
                            counts.update(settings=1, lost=min(image[:2]) == 0,
                                          white=min(image[2:]) > 0, arriving=best(*incoming) == 4,
                                          leaving=best(*outgoing) == 4, joint=best(*joint) == 4,
                                          aligned=match is not None, passed=passage)
            fields = ["".join(format(v, "x") for v in col) for col in zip(*scores)]
            raw.append([surface, mode, speed, tile, rule, n, *image, int(match is not None), *fields])


def protocol():
    poses = [Loom(n, "turn", 5, 64) for n in range(41)]
    tile = TILES["twill"]
    rows = [["surface", "rule", "frame", "first", "second", "answer", "in1", "out1", "in2", "out2"]]
    scores = [["surface", "rule", "trials", "same_or_different", "ordered"]]
    slant = ("falling", "rising")
    for band, rule in product((False, True), RULES):
        surface = "band" if band else "print"
        binary = ordered = 0
        for n in (8, 13, 20, 25):
            flashes = []
            for t in (n, n+8):
                patch = projected_patch(t, "turn", 5, 3, poses[t])
                pair = stamps(patch, tile, 0, 0, True)
                pulses = [changes(poses[t+d], patch, pair, tile, rule, 0, band) for d in (-1, 1)]
                flashes.append(tuple(zip(*pulses)))
            binary += best(*flashes)
            ordered += len(set(product(*flashes)))
            for a, b in product(range(2), repeat=2):
                rows.append([surface, rule, n, slant[a], slant[b], "same" if a == b else "different",
                             *flashes[0][a], *flashes[1][b]])
        assert binary == 8 and (not band or ordered == 4)
        scores.append([surface, rule, 16, binary, ordered])
    return table(rows), table(scores)


def literature():
    with (HERE / "routes.tsv").open(encoding="utf-8") as source:
        routes = {row["route"] for row in DictReader(source, delimiter="\t")}
    with (HERE / "opportunities.tsv").open(encoding="utf-8") as source:
        items = list(DictReader(source, delimiter="\t"))
    review = (HERE / "observers.md").read_text(encoding="utf-8")
    assert len(set(row["key"] for row in items)) == len(items)
    assert routes == {row["route"] for row in items}
    for row in items:
        assert all(row.values()) and row["use"] in ("primary", "limited", "duplicate", "skip")
        linked = f']({row["url"]})' in review
        assert linked == (row["use"] in ("primary", "limited")), row["key"]


def replay():
    pegs = [["view", "speed", "left_n0", "left_n5", "circle", "diamond", "first"]]
    probes = [["view", "speed", "tile", "rule", "frame", "case", "h1", "h2", "w1", "w2"]]
    totals = defaultdict(Counter)
    edges = [["surface", "view", "speed", "tile", "rule", "frame", "h1", "h2", "w1", "w2",
              "aligned", "in1", "in2", "out1", "out2"]]
    edge_totals = defaultdict(Counter)
    feasible = {key: set(range(4, 28)) for key in
                product(("print", "band"), VIEWS, (4, 5), TILES, range(16))}
    assert (W, H) == (416, 240)
    for mode, speed in product(VIEWS, (4, 5)):
        poses = [Loom(n, mode, speed, 64) for n in range(41)]
        cross = [next(p.n for p in poses if p.u(p.center + 70) >= p.u(x)) for x in (0, 70)]
        left = ["circle" if p.u(0) < p.u(70) else "diamond" for p in (poses[0], poses[5])]
        first = "circle" if cross[0] < cross[1] else "diamond"
        assert cross == ([8, 25] if speed == 4 else [10, 24])
        assert left == [first, first] == ["circle"] * 2
        pegs.append([mode, speed, *left, *cross, first])
        edge_test(mode, speed, poses, edges, edge_totals, feasible)
        frames = sorted(set(STARTS) | {n + 8 for n in STARTS})
        patches = {(n, lift): projected_patch(n, mode, speed, lift, poses[n])
                   for n, lift in product(frames, (0, 3))}
        for tile, rule, n, case in product(TILES, RULES, STARTS, CASES):
            lift = 3 if case in ("raised", "both") else 0
            opaque = case in ("opaque", "both")
            results = []
            for phase in range(16):
                vals = [stamps(patches[k, lift], TILES[tile], poses[k].shifts("tip")[rule],
                               phase, opaque) for k in (n, n + 8)]
                diff = compare(*vals)
                results.append(diff)
                h1, h2, w1, w2 = diff
                outcome = ("shortcut" if w1 and w2 else "pass") if h1 and h2 else (
                    "lost2" if h1 else "lost1" if h2 else "lost_both")
                for origin in (("all", "shown") if not phase else ("all",)):
                    for subset in ("all", mode, tile):
                        totals[case, origin, subset][outcome] += 1
            encoded = ["".join(format(v, "x") for v in col) for col in zip(*results)]
            assert all(len(item) == 16 for item in encoded)
            probes.append([mode, speed, tile, rule, n, case, *encoded])
    keys = ["lost1", "lost2", "lost_both", "shortcut", "pass"]
    summary = [["case", "origins", "subset", "settings", *keys]]
    for (case, origin, subset), counts in totals.items():
        if subset == "all":
            assert counts.total() == (3456 if origin == "all" else 216)
        summary.append([case, origin, subset, counts.total(), *(counts[k] for k in keys)])
    keys = ["settings", "lost", "white", "arriving", "leaving", "joint", "aligned", "passed"]
    checks = [["surface", "start_mod_4", "origins", "tile", *keys]]
    checks.extend([*key, *(row[k] for k in keys)] for key, row in edge_totals.items())
    matched = [["surface", "view", "speed", "tile", "origin", "count", "onsets"]]
    matched.extend([*key, len(vals), ",".join(map(str, sorted(vals))) or "-"]
                   for key, vals in feasible.items())
    trials, scores = protocol()
    assert illustration(4) == illustration(12)
    return {"pegs.tsv": table(pegs), "probes.tsv": table(probes), "summary.tsv": table(summary),
            "protocol.tsv": trials, "scores.tsv": scores, "stitch.svg": figure(illustration(4)),
            "edges.tsv": table(edges), "edge-summary.tsv": table(checks), "matched.tsv": table(matched)}


if __name__ == "__main__":
    if not __debug__:
        raise SystemExit("Run without -O to enable checks.")
    literature()
    for filename, data in replay().items():
        if (HERE / filename).read_text(encoding="utf-8") != data:
            raise SystemExit(f"Mismatch in {filename}")
    print("Verified peg order, visible stitches, count tests, proposed trials and illustration.")
