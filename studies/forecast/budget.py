"""Vary the budget and test the portable tool against individual candidate orders."""

import argparse
import csv
from collections import Counter, defaultdict
from fractions import Fraction as Q
from hashlib import sha256
from io import StringIO
from itertools import combinations, permutations
from math import factorial
from pathlib import Path
import sys

HERE = Path(__file__).resolve().parent
TOOLS = HERE.parents[1] / "skills/realism-lab/scripts"
sys.path.insert(0, str(TOOLS))
import shortlist as audit  # noqa: E402

GAMES = {"R": "OpenRCT2", "W": "Warzone 2100"}


def require(test, message):
    if not test:
        raise ValueError(message)


def table(name):
    with (HERE / (name + ".tsv")).open(encoding="utf8", newline="") as source:
        return list(csv.DictReader(source, delimiter="\t", strict=True))


def scores():
    """Recode earlier evidence without importing the original selector."""
    menu = {row["id"]: row["short"] for row in table("probes")}
    evidence = defaultdict(list)
    for row in table("training"):
        code, slot = row["row"][:2]
        route = "a" if row["label"] == "Fix" else "b"
        require(row["label"] in ("Fix", "Improved", "Change", "Feature", "Add"), row)
        if row["probe"] in menu:
            for method in [route, "both"]:
                evidence[code, method, row["probe"]].append(int(slot))

    def vector(key):
        times = evidence[key]
        return len(set(times)), len(times), max(times, default=0)

    ranked = {}
    for code, game in GAMES.items():
        both = {k: vector((code, "both", k)) for k in menu}
        order = sorted(menu, key=both.get, reverse=True)
        require(both[order[1]] != both[order[2]], "Check routine ties")
        routine = {"R": {"M", "F"}, "W": {"C", "M"}}
        require(set(order[:2]) == routine[code], "Check routine")
        for key in menu:
            if key in routine[code]:
                continue
            a, b = (vector((code, m, key)) for m in ("a", "b"))
            rank = sha256(f"2025-01-01/{code}/{key}".encode()).digest()
            ranked[game, menu[key]] = (a, b, rank)
    return ranked


def later():
    names = {row["id"]: row["short"] for row in table("probes")}
    return {
        (GAMES[row["row"][0]], names[row["probe"]])
        for row in table("outcomes")
        if row["label"] == "Fix" and row["prior"] == "." and row["probe"] in names
    }


def tab(rows):
    return "".join("\t".join(map(str, row)) + "\n" for row in rows)


def plan_text(ranked, slots):
    rows = [("pool", "probe", "slots", "a", "b")]
    for (game, name), (a, b, _) in ranked.items():
        rows.append((game, name, slots, ",".join(map(str, a)), ",".join(map(str, b))))
    return tab(rows)


def hits_text(ranked, hits):
    return tab(
        [("pool", "probe", "hit")]
        + [(game, name, int((game, name) in hits)) for game, name in ranked]
    )


def ordered_boundary(keys, column, slots):
    """Return bitsets for compulsory names and names tied across the cut."""
    ordered = sorted(range(len(keys)), key=lambda i: column[keys[i]], reverse=True)
    first = last = slots - 1
    while first and column[keys[ordered[first - 1]]] == column[keys[ordered[first]]]:
        first -= 1
    while (
        last + 1 < len(keys)
        and column[keys[ordered[last + 1]]] == column[keys[ordered[last]]]
    ):
        last += 1
    if last + 1 == slots:
        first = slots
    fixed = sum(1 << i for i in ordered[:first])
    tied = sum(1 << i for i in ordered[first : last + 1])
    return fixed, tied, slots - first


def replay(keys, cols, slots, positives):
    """Reference DP. Extend every possible prefix by one named item."""
    (fa, a, na), (fb, b, nb) = [ordered_boundary(keys, col, slots) for col in cols]
    width = a | b
    hits = sum(1 << i for i, key in enumerate(keys) if key in positives)
    fixed = (hits & fb).bit_count() - (hits & fa).bit_count()
    layer = {0: Counter({fixed: 1})}
    for _ in range(width.bit_count()):
        following = defaultdict(Counter)
        for prefix, counts in layer.items():
            eligible = width ^ prefix
            need_a = (prefix & a).bit_count() < na
            need_b = (prefix & b).bit_count() < nb
            while eligible:
                bit = eligible & -eligible
                eligible -= bit
                gain = int(need_b and bool(b & bit)) - int(need_a and bool(a & bit))
                if not bit & hits:
                    gain = 0
                target = following[prefix | bit]
                for total, ways in counts.items():
                    target[total + gain] += ways
        layer = following
    hist = layer[width]
    require(sum(hist.values()) == factorial(width.bit_count()), "Missing order")
    return hist


def unpaired(keys, column, slots, hits):
    best = None
    result = Counter()
    for row in combinations(keys, slots):
        vector = sorted((column[k] for k in row), reverse=True)
        if best is None or vector > best:
            best = vector
            result.clear()
        if vector == best:
            result[len(hits.intersection(row))] += 1
    return result


def cross(first, second):
    result = Counter()
    for i, x in first.items():
        for j, y in second.items():
            result[i + j] += x * y
    return result


def known_order(ranked, keys, slots, m, hits):
    order = sorted(keys, key=lambda k: ranked[k][2])
    order.sort(key=lambda k: ranked[k][m], reverse=True)
    codes = {row["short"]: row["id"] for row in table("probes")}
    return "".join(codes[key[1]] for key in order[:slots]), len(
        hits.intersection(order[:slots])
    )


def distribution(hist):
    return {k: Q(c, sum(hist.values())) for k, c in hist.items()}


def expectation(hist):
    return sum(k * frequency for k, frequency in distribution(hist).items())


def chances(hist):
    masses = distribution(hist)
    return [
        sum(p for key, p in masses.items() if (key > 0) - (key < 0) == sign)
        for sign in (-1, 0, 1)
    ]


def report(ranked, hits, label_text):
    rows = [
        (
            "slots",
            "picks_a",
            "picks_b",
            "locked_a",
            "locked_b",
            "mean_a",
            "mean_b",
            "unranked",
            "pairs",
            "independent_a",
            "independent_tie",
            "independent_b",
            "shared_a",
            "shared_tie",
            "shared_b",
            "independent_range",
            "shared_range",
        )
    ]
    details = [("slots", "b_minus_a", "pairs", "independent", "shared")]
    for slots in range(1, 15):
        left = right = together = Counter({0: 1})
        fixed = [[], []]
        totals = [0, 0]
        for game in GAMES.values():
            keys = [key for key in ranked if key[0] == game]
            cols = [{k: ranked[k][m] for k in keys} for m in range(2)]
            for m in range(2):
                names, n = known_order(ranked, keys, slots, m, hits)
                fixed[m].append(names)
                totals[m] += n
            left = cross(left, unpaired(keys, cols[0], slots, hits))
            right = cross(right, unpaired(keys, cols[1], slots, hits))
            together = cross(together, replay(keys, cols, slots, hits))
        diff = cross({-k: n for k, n in left.items()}, right)
        plan = audit.read_plan(StringIO(plan_text(ranked, slots)))
        labels = audit.read_hits(StringIO(label_text), plan)
        out = audit.audit(plan, labels, shared=True)
        for key, ref in (("independent", diff), ("shared", together)):
            observed = {int(k): Q(x) for k, x in out[key + "_probabilities"].items()}
            require(observed == distribution(ref), f"{key} at {slots}")
        pairs = sum(diff.values())
        base = Q(len(hits) * slots, 14)
        require(pairs == out["independent_pairs"], slots)
        require(
            out["mean_hits"]
            == dict(
                a=str(expectation(left)), b=str(expectation(right)), unranked=str(base)
            ),
            slots,
        )
        if slots == 3:
            require(totals == [1, 3], "Historical choices")
            require(diff == {-1: 858, 0: 1950, 1: 754, 2: 78}, "Independent ties")
        rows.append(
            (
                slots,
                "/".join(fixed[0]),
                "/".join(fixed[1]),
                *totals,
                expectation(left),
                expectation(right),
                base,
                pairs,
                *chances(diff),
                *chances(together),
                f"{min(diff)}..{max(diff)}",
                f"{min(together)}..{max(together)}",
            )
        )
        for delta in sorted(diff):
            details.append(
                (
                    slots,
                    delta,
                    diff[delta],
                    Q(diff[delta], pairs),
                    Q(together[delta], sum(together.values())),
                )
            )
    return tab(rows), tab(details)


def constructed():
    # A synthetic example found in a search. Every order is small enough to try.
    keys = "ABCDEFGHI"
    hits = set("CDI")
    a = audit.top(dict.fromkeys(keys, 1), 2)
    b = audit.top({k: int(k not in "BGI") for k in keys}, 2)
    shared = audit.common(a, b, hits)
    exact = Counter()
    for order in permutations(keys):
        x = len(hits.intersection(order[:2]))
        y = len(hits.intersection([k for k in order if k not in "BGI"][:2]))
        exact[y - x] += 1
    require(shared == exact == {-1: 48384, 0: 266784, 1: 47040, 2: 672}, exact)
    independent = audit.difference(audit.score(a, hits), audit.score(b, hits))
    require(independent == {-2: 18, -1: 132, 0: 237, 1: 138, 2: 15}, independent)


def main(write=False):
    ranked = scores()
    outcomes = later()
    require(len(outcomes) == 6 and outcomes <= set(ranked), "Held outcomes")
    labels = hits_text(ranked, outcomes)
    summary, hist = report(ranked, outcomes, labels)
    constructed()
    from figure import budget

    paths = {
        HERE / "budget.svg": budget(summary),
        TOOLS / "shortlist.tsv": plan_text(ranked, 3),
        TOOLS / "shortlist-hits.tsv": labels,
        HERE / "budget.tsv": summary,
        HERE / "margins.tsv": hist,
    }
    for path, text in paths.items():
        if write:
            path.write_bytes(text.encode())
        require(path.read_text(encoding="utf8") == text, path.name)
    print(
        "Checked both tie policies at 14 budgets and 362,880 orders of a constructed case."
    )


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--write", action="store_true", help="Refresh derived tables and diagram"
    )
    main(parser.parse_args().write)
