"""Original 192-pixel stamps. Bit x in a row denotes ink at column x."""

from collections import Counter
from functools import lru_cache
from random import Random

WIDTH = 192
SEEDS = range(64)
SIZES = (8, 12, 16, 24)
PHASES = (-2, -1, 0, 1)  # quarter pixels
SIDES = (-1, 1)
VARIANTS = ("plain", "grain", "wide")
RULES = (("half", 4, False), ("low", 3, False), ("high", 5, False),
         ("diagonal", 4, True))  # ink threshold in eighths, diagonal empty paths


def shield():
    # Interpolate half-widths at row centers and round to the nearest column.
    profile = ((12, 8), (30, 72), (104, 72), (124, 66),
               (144, 52), (164, 27), (180, 0))
    rows = [0] * WIDTH
    for (start, a), (end, b) in zip(profile, profile[1:]):
        span = end - start
        for y in range(start, end):
            radius = a + ((2 * (y - start) + 1) * (b - a) + span) // (2 * span)
            rows[y] = ((1 << (2 * radius)) - 1) << (96 - radius)
    return tuple(rows)


def diamond(side):
    cx = 96 + 32 * side
    return tuple(sum(1 << x for x in range(cx - 10, cx + 10)
                     if 15 * abs(2*x + 1 - 2*cx) + 10 * abs(2*y + 1 - 180) < 300)
                 for y in range(WIDTH))


BODY = shield()
WINDOW = {side: diamond(side) for side in SIDES}


@lru_cache(maxsize=2)
def protected(margin):
    # A column bitset. Both possible openings have the same guard in both signs.
    cols = [0] * WIDTH
    for y, (left, right) in enumerate(zip(WINDOW[-1], WINDOW[1])):
        stripe = ((1 << (2 * margin + 1)) - 1) << max(0, y - margin)
        points = left | right
        while points:
            bit = points & -points
            x = bit.bit_length() - 1
            for j in range(x - margin, x + margin + 1):
                cols[j] |= stripe
            points -= bit
    return cols


def furrows(seed):
    rng = Random(seed)

    def draw(a, b):
        return a + int((b - a + 1) * rng.random())

    for y in range(34, 149, 19):
        yield y + draw(-3, 3), draw(16, 54), draw(-4, 4), draw(2, 8)


def carve(seed, margin):
    if not margin:
        return BODY
    stop = protected(margin)
    rows = list(BODY)
    for base, reach, rise, peak in furrows(seed):
        for x in range(25 + reach):
            t = max(0, x - 24)
            cy = base + (2 * rise * t + reach) // (2 * reach)
            r = 1 + (peak - 1) * t * (reach - t) // (reach * reach // 4)
            if stop[x] & (((1 << (2 * r)) - 1) << (cy - r)):
                break
            keep = ~((1 << x) | (1 << (WIDTH - 1 - x)))
            for y in range(cy - r, cy + r):
                rows[y] &= keep
    return tuple(rows)


def signs(seed, variant):
    ink = carve(seed, (0, 1, 8)[VARIANTS.index(variant)])
    return tuple(tuple(row & ~gap for row, gap in zip(ink, WINDOW[side]))
                 for side in SIDES)


def summed_area(rows):
    # table[y][x] counts ink in the half-open box [0, x) times [0, y).
    table = [[0] * (WIDTH + 1)]
    for bits in rows:
        previous = table[-1]
        total = 0
        row = [0]
        for x in range(1, WIDTH + 1):
            total += bits & 1
            bits >>= 1
            row.append(previous[x] + total)
        table.append(row)
    return table


def boundaries(n, phase):
    cell = WIDTH // n
    return tuple(max(0, min(WIDTH, (i - 1) * cell - phase * cell // 4))
                 for i in range(n + 3))


def areas(table, xs, ys):
    values = []
    for top, bottom in zip(ys, ys[1:]):
        a, b = table[top], table[bottom]
        values.extend((b[r] - b[l]) - (a[r] - a[l]) for l, r in zip(xs, xs[1:]))
    return values


def threshold(values, minimum):
    return sum(1 << i for i, count in enumerate(values) if count >= minimum)


@lru_cache(maxsize=8)
def edges(width):
    full = (1 << (width * width)) - 1
    left = full // ((1 << width) - 1)
    right = left << (width - 1)
    top = (1 << width) - 1
    border = left | right | top | (top << (width * (width - 1)))
    return full, border, full ^ left, full ^ right


def pockets(ink, width, diagonal=False):
    """Fence off the exterior and return one bitset per enclosed component."""
    full, border, not_left, not_right = edges(width)
    empty = full ^ ink

    def flood(region):
        while True:
            across = region | ((region & not_left) >> 1) | ((region & not_right) << 1)
            base = across if diagonal else region
            grown = (across | (base >> width) | (base << width)) & empty
            if grown == region:
                return region
            region = grown

    empty ^= flood(empty & border)
    groups = []
    while empty:
        group = flood(empty & -empty)
        groups.append(group)
        empty ^= group
    return groups


def classify(holes, n, px, side, support):
    if not holes:
        return "none"
    if len(holes) > 1:
        return "many"
    # Sum displacements in quarter pixels. Pixel 0 is padding.
    work = holes[0]
    moment = 0
    while work:
        bit = work & -work
        x = (bit.bit_length() - 1) % (n + 2)
        moment += 4 * x - 2 * n - 2 - px
        work -= bit
    overlaps = bool(holes[0] & support)
    if side * moment > 0 and overlaps:
        return "aligned"
    if side * moment < 0 and not overlaps:
        return "wrong"
    return "other"


def positions():
    targets = [summed_area(WINDOW[side]) for side in SIDES]
    for n in SIZES:
        for px in PHASES:
            for py in PHASES:
                xs, ys = boundaries(n, px), boundaries(n, py)
                support = tuple(threshold(areas(tab, xs, ys), 1) for tab in targets)
                yield (n, px, py), xs, ys, support


def views(pair, grid):
    maps = [summed_area(rows) for rows in pair]
    for (n, px, py), xs, ys, support in grid:
        coverage = [areas(table, xs, ys) for table in maps]
        cell_area = (WIDTH // n) ** 2
        by_cutoff = {}
        for rule, cutoff, diagonal in RULES:
            if cutoff not in by_cutoff:
                by_cutoff[cutoff] = tuple(threshold(v, cutoff * cell_area // 8)
                                          for v in coverage)
            masks = by_cutoff[cutoff]
            groups = tuple(pockets(mask, n + 2, diagonal) for mask in masks)
            kinds = tuple(classify(gaps, n, px, side, target)
                          for gaps, side, target in zip(groups, SIDES, support))
            # Follow-up. Could the intended region survive alongside extra holes?
            retained = tuple(kind == "aligned" or (kind == "many" and any(
                classify([hole], n, px, side, target) == "aligned" for hole in gaps))
                for gaps, side, target, kind in zip(groups, SIDES, support, kinds))
            yield (rule, n, px, py), (kinds, masks, retained)


def gallery_rank(triple, n, seed, px, py, side):
    plain, grain, wide = triple
    priority = 3
    if grain == "wrong":
        priority = 2
        if plain == "aligned":
            priority = 0 if wide == "aligned" else 1
    return priority, n, seed, px, py, side


def measure():
    grid = list(positions())
    targets = {position: support for position, _, _, support in grid}
    base = dict(views(signs(0, "plain"), grid))
    joint, same = Counter(), Counter()
    errors = []
    first = None
    for seed in SEEDS:
        grain, wide = (dict(views(signs(seed, variant), grid)) for variant in VARIANTS[1:])
        for key in base:
            rule, n, px, py = key
            sets = (base[key], grain[key], wide[key])
            for k, side in enumerate(SIDES):
                triple = tuple(kinds[k] for kinds, _, _ in sets)
                wide_overlap = int(wide[key][2][k])
                joint[(rule, n, *triple, wide_overlap)] += 1
                if rule == "half":
                    rank = gallery_rank(triple, n, seed, px, py, side)
                    if first is None or rank < first:
                        first = rank
                    if triple[1] == "wrong":
                        # A wrong side need not coincide with the other diamond.
                        gap, = pockets(grain[key][1][k], n + 2)
                        opposite = int(bool(gap & targets[n, px, py][1 - k]))
                        errors.append((n, seed, px, py, side, opposite,
                                       triple[2], wide_overlap))
                # Extra diagnostic. Could the exact same bitmap mean either sign?
                for variant, kind, (_, masks, _) in zip(VARIANTS, triple, sets):
                    if masks[0] == masks[1]:
                        same[rule, n, variant, kind] += 1
    return joint, same, sorted(errors), first


def tsv(rows):
    return "".join("\t".join(map(str, row)) + "\n" for row in rows)


def tables(joint, same, errors):
    joint_rows = [("rule", "size_px", *VARIANTS, "wide_has_aligned", "views")]
    totals = [("rule", "size_px", "art", "views", "none", "one", "aligned",
               "wrong", "other", "many", "same_bitmap", "wrong_same_bitmap")]
    for rule, _, _ in RULES:
        for n in SIZES:
            counts = [Counter() for _ in VARIANTS]
            for (r, size, *kinds, found), amount in sorted(joint.items()):
                if (r, size) == (rule, n):
                    joint_rows.append((r, size, *kinds, found, amount))
                    for tally, name in zip(counts, kinds):
                        tally[name] += amount
            for art, tally in zip(VARIANTS, counts):
                a, b, c = tally["aligned"], tally["wrong"], tally["other"]
                equal = sum(same[rule, n, art, kind] for kind in tally)
                totals.append((rule, n, art, sum(tally.values()), tally["none"],
                               a + b + c, a, b, c, tally["many"], equal,
                               same[rule, n, art, "wrong"]))
    header = ("size_px", "seed", "x_quarters", "y_quarters", "side",
              "opposite_overlap", "wide", "wide_has_aligned")
    return {"outcomes.tsv": tsv(joint_rows), "counts.tsv": tsv(totals),
            "errors.tsv": tsv([header, *errors])}
