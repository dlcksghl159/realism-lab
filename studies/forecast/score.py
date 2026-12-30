"""Score prospective choices against recorded later judgments. No fetching or parsing prose."""

from collections import Counter
from fractions import Fraction as F
from itertools import combinations, product

import choose as c


def repairs(rows, include_prior=False):
    return [
        row
        for row in rows
        if c.kind(row["label"]) == "F" and (include_prior or row["prior"] == ".")
    ]


def frequency(items):
    return Counter((row["row"][0], row["probe"]) for row in items if row["probe"] != "X")


def selected(choices, game, route):
    return [k for g, r, k, _ in choices if game == g and r == route]


def evaluation(choices, items, *, supported=False, replay=False):
    """Only the first unit per selected probe earns a point. Keep all rows separately."""
    hits = Counter()
    lines = Counter()
    for game, route, key, evidence in choices:
        if supported and not evidence.count:
            continue
        matched = [r for r in items if r["row"][0] == game and r["probe"] == key]
        if replay:
            matched = [
                r for r in matched if evidence.count and evidence.example in r["repeat"].split(",")
            ]
        hits[game, route] += bool(matched)
        lines[game, route] += len(matched)
    return hits, lines


def scores(hits):
    return tuple(sum(hits[g, r] for g in c.GAMES) for r in c.ROUTES)


def free_pool(choices, game):
    routine = selected(choices, game, "FC")
    return [k for k in c.PROBES if k not in routine]


def combine(left, right):
    total = Counter()
    for x, n in left.items():
        for y, m in right.items():
            total[x + y] += n * m
    return total


def uniform(choices, items):
    """Enumerate all equally sized supplements to each game's fixed routine."""
    count = frequency(items)
    out = Counter({0: 1})
    for game in c.GAMES:
        pool = free_pool(choices, game)
        histogram = Counter(sum(count[game, k] > 0 for k in trio) for trio in combinations(pool, 3))
        out = combine(out, histogram)
    return out


def mean(histogram):
    return F(sum(v * n for v, n in histogram.items()), sum(histogram.values()))


def draws_at_least(histogram, n):
    return sum(count for value, count in histogram.items() if value >= n)


def tie_margins(training, items):
    """Change the last tie break only. Both strategies must face the same two routine picks."""
    count = frequency(items)
    details = {}
    for game in c.GAMES:
        by_method = {k: c.evidence(training, game, k) for k in ("FC", *c.ROUTES)}
        joint = Counter()
        for fixed in c.legal(by_method["FC"], c.PROBES, 2):
            pool = [k for k in c.PROBES if k not in fixed]
            route_hist = []
            for route in c.ROUTES:
                route_hist.append(
                    Counter(
                        sum(count[game, k] > 0 for k in trio)
                        for trio in c.legal(by_method[route], pool, 3)
                    )
                )
            for f, a in route_hist[0].items():
                for change, b in route_hist[1].items():
                    joint[change - f] += a * b
        details[game] = joint
    return details, combine(*details.values())


def outcomes_allowed(choices, items):
    """One line can take one of its written readings. Shared hits stay shared."""
    per_game = []
    for game in c.GAMES:
        picks = [set(selected(choices, game, route)) for route in c.ROUTES]
        keys = sorted(set.union(*picks))
        bits = {k: 1 << j for j, k in enumerate(keys)}
        cover = {0}
        for row in items:
            if row["row"][0] != game:
                continue
            allowed = {bits.get(c.probe(row, a), 0) for a in (False, True)}
            cover = {prev | bit for prev, bit in product(cover, allowed)}
        masks = [sum(bits[k] for k in selected) for selected in picks]
        per_game.append(
            {(mask & masks[1]).bit_count() - (mask & masks[0]).bit_count() for mask in cover}
        )
    return {sum(pair) for pair in product(*per_game)}


def variants(training, later, beta, tickets):
    chosen = c.forecasts(training)
    items = repairs(later)
    opened = {t["row"] for t in tickets if t["created_utc"] >= "2025-01-01T00:00:00Z"}
    newer = [r for r in items if r["row"] in opened]
    return [
        ("Locked choices", evaluation(chosen, items)),
        ("Count only supported choices", evaluation(chosen, items, supported=True)),
        ("Same concrete replay", evaluation(chosen, items, replay=True)),
        (
            "Use all alternate training calls",
            evaluation(c.forecasts(training, alternate=True), items),
        ),
        ("Leave all 16 probes available", evaluation(c.forecasts(training, reserve=0), items)),
        ("Include earlier public lines", evaluation(chosen, repairs(later, True))),
        ("Add the battlefield beta repairs", evaluation(chosen, repairs(later + beta))),
        ("Later linked tickets only", evaluation(chosen, newer)),
        ("Later tickets and supported choices", evaluation(chosen, newer, supported=True)),
    ]


def tie_table(training, items):
    _, counts = tie_margins(training, items)
    lines = [
        "| Change points minus repair points | Lists |",
        "| ---: | ---: |",
    ]
    for margin in sorted(counts):
        lines.append(
            f"| {margin:+d} | {counts[margin]:,} |" if margin else f"| 0 | {counts[margin]:,} |"
        )
    return "\n".join(lines)


def cohort_table(training, later):
    lines = [
        "| Slot | Items | Labeled fixes | Fixes with probes | Earlier items | Earlier fixes | Fresh fixes with probes |",
        "| --- | ---: | ---: | ---: | ---: | ---: | ---: |",
    ]
    for game in c.GAMES:
        for s in range(1, 6):
            key = game + str(s)
            rows = [r for r in training + later if r["row"].startswith(key + ".")]
            fixes = [r for r in rows if c.kind(r["label"]) == "F"]
            n = sum(r["probe"] != "X" for r in fixes)
            cells = [key, len(rows), len(fixes), n]
            if s > 3:
                cells.extend(
                    [
                        sum(r["prior"] != "." for r in rows),
                        sum(r["prior"] != "." for r in fixes),
                        sum(frequency(repairs(rows)).values()),
                    ]
                )
            else:
                cells.extend([".", ".", "."])
            lines.append("| " + " | ".join(map(str, cells)) + " |")
    return "\n".join(lines)


def comparison_table(training, later, beta, tickets):
    lines = [
        "| Choice or scoring rule | Park F | Park C | Field F | Field C | Total F | Total C | Lines F | Lines C |",
        "| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |",
    ]
    for label, (hits, all_lines) in variants(training, later, beta, tickets):
        cells = [
            label,
            *(hits[g, r] for g in c.GAMES for r in c.ROUTES),
            *scores(hits),
            *scores(all_lines),
        ]
        lines.append("| " + " | ".join(map(str, cells)) + " |")
    return "\n".join(lines)


def deck_table(training, later):
    selected_rows = c.forecasts(training)
    names = {r["id"]: r["short"] for r in c.records("probes.tsv")}
    counts = frequency(repairs(later))
    ranking = {(g, r): c.evidence(training, g, r) for g in c.GAMES for r in c.ROUTES}
    lines = [
        "| Probe | Park F / C | Picks | Fresh fixes | Field F / C | Picks | Fresh fixes |",
        "| --- | ---: | --- | ---: | ---: | --- | ---: |",
    ]
    for key, short in names.items():
        cells = [f"{key} · {short}"]
        for game in c.GAMES:
            uses = [
                r if e.count else r + "?" for g, r, k, e in selected_rows if g == game and k == key
            ]
            cells.extend(
                [
                    " / ".join(str(ranking[game, r][key].count) for r in c.ROUTES),
                    ", ".join("routine" if r == "FC" else r for r in uses) or ".",
                    counts[game, key],
                ]
            )
        lines.append("| " + " | ".join(map(str, cells)) + " |")
    return "\n".join(lines)


def chance_table(choices, items):
    hist = uniform(choices, items)
    lines = [
        "| Points | Number of plans | At least this many |",
        "| ---: | ---: | ---: |",
    ]
    for key in range(7):
        lines.append(f"| {key} | {hist[key]:,} | {draws_at_least(hist, key):,} |")
    return "\n".join(lines)
