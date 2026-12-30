"""Descriptive counts for two release histories. A weight is a reading choice."""

from collections import Counter
from dataclasses import replace
from fractions import Fraction as F
from itertools import chain, product
from math import comb

from editions import CALLS, PROJECTS, require

SCORE = {"R": 1, "A": -1, "S": 0, "X": 0}
FILTERS = {
    "All": lambda i: True,
    "Topic hits": lambda i: bool(i.tags),
    "Repairs": lambda i: i.repair,
}


def reference_groups(group):
    """Merge shared numeric mentions transitively, only inside one release."""
    parts = []
    for item in group:
        refs, members = set(item.refs), [item]
        keep = []
        for keys, items in parts:
            if keys & refs:
                refs |= keys
                members.extend(items)
            else:
                keep.append((keys, items))
        parts = keep + [(refs, members)]
    return [members for _, members in parts]


def counts(groups, keep):
    return Counter(i.test for i in chain.from_iterable(groups.values()) if keep(i))


def presence(groups):
    return Counter(test for group in groups for test in set(i.test for i in group))


def equal_weights(groups):
    per_game = Counter(k[0] for k in groups)
    require(set(per_game) == set(PROJECTS), "Both projects must be represented")
    return {k: F(1, len(per_game) * per_game[k[0]] * len(g)) for k, g in groups.items()}


def pool_weights(groups):
    return dict.fromkeys(groups, F(1, sum(map(len, groups.values()))))


def margin(groups, keep, weights):
    """Both extreme margins are attainable since every item has a fixed positive weight."""
    require(sum(weights[k] * len(g) for k, g in groups.items()) == 1, "Weight sum")
    point = low = high = F()
    for k, group in groups.items():
        for i in group:
            if keep(i):
                v = SCORE[i.test] * weights[k]
                alt = SCORE.get(i.alternative, SCORE[i.test]) * weights[k]
                point += v
                low += min(v, alt)
                high += max(v, alt)
    return point, low, high


def pairs(groups):
    for left, right in product(*[[k for k in groups if k[0] == p] for p in PROJECTS]):
        two = {left: groups[left], right: groups[right]}
        yield left, right, margin(two, FILTERS["All"], equal_weights(two))[0]


def editions_in(year, catalog, groups):
    return {k: g for k, g in groups.items() if catalog[k].year == year}


def lists_by_size(group):
    """Number of equally sized subsets for each possible pair of R and A counts."""
    r = sum(i.test == "R" for i in group)
    a = sum(i.test == "A" for i in group)
    other = len(group) - r - a
    budget = sum(bool(i.tags) for i in group)
    out = Counter()
    for x, y in product(range(r + 1), range(a + 1)):
        z = budget - x - y
        if 0 <= z <= other:
            out[x, y] = comb(r, x) * comb(a, y) * comb(other, z)
    return out


def matched(groups):
    ways = Counter({(0, 0): 1})
    for group in groups.values():
        choices = lists_by_size(group)
        joint = Counter()
        for (r, a), left in ways.items():
            for (x, y), right in choices.items():
                joint[r + x, a + y] += left * right
        ways = joint
    found = counts(groups, FILTERS["Topic hits"])
    useful = found["R"] + found["A"]
    total = sum(ways.values())

    def mean(value):
        return F(sum(n * value(r, a) for (r, a), n in ways.items()), total)

    return (
        total,
        useful,
        mean(lambda r, a: r + a),
        mean(lambda r, a: r + a >= useful),
        mean(lambda r, a: r > a),
        mean(lambda r, a: r == a),
        mean(lambda r, a: r < a),
    )


def table_count(c):
    return " | ".join(str(c[v]) for v in CALLS)


def percentage(v):
    return f"{float(100 * v):+.2f}".replace("-", "−") if v else "0.00"


def interval(m):
    point, low, high = map(percentage, m)
    return f"{point} ({low} to {high})"


def swap_summary(catalog, groups, keys):
    """Try the recorded alternatives without editing the published calls."""
    options = {f"{k}.{i.line}": i for k, g in groups.items() for i in g if i.alternative != "-"}
    require(len(set(keys)) == len(keys), "Repeated choice")
    for key in keys:
        require(key in options, f"No recorded alternative for {key}")
    changed = {options[k] for k in keys}
    years = sorted({catalog[i.release].year for i in changed})
    trial = {
        k: [replace(i, test=i.alternative, alternative=i.test) if i in changed else i for i in g]
        for k, g in groups.items()
    }
    out = ["Alternative calls  " + " ".join(keys)]
    out.append("Year  Reading     R/A      Linked R/A   Topic R/A   Equal weight R-A (points)")
    for year in years:
        for label, source in (("Recorded", groups), ("Trial", trial)):
            data = editions_in(year, catalog, source)
            shared = presence(chain.from_iterable(map(reference_groups, data.values())))
            votes = [counts(data, FILTERS["All"]), shared, counts(data, FILTERS["Topic hits"])]
            raw, linked, matched = [f"{c['R']}/{c['A']}" for c in votes]
            rate = margin(data, FILTERS["All"], equal_weights(data))[0]
            out.append(
                f"{year}  {label:<12}{raw:<9}{linked:<13}{matched:<12}{float(100 * rate):+.2f}"
            )
    return "\n".join(out)


def report(catalog, items):
    out = [
        "# Readouts minus controls",
        "",
        "One reading per [item](items.tsv). R checks a report, A an action, S a scene or sound, "
        "X another question or too little detail. Hits and repairs overlap all four categories. "
        "A flag records an alternative reading. [Method](plan.md) · [Sources](reading.md)",
        "",
        "| Release | Items | R | A | S | X | Hits | Repairs | Flags |",
        "| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |",
    ]
    for key, group in items.items():
        c = counts({key: group}, FILTERS["All"])
        out.append(
            f"| [{key}]({catalog[key].url}) | {len(group)} | {table_count(c)} | "
            f"{sum(bool(i.tags) for i in group)} | {sum(i.repair for i in group)} | "
            f"{sum(i.alternative != '-' for i in group)} |"
        )
    out.extend(
        [
            "",
            "Margins below are **percentage points of all items** using two weightings. A positive "
            "margin favors R. Each interval gives the extremes available by changing flagged calls. "
            "These are sensitivity checks on the readings, with no sampling model.",
        ]
    )
    for year in (2024, 2023):
        groups = editions_in(year, catalog, items)
        out.extend(
            [
                "",
                f"## {year}",
                "",
                "| Read | Kept | R | A | S | X | Pooled | Equal projects and releases |",
                "| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |",
            ]
        )
        for label, keep in FILTERS.items():
            c = counts(groups, keep)
            a = margin(groups, keep, pool_weights(groups))
            b = margin(groups, keep, equal_weights(groups))
            out.append(
                f"| {label} | {sum(c.values())} | {table_count(c)} | "
                f"{interval(a)} | {interval(b)} |"
            )
        units = list(chain.from_iterable(map(reference_groups, groups.values())))
        out.extend(
            [
                "",
                "Count each category at most once per unit. A unit can contribute to several columns.",
                "",
                "| Unit | Units | R | A | S | X |",
                "| --- | ---: | ---: | ---: | ---: | ---: |",
                f"| Shared reference or singleton | {len(units)} | {table_count(presence(units))} |",
                f"| Release | {len(groups)} | {table_count(presence(groups.values()))} |",
                "",
                "Choose one release from each project. Average their two all-item margins.",
                "",
                "| 2D | 3D | Margin in points |",
                "| --- | --- | ---: |",
            ]
        )
        for a, b, v in pairs(groups):
            out.append(f"| {a} | {b} | {percentage(v)} |")
    out.extend(
        [
            "",
            "## Same reading budget",
            "",
            "Exploratory check added after seeing the topic counts. Give every subset with the "
            "same number of items per release as the topic hits equal weight. Compare R and A counts "
            "in the pooled list. At least as many means R plus A reaches the topic list's total.",
            "",
            "| Year | Lists | Topic R + A | Mean R + A | At least as many | R leads | Tie | A leads |",
            "| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |",
        ]
    )
    for year in (2024, 2023):
        total, kept, mean, *rates = matched(editions_in(year, catalog, items))
        cells = " | ".join(f"{float(100 * rate):.2f}%" for rate in rates)
        out.append(f"| {year} | {total:,} | {kept} | {float(mean):.2f} | {cells} |")
    return "\n".join(out) + "\n"
