"""Independent connectivity, priority and intervention checks for the two keyboard grids."""

from collections import Counter, defaultdict
from functools import cache
from itertools import combinations, permutations, product
from math import comb, perm

import study


def require(ok, why):
    if not ok:
        raise ValueError(why)


def scan(pressed, width):
    """Read the row wires reachable from each column through closed contacts."""
    graph = defaultdict(set)
    for k in pressed:
        row, col = divmod(k, width)
        graph[row].add(3 + col)
        graph[3 + col].add(row)
    report = []
    for col in range(3, 3 + width):
        visited = set()
        pending = [col]
        while pending:
            node = pending.pop()
            visited.add(node)
            pending.extend(graph[node] - visited)
        report.append(tuple(sorted(visited.intersection(range(3)))))
    return tuple(report)


def distinguish(width):
    """Count compatible switch states rather than testing for a rectangle."""
    cells = range(3 * width)
    for k in (1, 2):
        require(
            len({scan(c, width) for c in combinations(cells, k)}) == comb(len(cells), k),
            "Single or pair ambiguous",
        )
    triples = {c: scan(c, width) for c in combinations(cells, 3)}
    frequency = Counter(triples.values())
    fours = {scan(c, width) for c in combinations(cells, 4)}
    for pattern, number in frequency.items():
        require(number in (1, 4) and (pattern in fours) == (number == 4), "Unexpected ambiguity")
    return {c: frequency[p] == 1 for c, p in triples.items()}


def population(width):
    """Choose direction switches, then count candidate masks with and without replacement."""
    unique = distinguish(width)
    counts = Counter()
    pool = set(range(1, 3 * width))
    for n, s, w, e in permutations(pool, 4):

        def record(action):
            bits = [unique[tuple(sorted((u, v, action)))] for u in (n, s) for v in (w, e)]
            return int("".join(str(int(b)) for b in bits), 2)

        m = record(0)
        frequency = Counter(record(k) for k in pool - {n, s, w, e})
        for a, b in product(frequency, repeat=2):
            pairs = frequency[a] * (frequency[b] - (a == b))
            if pairs:
                counts[m, a, b] += pairs
    require(sum(counts.values()) == perm(3 * width - 1, 6), "Placement count")
    return counts


@cache
def ranked(mask, rule):
    """Try all 24 tie orders. Ignore the ranking for the third check."""
    choices = Counter()
    for order in permutations(range(4)):
        if rule != "any":
            order = sorted(order, key=lambda i: mask[i], reverse=rule == "reported")
        choices[tuple(sorted(order[:2]))] += 1
    return choices


def independently_score(counts):
    """Check sign agreement with raw strings, grouping observationally identical layouts."""
    tables = defaultdict(Counter)
    classes = defaultdict(lambda: defaultdict(Counter))
    for key, n in counts.items():
        m, x, y = [f"{v:04b}" for v in key]
        split = m.count("1") == 2
        gains = [int(a) - int(b) for a, b in zip(x, y, strict=True)]
        full = sum(gains)
        sign = int(full > 0) - int(full < 0)
        if split:
            classes["base"][key[0], 0, 0][sign] += n
        for rule in ("reported", "silent", "any"):
            for test, ways in ranked(m, rule).items():
                points = sum(gains[i] for i in test)
                if split and rule != "any":
                    code = tuple(
                        int("".join(v[i] if i in test else "0" for i in range(4)), 2)
                        for v in (x, y)
                    )
                    classes[rule][(key[0], *code)][sign] += n
                if not sign:
                    status = "tied" if points == 0 else "unsupported"
                elif not points:
                    status = "missed"
                else:
                    status = "correct" if sign * points > 0 else "reversal"
                certified = 0
                for i in set(range(4)) - set(test):
                    # Vary the last outcome through loss, tie and gain.
                    possible = {points + gains[i] + tail for tail in (-1, 0, 1)}
                    if all(v > 0 for v in possible) or all(v < 0 for v in possible):
                        certified += 1
                        require(full in possible and sign != 0, "Wrong early stop")
                for subset in ("all", "split") if split else ("all",):
                    tables[subset, rule][status] += ways * n * 2
                    tables[subset, rule]["certified"] += ways * n * certified
    for subset, rule, tally in study.shortlists(counts):
        require(
            tables[subset, rule] == Counter({k: 48 * v for k, v in tally.items()}),
            "Order weighting",
        )
    for rule, records in classes.items():
        require(records == study.groups(counts, rule), "Different observation classes")


def traces(width, first):
    """One physical script per distinct complete report, in both key orders."""
    for masks, p in first.items():
        for action, mask in zip("MXY", masks, strict=True):
            for diagonal, bit in zip(study.DIAGONALS, study.BITS, strict=True):
                ok = bool(mask & bit)
                raw, held, starts = study.trace(p, width, diagonal, action)
                nominal, without, missing = study.trace(p, width, diagonal, action, attempt=False)
                require(len(raw) == 6 and len(nominal) == 4, "Roster")
                require(
                    (held == without and starts == missing) == (not ok),
                    "Suppressed input distinguishable",
                )
                require(
                    bool(starts) == ok and max(len(v) for t, v in held) == 2 + ok,
                    "Wrong last input",
                )
                _, lead, seen = study.trace(p, width, diagonal, action, order="first")
                require(
                    seen == [1] and max(len(v) for t, v in lead) == 2 + ok,
                    "Wrong action-first result",
                )
                require(lead[-1][1] == held[-1][1] == "", "Stuck switch")
    p = next(iter(first.values()))
    for policy, target in (("all", True), ("limit", False)):
        for pair, key in product(study.DIAGONALS, "MXY"):
            _, held, start = study.trace(p, width, pair, key, policy=policy)
            require(
                bool(start) == target and max(len(v) for t, v in held) == 2 + target,
                "Device control",
            )


def followup(width, counts):
    """Sensitivity checks chosen after the first comparison."""
    for part in ("shared", "opposite", "split", "distinct"):
        freq = Counter(
            {
                key: 1 if part == "distinct" else weight
                for key, weight in counts.items()
                if key[0].bit_count() == 2
                and (part in ("split", "distinct") or (key[0] in (6, 9)) == (part == "opposite"))
            }
        )
        total = sum(freq.values())
        for action in ("replace", "add"):
            records = Counter()
            for (m, x, y), number in freq.items():
                if action == "add":
                    x |= m
                    y |= m
                    require(
                        study.delta(x, y, 15 ^ m) == study.delta(x, y),
                        "Complement did not settle fallback",
                    )
                records[m, x, y] += number
            coverage = sum(n for (_, x, y), n in records.items() if x == 15 or y == 15)
            for rule in ("reported", "silent"):
                scores = Counter()
                for (m, x, y), n in records.items():
                    q = m if rule == "reported" else 15 ^ m
                    scores[study.outcome(study.delta(x, y, q), study.delta(x, y))] += n
                yield (
                    width,
                    part,
                    total,
                    action,
                    coverage,
                    rule,
                    *(scores[x] for x in study.OUTCOMES),
                )


def extra(grids):
    header = ("columns", "cases", "n", "change", "any_full", "first", *study.OUTCOMES)
    return study.tsv([header, *[row for w, c in grids.items() for row in followup(w, c)]])
