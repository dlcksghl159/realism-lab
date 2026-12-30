"""Which two diagonals should a game test first? All switches and reports are invented."""

from collections import Counter, defaultdict
from fractions import Fraction
from itertools import combinations, permutations

KEYS = "MNSWEXY"
DIAGONALS = ("NW", "NE", "SW", "SE")
BITS = (8, 4, 2, 1)
PAIRS = tuple(a + b for a, b in combinations(BITS, 2))
RULES = ("reported", "silent", "any")
OUTCOMES = ("correct", "reversal", "unsupported", "missed", "tied")


def passes(cells, columns):
    rows = {i // columns for i in cells}
    cols = {i % columns for i in cells}
    return (len(rows), len(cols)) != (2, 2)


def signature(keys, columns):
    place = dict(zip(KEYS, keys, strict=True))
    return tuple(
        sum(
            bit
            for bit, pair in zip(BITS, DIAGONALS, strict=True)
            if passes([place[k] for k in pair + action], columns)
        )
        for action in "MXY"
    )


def enumerate_reports(columns):
    """Group all placements by their three four-bit reports. Keep the earliest placement."""
    cells = range(3 * columns)
    reports = {p: passes(p, columns) for p in permutations(cells, 3)}
    counts, first = Counter(), {}
    for n, s, w, e, x, y in permutations(cells[1:], 6):
        observation = tuple(
            8 * reports[n, w, key]
            + 4 * reports[n, e, key]
            + 2 * reports[s, w, key]
            + reports[s, e, key]
            for key in (0, x, y)
        )
        counts[observation] += 1
        first.setdefault(observation, (0, n, s, w, e, x, y))
    return counts, first


def trace(placement, columns, pair, action, order="last", policy="matrix", attempt=True):
    """Record changes reaching the engine and action starts. Step numbers are ordering only."""
    place = dict(zip(KEYS, placement, strict=True))
    sequence = pair + action if order == "last" else action + pair
    raw, reported, overlay = [], [], []
    down = ""
    current = frozenset()
    for step, key in enumerate(sequence + sequence[::-1], 1):
        if not attempt and key == action:
            continue
        down = down + key if step <= 3 else down[:-1]
        raw.append((step, down))
        ambiguous = len(down) == 3 and not passes([place[k] for k in down], columns)
        block = policy == "limit" or (policy == "matrix" and ambiguous)
        held = frozenset(down[:2] if block else down)
        if held != current:
            reported.append((step, "".join(sorted(held))))
        if action in held and action not in current:
            overlay.append(step)
        current = held
    return raw, reported, overlay


def selections(m, rule):
    scores = [(m & q).bit_count() for q in PAIRS]
    if rule == "any":
        return PAIRS
    wanted = max(scores) if rule == "reported" else min(scores)
    return tuple(q for q, z in zip(PAIRS, scores, strict=True) if z == wanted)


def delta(x, y, q=15):
    return (x & q).bit_count() - (y & q).bit_count()


def outcome(part, full):
    if not part:
        return "missed" if full else "tied"
    if not full:
        return "unsupported"
    return "correct" if part * full > 0 else "reversal"


def groups(counts, rule):
    """All reports indistinguishable after two diagonals in the two-report subset."""
    table = defaultdict(Counter)
    for (m, x, y), n in counts.items():
        if m.bit_count() != 2:
            continue
        q = selections(m, rule)[0] if rule != "base" else 0
        score = delta(x, y)
        sign = (score > 0) - (score < 0)
        table[m, x & q, y & q][sign] += n
    return table


def example(counts, first):
    for want_early, rule in [
        (True, "reported"),
        (True, "silent"),
        (False, "reported"),
        (False, "silent"),
        (False, "base"),
    ]:
        possibilities = groups(counts, rule)
        for (m, a, b), totals in sorted(possibilities.items()):
            if bool(delta(a, b)) != want_early or not (totals[1] and totals[-1]):
                continue
            q = selections(m, rule)[0] if rule != "base" else 0
            witnesses = []
            for sign in (1, -1):
                witnesses.append(
                    min(
                        (p, x, y)
                        for (k, x, y), p in first.items()
                        if k == m and x & q == a and y & q == b and sign * delta(x, y) > 0
                    )
                )
            return rule, q, m, witnesses
    return None


def shortlists(counts):
    """Compute exact counts. One placement has total weight one, even under ties."""
    for subset in ("split", "all"):
        for rule in RULES:
            tally = Counter()
            for (m, x, y), n in counts.items():
                if subset == "split" and m.bit_count() != 2:
                    continue
                choices = selections(m, rule)
                for q in choices:
                    weight = Fraction(n, len(choices))
                    tally[outcome(delta(x, y, q), delta(x, y))] += weight
                    for bit in BITS:
                        if bit & q:
                            continue
                        margin = delta(x, y, q | bit)
                        if abs(margin) > 1:
                            if margin * delta(x, y) <= 0:
                                raise ValueError("Invalid early decision")
                            tally["certified"] += weight / 2
            yield subset, rule, tally


def tsv(rows):
    return "".join("\t".join(map(str, row)) + "\n" for row in rows)


def results(counts):
    rows = [["set", "first", "layouts", *OUTCOMES, "certified_after_three"]]
    for subset, rule, tally in shortlists(counts):
        values = [tally[k] for k in OUTCOMES]
        rows.append((subset, rule, sum(values), *values, tally["certified"]))
    return tsv(rows)


def ambiguity(counts):
    rows = [["first", "M", "X_tested", "Y_tested", "X_wins", "tie", "Y_wins"]]
    for rule in ("base", "reported", "silent"):
        for (m, x, y), totals in sorted(groups(counts, rule).items()):
            q = 0 if rule == "base" else selections(m, rule)[0]

            def seen(v):
                return "".join(str(int(bool(bit & v))) if bit & q else "." for bit in BITS)

            rows.append((rule, f"{m:04b}", seen(x), seen(y), totals[1], totals[0], totals[-1]))
    return tsv(rows)
