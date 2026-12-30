"""Exact coupling for adding one query without reordering any shared IDs."""

from collections import Counter
from fractions import Fraction
from itertools import permutations
from math import comb, factorial

from screen import BASE, OUTCOMES, PASS, allocations, lottery, need, render_table


def bins(sequence):
    counts = Counter(sequence)
    need(not set(counts).difference(OUTCOMES), f"Use one of {OUTCOMES} per ID")
    return tuple(counts[key] for key in OUTCOMES)


def decide(a, b):
    counts = [x + y for x, y in zip(a[:-1], b[:-1])]
    winner = max(counts)
    return PASS if winner < 2 or counts.count(winner) > 1 else OUTCOMES[counts.index(winner)]


def joint(base, extra):
    """Order the union once, then read up to the fourth match for each query."""
    for counts in (base, extra):
        need(len(counts) == len(OUTCOMES), "Use bins() on each group")
        need(all(isinstance(n, int) and n >= 0 for n in counts), "Expected nonnegative counts")
    m, n = sum(base), sum(extra)
    need(m >= 4, "The reference search must fill four slots")
    out = Counter()
    for j in range(max(0, 4 - n), 5):
        denom = comb(m + n, 4) * comb(m - j, 4 - j)
        counts = Counter()
        for kept, ways in allocations(base, j):
            rest = tuple(x - y for x, y in zip(base, kept))
            for past, original in allocations(rest, 4 - j):
                for new, added in allocations(extra, 4 - j):
                    counts[decide(kept, past), decide(kept, new)] += ways * original * added
        for pair, count in counts.items():
            out[pair] += Fraction(count, denom)

    need(sum(out.values()) == 1, "Missing orders")
    union = tuple(x + y for x, y in zip(base, extra))
    for i, group in enumerate((base, union)):
        total, _, choices = lottery(group, 4)
        for key, count in zip(OUTCOMES, choices):
            part = sum(value for pair, value in out.items() if pair[i] == key)
            need(part == Fraction(count, total), "Marginal disagrees")
    return out


def verify_joint():
    def pick(group):
        votes = Counter(c for c in group[:4] if c != PASS)
        wins = [c for c in votes if votes[c] >= 2 and votes[c] == max(votes.values())]
        return wins[0] if len(wins) == 1 else PASS

    for a, b in (("PPR-", "MM"), ("PPMM", "P"), ("PMDPR", ""), ("PPRRD", "DD")):
        orders = Counter()
        for ordering in permutations(enumerate(a + b)):
            before = pick([c for j, c in ordering if j < len(a)])
            after = pick([c for j, c in ordering])
            orders[before, after] += 1
        exact = {k: Fraction(n, factorial(len(a + b))) for k, n in orders.items()}
        need(joint(bins(a), bins(b)) == exact, "Paired order disagrees")


def transitions(matches):
    verify_joint()
    keys, *rows = [line.split("\t") for line in matches.splitlines()]
    entries = [dict(zip(keys, row)) for row in rows]

    def mask(word):
        return {r["id"] for r in entries if r[word] != PASS}

    labels = {r["id"]: r["action"] if r["action"].isupper() else PASS for r in entries}
    base = mask(BASE)
    main = bins(labels[k] for k in base)
    table = [["word", "before", *("after_" + c for c in OUTCOMES[:-1]), "after_defer"]]
    summary = [["word", "new_ids", "different_set_pct", "advance_pct", "lose_pct", "switch_pct"]]
    for query in keys[4:]:
        new = mask(query) - base
        paired = joint(main, bins(labels[k] for k in new))
        changed = 1 - Fraction(comb(len(base), 4), comb(len(base) + len(new), 4))
        advanced = lost = switched = Fraction()
        for (p, q), probability in paired.items():
            if p == q:
                continue
            if p == PASS:
                advanced += probability
            elif q == PASS:
                lost += probability
            else:
                switched += probability
        need(advanced + lost + switched <= changed, "Decision changed on identical IDs")
        if query == BASE:
            need(changed == 0, "Duplicate produced a different reading")
        for p in OUTCOMES:
            table.append([query, p, *(paired[p, q] for q in OUTCOMES)])
        pcs = [f"{100 * float(f):.4f}" for f in (changed, advanced, lost, switched)]
        summary.append([query, len(new), *pcs])
    return {"paired.tsv": render_table(table), "changes.tsv": render_table(summary)}
