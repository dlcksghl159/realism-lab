"""Rank the same rivals for every anchor. No source wording or timings needed."""

import csv
from fractions import Fraction
from itertools import combinations
from math import comb
import sys

if __name__ == "__main__":
    # Set this before local imports to keep the command read-only.
    sys.dont_write_bytecode = True

from extract import HERE, FACTS, PAIRS, TRIANGLES, WINDOWS, ids
from runs import require

ROUTES = ("Neighbors", "Game tags", "All words", "Period", "Any row")
PRIMARY = 1200
Pair = dict[str, int]
Table = dict[str, dict[str, Pair]]


def rows(file, header, key_count):
    with (HERE / file).open(encoding="utf8") as f:
        data = csv.reader(f, delimiter="\t")
        require(next(data) == header, f"Unexpected columns in {file}")
        for row in data:
            require(len(row) == len(header), f"Unexpected width in {file}")
            values = dict(zip(header[key_count:], map(int, row[key_count:]), strict=True))
            require(min(values.values()) >= 0, "Negative count")
            yield tuple(row[:key_count]), values


def read() -> Table:
    keys = ids()
    facts = {k: row for (k,), row in rows("features.tsv", FACTS, 1)}
    require(list(facts) == keys and len(keys) >= 8, "Wrong anchor list")

    def size(k, kind):
        f = facts[k]
        return f["weight"] if kind == "word" else f["heading_tags"] + f["paper_tags"]

    table = {k: {} for k in keys}
    for pair, ((a, b), r) in zip(combinations(keys, 2), rows("pairs.tsv", PAIRS, 2), strict=True):
        require((a, b) == pair, "Missing, duplicate or misplaced pair")
        for kind in ("tag", "word"):
            shared, union = r[kind + "_both"], r[kind + "_either"]
            a_size, b_size = size(a, kind), size(b, kind)
            require(
                shared <= min(a_size, b_size) and a_size + b_size == shared + union,
                f"Impossible overlap at {pair}",
            )
        require(r["ratio_rank"] > 0 and r["full"] in (0, 1), f"Invalid pair at {pair}")
        require(not r["full"] or not any(r[f"at{w}"] for w in WINDOWS), "Full match scored")
        r["distance"] = abs(keys.index(a) - keys.index(b))
        table[a][b] = table[b][a] = r
    return table


def preference(r: Pair, route: str) -> Fraction:
    if route in ("Neighbors", "Period"):
        return Fraction(-r["distance" if route == "Neighbors" else "ratio_rank"])
    if route == "Any row":
        return Fraction()
    key = {"Game tags": "tag", "All words": "word"}[route]
    return Fraction(r[key + "_both"], r[key + "_either"] or 1)


def picks(rivals, route, budget):
    scores = {k: preference(pair, route) for k, pair in rivals.items()}
    cutoff = sorted(scores.values(), reverse=True)[budget - 1]
    earlier = tuple(k for k, x in scores.items() if x > cutoff)
    tied = tuple(k for k, x in scores.items() if x == cutoff)
    return earlier, tied, budget - len(earlier)


def credit(rivals, route, width, budget):
    """Expected hit under a uniform tie break, never more than one per anchor."""
    earlier, tied, draws = picks(rivals, route, budget)
    success = {k for k, p in rivals.items() if p[f"at{width}"]}
    if success.intersection(earlier):
        return Fraction(1)
    failures = len(set(tied) - success)
    return 1 - Fraction(comb(failures, draws), comb(len(tied), draws))


def totals(table, route, width, budget):
    credits = [credit(rivals, route, width, budget) for rivals in table.values()]
    return sum(credits), credits.count(1), len(credits) - credits.count(0)


def distinct(table, route):
    """Exploratory check. Count unique successes in n distinct pair reads."""
    pool = {(a, b): table[a][b] for a, b in combinations(table, 2)}
    earlier, tied, draws = picks(pool, route, len(table))
    hits = {pair for pair, record in pool.items() if record[f"at{PRIMARY}"]}
    already = len(hits.intersection(earlier))
    in_tie = len(hits.intersection(tied))
    least = max(0, draws - (len(tied) - in_tie))
    most = min(draws, in_tie)
    return already + Fraction(draws * in_tie, len(tied)), already + least, already + most


def omit_triangles(table):
    """Explore a stricter interpretation of two-state diagrams. Freeze text weights."""
    keys = [k for k in table if k not in TRIANGLES]
    out = {k: {} for k in keys}
    for a, b in combinations(keys, 2):
        d = abs(keys.index(a) - keys.index(b))
        out[a][b] = out[b][a] = dict(table[a][b], distance=d)
    return out


def ledger(table):
    out = [
        "# One rival for each entry",
        "",
        "[Article](README.md) · [Plan](plan.md) · [Transcription notes](reading.md) · "
        "[Counts by pair](pairs.tsv)",
        "",
        "A success means a pair with a shared glimpse and different full cycles. "
        "The Pairs column counts each successful link once. The ceiling is the number "
        "of anchors with any successful rival. Each can earn at most one point.",
        "",
        "Each route shows the exact total averaged over ties, then the minimum "
        "and maximum possible totals if each anchor can resolve ties separately. "
        "The first row is the planned comparison. Every row uses all anchors.",
        "",
        "| View | Picks | Pairs | Ceiling | " + " | ".join(ROUTES) + " |",
        "|" + " ---: |" * (len(ROUTES) + 4),
    ]
    cases = [(PRIMARY, 1)] + [(w, 1) for w in WINDOWS if w != PRIMARY] + [(PRIMARY, 2)]
    for width, budget in cases:
        degree = [sum(p[f"at{width}"] > 0 for p in rs.values()) for rs in table.values()]
        cells = [
            f"{width / 1000:.1f} s",
            str(budget),
            str(sum(degree) // 2),
            str(sum(k > 0 for k in degree)),
        ]
        for route in ROUTES:
            mean, low, high = totals(table, route, width, budget)
            cells.append(f"{mean} ({low}–{high})" if low != high else str(mean))
        out.append("| " + " | ".join(cells) + " |")
    out += [
        "",
        "## Each first choice at 1.2 seconds",
        "",
        "Bold IDs qualify. Multiple IDs in a choice column share the top rank. "
        "Game tags and Any row tie every rival in this table. The other methods "
        "can miss a printed neighbor or prefer an entry several classes away.",
        "",
        "| Anchor | All qualifying rivals | Neighbors | All words | Period |",
        "| --- | --- | --- | --- | --- |",
    ]
    for anchor, rivals in table.items():
        winners = [k for k, p in rivals.items() if p[f"at{PRIMARY}"]]
        cells = [anchor, ", ".join(winners) or "—"]
        for route in ("Neighbors", "All words", "Period"):
            _, tied, _ = picks(rivals, route, 1)
            cells.append(", ".join(f"**{k}**" if k in winners else k for k in tied))
        out.append("| " + " | ".join(cells) + " |")
    out += [
        "",
        "## What if two entries send us to the same pair?",
        "",
        "Exploratory check after seeing the first comparison. Rank all unordered pairs "
        "at once and inspect 13 different pairs at 1.2 s. This time a successful pair "
        "counts once even if each entry would have suggested the other. The budget "
        "can now be spent repeatedly on the same anchor.",
        "",
        "| Route | Average distinct hits | Fewest | Most |",
        "| --- | ---: | ---: | ---: |",
    ]
    for route in ROUTES:
        mean, low, high = distinct(table, route)
        out.append(f"| {route} | {mean} | {low} | {high} |")
    smaller = omit_triangles(table)
    out += [
        "",
        "## What if we set the triangular marks aside?",
        "",
        "Second exploratory check. Exclude 5.1, 5.2, 6.1 and 6.2 together. "
        "Recompute neighbors among the remaining nine entries, keeping the "
        "original word weights. Give each entry one rival at 1.2 s.",
        "",
        "| Route | Average hits | Fewest | Most |",
        "| --- | ---: | ---: | ---: |",
    ]
    for route in ROUTES:
        mean, low, high = totals(smaller, route, PRIMARY, 1)
        out.append(f"| {route} | {mean} | {low} | {high} |")
    return "\n".join(out) + "\n"


if __name__ == "__main__":
    sys.stdout.buffer.write(ledger(read()).encode("utf8"))
