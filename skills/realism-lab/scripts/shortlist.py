"""Audit the tied priorities in two small research plans.

Supply scores before looking at outcomes. Optionally compare against binary
outcomes in a separate file. Standard library only. Nothing is written.
"""

import argparse
from collections import Counter
import csv
from dataclasses import dataclass
from fractions import Fraction
import json
from math import comb, factorial
from pathlib import Path
import re
import sys


@dataclass(frozen=True)
class Pick:
    fixed: tuple[str, ...]
    tied: tuple[str, ...]
    take: int

    def describe(self):
        return {
            "fixed": self.fixed,
            "tied": self.tied,
            "take": self.take,
            "lists": comb(len(self.tied), self.take),
        }


def top(scores, slots):
    """Only a tie straddling the cutoff affects which sets are possible."""
    if not 1 <= slots <= len(scores):
        raise ValueError(f"Choose between 1 and {len(scores)} slots")
    cut = sorted(scores.values(), reverse=True)[slots - 1]
    fixed = tuple(sorted(key for key, value in scores.items() if value > cut))
    tied = tuple(sorted(key for key, value in scores.items() if value == cut))
    take = slots - len(fixed)
    if take == len(tied):
        return Pick(tuple(sorted(fixed + tied)), (), 0)
    return Pick(fixed, tied, take)


def rows(stream, header):
    table = csv.reader(stream, delimiter="\t", strict=True)
    if next(table, []) != header:
        raise ValueError("Expected TSV columns " + ", ".join(header))
    seen = set()
    for row in table:
        if len(row) != len(header) or any(
            not s or s.strip() != s or not s.isprintable() for s in row
        ):
            raise ValueError(f"Check cells on line {table.line_num}")
        key = tuple(row[:2])
        if key in seen:
            raise ValueError(f"Repeated pool and probe on line {table.line_num}")
        seen.add(key)
        yield row
    if not seen:
        raise ValueError("Empty table")


def number(value):
    if not re.fullmatch("-?[0-9]{1,16}", value):
        raise ValueError("Use signed integers up to 16 digits")
    return int(value)


def read_plan(stream):
    groups = {}
    for pool, probe, count, a, b in rows(stream, ["pool", "probe", "slots", "a", "b"]):
        count = number(count)
        slots, left, right = groups.setdefault(pool, (count, {}, {}))
        if count != slots:
            raise ValueError(f"Use a single slot count in {pool!r}")
        for column, text in [(left, a), (right, b)]:
            score = tuple(number(n) for n in text.split(","))
            if column and len(score) != len(next(iter(column.values()))):
                raise ValueError(f"Inconsistent score lengths in {pool!r}")
            column[probe] = score
    return {
        pool: (top(a, slots), top(b, slots), tuple(sorted(a)))
        for pool, (slots, a, b) in sorted(groups.items())
    }


def read_hits(stream, plan):
    table = {}
    for pool, key, hit in rows(stream, ["pool", "probe", "hit"]):
        if hit not in {"0", "1"}:
            raise ValueError("Each outcome must be either 0 or 1")
        table[pool, key] = int(hit)
    expected = {(pool, key) for pool, (_, _, keys) in plan.items() for key in keys}
    diff = table.keys() ^ expected
    if diff:
        raise ValueError(f"Supply one outcome per candidate. Check {min(diff)!r}")
    return table


def combine(left, right):
    """Convolution for independently ordered pools."""
    result = Counter()
    for x, a in left.items():
        for y, b in right.items():
            result[x + y] += a * b
    return result


def draw(good, bad, take):
    """Counts of k-subsets, grouped by how many earn a point."""
    return Counter(
        {
            x: comb(good, x) * comb(bad, take - x)
            for x in range(max(0, take - bad), min(take, good) + 1)
        }
    )


def score(plan, hits):
    points = len(hits.intersection(plan.fixed))
    positive = len(hits.intersection(plan.tied))
    choices = draw(positive, len(plan.tied) - positive, plan.take)
    return Counter({points + x: count for x, count in choices.items()})


def difference(a, b):
    return combine({-x: v for x, v in a.items()}, b)


def overlap(x, y, z, a, b):
    """How many of z common candidates does each list choose?

    Count orders of x A-only, y B-only and z common candidates by prefix,
    stopping the instant one list is full. The suffix is a single draw for
    the other list. Within each class the candidates remain exchangeable.
    """
    layer = {(0, 0, 0): 1}
    result = Counter()
    while layer:
        next_layer = Counter()
        for (i, j, k), count in layer.items():
            ra, rb = a - i - k, b - j - k
            if not ra or not rb:
                rest = x + y + z - i - j - k
                other = x - i if ra else y - j
                take = ra + rb
                scale = count * (factorial(rest) // comb(z - k + other, take))
                for extra, ways in draw(z - k, other, take).items():
                    key = (k + extra, k) if ra else (k, k + extra)
                    result[key] += scale * ways
                continue
            if i < x:
                next_layer[i + 1, j, k] += count * (x - i)
            if j < y:
                next_layer[i, j + 1, k] += count * (y - j)
            if k < z:
                next_layer[i, j, k + 1] += count * (z - k)
        layer = next_layer
    return result


def common(a, b, hits):
    """Relative frequencies of B minus A under one uniform order per pool."""
    left, right = set(a.tied), set(b.tied)
    if not left.intersection(right):
        return difference(score(a, hits), score(b, hits))
    if a == b:
        return Counter({0: 1})
    shift = len(hits.intersection(b.fixed)) - len(hits.intersection(a.fixed))
    x, y, z = left - right, right - left, left & right

    def part(group, n):
        return draw(len(group & hits), len(group - hits), n)

    result = Counter()
    counts = overlap(len(x), len(y), len(z), a.take, b.take)
    for (i, j), weight in counts.items():
        solo = difference(part(x, a.take - i), part(y, b.take - j))
        # The shorter common prefix cancels. The remaining slice of a
        # uniformly ordered group is a uniform subset of the same size.
        extra = part(z, abs(j - i))
        if i > j:
            extra = {-key: value for key, value in extra.items()}
        scale, remainder = divmod(weight, sum(solo.values()) * sum(extra.values()))
        if remainder:
            raise ArithmeticError("Expected a whole number of orders")
        for delta, ways in combine(solo, extra).items():
            result[shift + delta] += ways * scale
    return result


def expected(hist):
    return Fraction(sum(x * n for x, n in hist.items()), sum(hist.values()))


def probabilities(hist):
    total = sum(hist.values())
    return {str(x): str(Fraction(n, total)) for x, n in sorted(hist.items())}


def audit(plan, outcomes=None, shared=False):
    overview = {}
    left = right = baseline = paired = Counter({0: 1})
    for name, (a, b, keys) in plan.items():
        slots = len(a.fixed) + a.take
        overview[name] = {
            "candidates": len(keys),
            "slots": slots,
            "a": a.describe(),
            "b": b.describe(),
        }
        if outcomes is None:
            continue
        hits = {key for key in keys if outcomes[name, key]}
        left = combine(left, score(a, hits))
        right = combine(right, score(b, hits))
        baseline = combine(baseline, draw(len(hits), len(keys) - len(hits), slots))
        if shared:
            paired = combine(paired, common(a, b, hits))

    report = {"pools": overview}
    if outcomes is None:
        return report
    margins = difference(left, right)
    report.update(
        mean_hits={
            "a": str(expected(left)),
            "b": str(expected(right)),
            "unranked": str(expected(baseline)),
        },
        independent_pairs=sum(margins.values()),
        independent_counts={str(x): n for x, n in sorted(margins.items())},
        independent_probabilities=probabilities(margins),
    )
    if shared:
        if expected(paired) != expected(margins):
            raise ArithmeticError("Changing the coupling should preserve the mean")
        report["shared_probabilities"] = probabilities(paired)
    return report


def show(report):
    for pool, data in report["pools"].items():
        print(f"{pool} · {data['slots']} of {data['candidates']} candidates")
        for method in ("a", "b"):
            group = data[method]
            fixed = ", ".join(group["fixed"]) or "none"
            print(f"  {method.upper()} · always selected [{fixed}]")
            if group["take"]:
                print(f"      plus {group['take']} of [{', '.join(group['tied'])}]")
    if "mean_hits" not in report:
        return
    means = report["mean_hits"]
    print(f"Mean hits · A {means['a']} · B {means['b']} · unranked {means['unranked']}")
    print(f"Independent choices · {report['independent_pairs']} pairs")
    print("B minus A\tPairs\tIndependent share", end="")
    paired = report.get("shared_probabilities")
    print("\tShared order" if paired else "")
    for key, count in report["independent_counts"].items():
        row = [key, str(count), report["independent_probabilities"][key]]
        if paired:
            row.append(paired.get(key, "0"))
        print("\t".join(row))


def main(argv=None):
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("plan", type=Path, help="TSV with pool, probe, slots, a, b")
    cli.add_argument("--hits", type=Path, help="TSV with pool, probe, hit (0 or 1)")
    cli.add_argument(
        "--shared",
        action="store_true",
        help="Also compare a shared tie order within each pool. Requires --hits.",
    )
    cli.add_argument("--json", action="store_true", help="Print structured output")
    args = cli.parse_args(argv)
    if args.shared and not args.hits:
        cli.error("Specify --hits to compare tie orders")
    try:
        with args.plan.open(encoding="utf-8-sig", newline="") as source:
            plan = read_plan(source)
        outcomes = None
        if args.hits:
            with args.hits.open(encoding="utf-8-sig", newline="") as source:
                outcomes = read_hits(source, plan)
        result = audit(plan, outcomes, args.shared)
        if args.json:
            print(json.dumps(result, indent=2, ensure_ascii=False))
        else:
            show(result)
    except (ValueError, OSError, csv.Error) as exc:
        cli.error(str(exc))


if __name__ == "__main__":
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    main()
