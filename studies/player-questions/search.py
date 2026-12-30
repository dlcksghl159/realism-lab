"""Rebuild the exercise shortlist from the public notebook, without its topic labels."""

import csv
import hashlib
import json
import re
import unicodedata
from collections import Counter
from pathlib import Path

HERE = Path(__file__).resolve().parent
BOOK = HERE.parents[1] / "docs" / "notebook.json"
FAMILIES = ("task_stems", "condition_stems", "outcome_stems")


def require(ok, reason):
    if not ok:
        raise ValueError(reason)


def saved(filename):
    return (HERE / filename).read_text(encoding="utf8")


def table(filename):
    with (HERE / filename).open(encoding="utf8", newline="") as stream:
        rows = list(csv.DictReader(stream, delimiter="\t"))
    require(all(None not in r and all(r.values()) for r in rows), f"Incomplete row in {filename}")
    return rows


def notebook():
    return json.loads(BOOK.read_text(encoding="utf8"))


def exercises():
    notes = notebook()
    data = {n["id"]: n["tag"] + " " + n["en"] for n in notes}
    require(len(data) == len(notes) == 1000, "Changed exercise count")
    return data


def signature(data):
    lines = "".join(f"{k}\t{v}\n" for k, v in data.items())
    return hashlib.sha256(lines.encode()).hexdigest()


def tokens(text):
    return re.findall(r"[a-z0-9]+", unicodedata.normalize("NFKC", text).casefold())


def families(row):
    return tuple(frozenset(row[f].split()) for f in FAMILIES)


def rank(data, questions):
    root = set().union(*(f for row in questions for f in families(row)))
    hits = {}
    frequency = Counter()
    for key, text in data.items():
        # Enumerate each token's prefixes. Count a stem once per exercise.
        found = {s[:i] for s in tokens(text) for i in range(1, len(s) + 1)} & root
        hits[key] = found
        frequency.update(found)

    rankings = {}
    for row in questions:
        score = {}
        for key, hit in hits.items():
            parts = [
                max((1 + len(data) - frequency[p] for p in f & hit), default=0)
                for f in families(row)
            ]
            score[key] = sum(x > 0 for x in parts), sum(parts)
        ranked = sorted(data, key=score.get, reverse=True)
        rankings[row["key"]] = [(k, *score[k]) for k in ranked]
    return rankings


def shortlist(rankings):
    return {key: [row[0] for row in values[:6]] for key, values in rankings.items()}


def pool(rankings):
    return list(dict.fromkeys(k for keys in shortlist(rankings).values() for k in keys))
