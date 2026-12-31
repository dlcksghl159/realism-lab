"""Score the choices saved before opening S1. All inputs are local summary tables."""
from __future__ import annotations

import argparse
import csv
from decimal import Decimal
from fractions import Fraction
import hashlib
import io
from itertools import permutations, product
from pathlib import Path
from statistics import mean

HERE = Path(__file__).resolve().parent
DIGEST = {
    "locked.tsv": "e25a94aea461035141e01cfeef0b42c9dddc07d0b905a43f9d9e97ffd4263c72",
    "scores.tsv": "e65239bed1363430c30c7fb143bcde598edc4f4183dd3e61899c689f638a8b8e",
    "s1.tsv": "e4125d48d45bf3d86e8046482741199ca154d3bce04d6a1a7b961aee5ab2192e",
}
VIEWS = (0, 45, 90)
RULES = ("recognition", "intensity", "movement", "pixels")
STATES = {"Happiness": "Happy", "Sadness": "Sad", "Anger": "Angry", "Neutral": "Neutral"}
ACTORS = ("F", "M")
ACTIONS = ("Walk", "Jump", "Kick")
OMIT = ("none", *ACTORS, *ACTIONS)
GROUPS = {"shared": ("Happy", "Sad", "Angry"), "Neutral": ("Neutral",)}
METRICS = ("takes n0 n45 n90 recognition_pct vs0_pp vs45_pp vs90_pp fall10_45 "
           "win0 tied0 loss0 win45 tied45 loss45 win90 tied90 loss90").split()


def source(name):
    text = (HERE / name).read_text(encoding="utf-8")
    if hashlib.sha256(text.encode()).hexdigest() != DIGEST[name]:
        raise ValueError(f"Unexpected input {name}")
    return list(csv.DictReader(io.StringIO(text), delimiter="\t"))


def saved_choices(rows):
    orders = {"/".join(map(str, p)): {rule: {} for rule in RULES} for p in permutations(VIEWS)}
    for row in rows:
        target = orders[row["order"]][row["measure"]]
        state = STATES[row["expression"]]
        view = int(row["chosen"])
        if state in target or view not in VIEWS:
            raise ValueError("Duplicate or invalid choice")
        target[state] = view
    choices = orders["45/0/90"]
    if any(set(c) != set(STATES.values()) for c in choices.values()):
        raise ValueError("Incomplete saved choices")
    if any(c != choices for c in orders.values()):
        raise ValueError("The saved choices differ by tie order")
    return {**choices, **{str(v): dict.fromkeys(STATES.values(), v) for v in VIEWS}}


def read_takes(rows):
    takes = {}
    ids = set()
    for row in rows:
        key = row["actor"], row["action"], row["state"]
        first = int(row["first_pld"])
        if key in takes or first in ids:
            raise ValueError("Duplicate S1 key or PLD")
        ids.add(first)
        values = [int(row[k + "_pct"]) for k in ("front", "medium", "side")]
        if not all(0 <= y <= 100 for y in values):
            raise ValueError("Percentage outside 0 to 100")
        takes[key] = dict(zip(VIEWS, values))
    if set(takes) != set(product(ACTORS, ACTIONS, STATES.values())) or ids != set(range(1, 73, 3)):
        raise ValueError("Missing or unknown S1 key or PLD")
    return takes


def demo_scores(choices):
    # The held-out predictions are already scored. Never fit them to S1.
    keep = {("prior_" + method if method in RULES else method): method for method in choices}
    result = {}
    for row in source("scores.tsv"):
        if row["group"] in GROUPS and row["method"] in keep:
            key = ("DEMOS", "none", keep[row["method"]], row["group"])
            result[key] = {k: Fraction(row[k]) for k in METRICS}
    return result


def summarize(takes, choices, omit, states):
    keys = [key for key in takes if key[2] in states and omit not in key[:2]]
    selected = {k: takes[k][choices[k[2]]] for k in keys}

    def weighted(values):
        return mean(mean(Fraction(values[k]) for k in keys if k[2] == state) for state in states)

    row = {"takes": len(keys), "recognition_pct": weighted(selected)}
    for v in VIEWS:
        delta = {k: selected[k] - takes[k][v] for k in keys}
        row[f"n{v}"] = sum(choices[k[2]] == v for k in keys)
        row[f"vs{v}_pp"] = weighted(delta)
        row[f"win{v}"] = sum(d > 0 for d in delta.values())
        row[f"tied{v}"] = sum(d == 0 for d in delta.values())
        row[f"loss{v}"] = sum(d < 0 for d in delta.values())
        if v == 45:
            row["fall10_45"] = sum(d <= -10 for d in delta.values())
    return row


def s1_scores(takes, choices, archive="S1"):
    return {(archive, omit, name, group): summarize(takes, rule, omit, states)
            for omit in OMIT for name, rule in choices.items() for group, states in GROUPS.items()}


def decisions(scores):
    for method in RULES:
        def above(archive, omit="none"):
            row = scores[archive, omit, method, "shared"]
            return min(row["vs0_pp"], row["vs45_pp"]) > 0

        def safe(archive):
            return scores[archive, "none", method, "Neutral"]["vs45_pp"] >= -2

        tests = (above("DEMOS"), safe("DEMOS"), above("S1"), safe("S1"),
                 all(above("S1", a) for a in ACTORS), all(above("S1", a) for a in ACTIONS))
        yield (method, *map(int, tests), int(all(tests)))


def tsv(header, records):
    buffer = io.StringIO()
    writer = csv.writer(buffer, delimiter="\t", lineterminator="\n")
    writer.writerow(header)
    writer.writerows(records)
    return buffer.getvalue()


def score_table(scores):
    def shown(k, x):
        if k.endswith(("_pp", "_pct")):
            return f"{Decimal(x.numerator) / x.denominator:.6f}"
        return str(x)

    return tsv(["archive", "omit", "method", "group", *METRICS],
               ((*key, *(shown(k, row[k]) for k in METRICS)) for key, row in scores.items()))


def calculate():
    choices = saved_choices(source("locked.tsv"))
    rows = source("s1.tsv")
    primary = {**demo_scores(choices), **s1_scores(read_takes(rows), choices)}
    headers = "method DEMOS_both DEMOS_quiet S1_both S1_quiet S1_actors S1_actions repeated"
    results = {"transfer.tsv": score_table(primary),
               "decisions.tsv": tsv(headers.split(), decisions(primary))}

    # Exploratory only. Triplet positions reproduce the paper's four summaries
    # in this order. The planned scores and decisions use the printed labels.
    positions = ("Neutral", "Sad", "Happy", "Angry")
    hypothetical = [dict(row, state=positions[((int(row["first_pld"]) - 1) // 3) % 4])
                    for row in rows]
    alternative = s1_scores(read_takes(hypothetical), choices, "positions_only")
    results["positions.tsv"] = score_table(alternative)
    return results


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--write", action="store_true", help="Write the three new score tables")
    options = parser.parse_args()
    outputs = calculate()
    if options.write:
        for name, text in outputs.items():
            (HERE / name).write_text(text, encoding="utf-8", newline="\n")
    print(outputs["decisions.tsv"], end="")
