#!/usr/bin/env python3
# SPDX-License-Identifier: MIT
"""Reproduce the aggregate turn comparisons in before.md with Python 3.10+."""

import argparse
import csv
import hashlib
import io
import re
from collections import Counter, defaultdict
from decimal import Decimal
from fractions import Fraction
from itertools import combinations
from pathlib import Path
from urllib.error import HTTPError
from urllib.request import urlopen


HERE = Path(__file__).resolve().parent
# OSF AKNJ2, shape task only. URL, complete file size and public SHA-256.
SOURCES = {
    "1": ("https://osf.io/download/764qr/", 549120,
          "c84a911a7eedb5c200ca7e16c8f150d9fc65e2b3a05956fedc8c8762237faad5"),
    "2": ("https://osf.io/download/gu9em/", 515942,
          "8d8e1aa5d2b3757fc09ce5b48c2631f9bc3bff0b527867b879f7a936d0706868"),
}
HEADER = ["angle", "response", "RT", "date", "participant"]
ANGLES = tuple(range(0, 360, 15))
RULES = {"majority": (60, 120, 180), "three_quarters": (60, 180)}
FIELDS = {
    "trials": ("experiment rows invalid early invalid_and_early eligible people "
               "missing tied under_ten majority_unresolved three_quarters_unresolved"),
    "headings": ("experiment angle people trials convex concave missing tied under_ten "
                 "majority_convex majority_concave majority_unresolved "
                 "three_quarters_convex three_quarters_concave three_quarters_unresolved"),
    "turns": ("experiment rule degrees people pairs opposite same unresolved "
              "all_share resolved_share people_resolved mean_resolved_share low_share high_share"),
    "differences": ("experiment rule people positive zero negative difference_pp "
                    "low_pp high_pp omit_one_min_pp omit_one_max_pp"),
}


class StudyError(ValueError):
    """Contains a fixed diagnostic only."""


def require(condition, message):
    if not condition:
        raise StudyError(message)


def download(source):
    url, length, digest = source
    with urlopen(url, timeout=60) as stream:
        require(stream.status == 200 and stream.url.startswith("https://"), "Unexpected response")
        data = stream.read(length + 1)
    require(len(data) == length and hashlib.sha256(data).hexdigest() == digest,
            "Downloaded bytes differ from the OSF metadata")
    return data


def number(text):
    text = text.strip()
    if re.fullmatch(r"[+-]?(?:[0-9]+(?:\.[0-9]*)?|\.[0-9]+)(?:[eE][+-]?[0-9]+)?", text):
        result = Decimal(text)
        if result.is_finite():
            return result
    return None


def read_trials(data):
    """Return counts by heading. Discard the temporary participant keys here."""
    reader = csv.reader(io.StringIO(data.decode("utf-8-sig"), newline=""), strict=True)
    require(next(reader, None) == HEADER, "Unexpected shape CSV header")
    stats = Counter()
    persons = defaultdict(lambda: defaultdict(Counter))
    for row in reader:
        stats["rows"] += 1
        if len(row) != len(HEADER):
            stats["invalid"] += 1
            continue
        angle, response, rt, _, person = row
        angle, rt = number(angle), number(rt)
        invalid = (not person.strip() or angle not in ANGLES or
                   response not in ("up", "down") or rt is None)
        early = rt is not None and rt < Decimal("0.5")
        stats["invalid"] += invalid
        stats["early"] += early
        stats["invalid_and_early"] += invalid and early
        if not (invalid or early):
            stats["eligible"] += 1
            persons[person][int(angle)][response] += 1
    require(stats["rows"] == stats["eligible"] + stats["invalid"] + stats["early"]
            - stats["invalid_and_early"], "Trial counts disagree")
    require(persons, "No eligible responses")
    return stats, list(persons.values())


def verdict(convex, concave, rule):
    total = convex + concave
    if convex == concave:
        return "unresolved"
    if rule == "three_quarters" and (total < 10 or 4 * max(convex, concave) < 3 * total):
        return "unresolved"
    return "convex" if convex > concave else "concave"


def headings(people):
    """Construct aggregate heading counts and transient labels for pairing."""
    fields = FIELDS["headings"].split()[3:]
    summary = {a: Counter(dict.fromkeys(fields, 0)) for a in ANGLES}
    labels = {rule: [] for rule in RULES}
    for person in people:
        current = {rule: {} for rule in RULES}
        for angle, stats in summary.items():
            answers = person.get(angle, Counter())
            convex, concave = answers["down"], answers["up"]
            total = convex + concave
            stats["trials"] += total
            stats["convex"] += convex
            stats["concave"] += concave
            stats["missing"] += total == 0
            stats["tied"] += total > 0 and convex == concave
            stats["under_ten"] += 0 < total < 10
            for rule in RULES:
                result = verdict(convex, concave, rule)
                stats[f"{rule}_{result}"] += 1
                current[rule][angle] = result
        for rule in RULES:
            labels[rule].append(current[rule])
    return summary, labels


def pairs(step):
    edges = [(a, b) for a, b in combinations(ANGLES, 2)
             if min(b - a, 360 - b + a) == step]
    # Check against a circular walk, which reaches each 180-degree pair twice.
    walk = {tuple(sorted((a, (a + step) % 360))) for a in ANGLES}
    require(set(edges) == walk and len(edges) == (12 if step == 180 else 24),
            "Unexpected heading pairs")
    return edges


def mean(values):
    return sum(values, Fraction(0)) / len(values) if values else None


def turn(labels, step):
    edges = pairs(step)
    resolved_rates, rates = [], []
    totals = Counter()
    for person in labels:
        counts = Counter()
        for a, b in edges:
            p, q = person[a], person[b]
            if "unresolved" in (p, q):
                counts["unresolved"] += 1
            else:
                counts["same" if p == q else "opposite"] += 1
        totals.update(counts)
        rates.append(Fraction(counts["opposite"], len(edges)))
        resolved = counts["opposite"] + counts["same"]
        if resolved:
            resolved_rates.append(Fraction(counts["opposite"], resolved))
    count = len(edges) * len(labels)
    opposite, same, unknown = (totals[k] for k in ("opposite", "same", "unresolved"))
    require(opposite + same + unknown == count and mean(rates) == Fraction(opposite, count),
            "Pair counts disagree")
    pooled = Fraction(opposite, opposite + same) if opposite + same else None
    return dict(degrees=step, pairs=count, opposite=opposite, same=same, unresolved=unknown,
                all_share=mean(rates), resolved_share=pooled, people_resolved=len(resolved_rates),
                mean_resolved_share=mean(resolved_rates), low_share=Fraction(opposite, count),
                high_share=Fraction(opposite + unknown, count)), rates


def differences(steps):
    short, rate60 = steps[60]
    long, rate180 = steps[180]
    changes = [100 * (a - b) for a, b in zip(rate180, rate60, strict=True)]
    total = sum(changes)
    n = len(changes)
    omitted = [(total - d) / (n - 1) for d in changes] if n > 1 else []
    require(mean(changes) == 100 * (long["all_share"] - short["all_share"]),
            "Paired difference disagrees with the difference of means")
    return dict(positive=sum(d > 0 for d in changes), zero=changes.count(0),
                negative=sum(d < 0 for d in changes), difference_pp=mean(changes),
                low_pp=100 * (long["low_share"] - short["high_share"]),
                high_pp=100 * (long["high_share"] - short["low_share"]),
                omit_one_min_pp=min(omitted, default=None), omit_one_max_pp=max(omitted, default=None))


def analyze(experiment, data):
    """Build one independent set of tables with no keys or individual rows."""
    stats, people = read_trials(data)
    summary, labels = headings(people)
    common = dict(experiment=experiment, people=len(people))
    for row in summary.values():
        stats.update(row)
    require(stats["trials"] == stats["eligible"], "Heading counts disagree")
    trials = {key: stats[key] for key in FIELDS["trials"].split()}
    trials.update(common)
    result = {
        "trials": [trials],
        "headings": [dict(common, angle=a, **s) for a, s in summary.items()],
        "turns": [], "differences": [],
    }
    for rule, rotations in RULES.items():
        steps = {step: turn(labels[rule], step) for step in rotations}
        for row, _ in steps.values():
            result["turns"].append(dict(common, rule=rule, **row))
        result["differences"].append(dict(common, rule=rule, **differences(steps)))
    return result


def tables():
    rows = {name: [] for name in FIELDS}
    for exp, source in SOURCES.items():
        one = analyze(exp, download(source))
        for name in rows:
            rows[name].extend(one[name])
        print(f"Experiment {exp} verified.")
    for name, fields in FIELDS.items():
        buffer = io.StringIO()
        writer = csv.DictWriter(buffer, fields.split(), delimiter="\t", lineterminator="\n")
        writer.writeheader()
        writer.writerows(rows[name])
        yield name, buffer.getvalue()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--verify", action="store_true", help="compare without writing")
    args = parser.parse_args()
    try:
        for name, content in list(tables()):
            path = HERE / f"{name}.tsv"
            if args.verify:
                require(path.read_text(encoding="utf-8") == content, "Saved table differs")
            else:
                path.write_text(content, encoding="utf-8", newline="")
    except StudyError as error:
        raise SystemExit(str(error)) from None
    except HTTPError as error:
        raise SystemExit(f"Source request failed (HTTP {error.code}).") from None
    except Exception as error:
        # Avoid echoing CSV contents or redirected URLs on failure.
        raise SystemExit(f"Stopped ({type(error).__name__}).") from None


if __name__ == "__main__":
    main()
