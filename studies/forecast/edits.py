"""Post hoc robustness check. Count every subset of up to four marked alternatives."""

from collections import Counter
from functools import cache
from itertools import combinations

import choose as c


def local_counts(training, fixes, game, limit):
    early = [r for r in training if r["row"][0] == game]
    late = [r for r in fixes if r["row"][0] == game]

    # Only probes at either end of an edited row can change their evidence.
    # Recompute all three rankings for those probes before taking the common routine.
    hashes = {k: c.tiebreak(game, k) for k in c.PROBES}
    mentions = {k: [r for r in early if k in (r["probe"], r["other"])] for k in c.PROBES}
    baseline = {
        basis: {
            k: (-e.breadth, -e.count, -e.latest, hashes[k])
            for k, e in c.evidence(early, game, basis).items()
        }
        for basis in ("FC", *c.ROUTES)
    }

    @cache
    def ranking(k, affected_rows):
        kept = [r for r in mentions[k] if c.probe(r, r["row"] in affected_rows) == k]
        result = {}
        for basis in baseline:
            slots = [c.position(r)[1] for r in kept if c.kind(r["label"]) in basis]
            result[basis] = (-len(set(slots)), -len(slots), -max(slots, default=0), hashes[k])
        return result

    def select(edits, changed):
        scores = {basis: values.copy() for basis, values in baseline.items()}
        affected = {r[field] for r in edits for field in ("probe", "other")} - {"X"}
        for k in affected:
            touched = frozenset(r["row"] for r in mentions[k] if r["row"] in changed)
            for basis, rank in ranking(k, touched).items():
                scores[basis][k] = rank
        routine = sorted(c.PROBES, key=scores["FC"].get)[:2]
        pool = set(c.PROBES) - set(routine)
        return tuple(frozenset(sorted(pool, key=scores[basis].get)[:3]) for basis in c.ROUTES)

    def eligible(_, changed):
        return frozenset(c.probe(r, r["row"] in changed) for r in late)

    def group(rows, assign):
        # Subsets with the same coverage contribute the same margin. Keep their multiplicities.
        counts = Counter()
        uncertain = [r for r in rows if r["other"] != "."]
        for n in range(limit + 1):
            for edits in combinations(uncertain, n):
                counts[n, assign(edits, {r["row"] for r in edits})] += 1
        return counts

    plans = group(early, select)
    outcomes = group(late, eligible)
    result = Counter()
    for (i, (repair, change)), a in plans.items():
        for (j, hits), b in outcomes.items():
            if i + j <= limit:
                result[i + j, len(change & hits) - len(repair & hits)] += a * b
    return result


def margins(training, fixes, limit=4):
    park, field = (local_counts(training, fixes, g, limit) for g in c.GAMES)
    result = Counter()
    for (i, a), x in park.items():
        for (j, b), y in field.items():
            if i + j <= limit:
                result[i + j, a + b] += x * y
    return result


def table(counts):
    lines = [
        "| Switched rows | Repairs win | Tie | Changes win | Total subsets |",
        "| ---: | ---: | ---: | ---: | ---: |",
    ]
    for n in range(max(i for i, _ in counts) + 1):
        values = {d: c for (i, d), c in counts.items() if i == n}
        wins = sum(x for d, x in values.items() if d < 0)
        losses = sum(x for d, x in values.items() if d > 0)
        cells = [n, wins, values.get(0, 0), losses, sum(values.values())]
        lines.append("| " + " | ".join(f"{v:,}" for v in cells) + " |")
    return "\n".join(lines)
