"""Apply the fixed selection rule using only the earlier release notes."""

import csv
from dataclasses import dataclass
from hashlib import sha256
from itertools import combinations
from pathlib import Path


HERE = Path(__file__).resolve().parent
GAMES = ("R", "W")
PROBES = tuple("ABCDEFGHIJKLMNOP")
ROUTES = ("F", "C")
LABELS = {
    "F": ("fix", "fixed", "bugfix", "regression"),
    "C": (
        "add",
        "added",
        "feature",
        "new",
        "change",
        "changed",
        "improve",
        "improved",
        "enhance",
        "enhanced",
        "update",
        "updated",
        "remove",
        "removed",
        "tweak",
        "revert",
    ),
}


def need(ok, reason):
    if not ok:
        raise ValueError(reason)


def saved(filename):
    return (HERE / filename).read_text(encoding="utf8")


def records(filename):
    with (HERE / filename).open(encoding="utf8", newline="") as stream:
        data = list(csv.DictReader(stream, delimiter="\t"))
    need(
        data and all(None not in r and all(r.values()) for r in data), f"Missing cell in {filename}"
    )
    return data


def kind(label):
    return next((k for k, words in LABELS.items() if label.casefold() in words), "X")


def position(row):
    slot, line = row["row"].split(".")
    return slot[0], int(slot[1:]), int(line)


def probe(row, alternate=False):
    if alternate and row["other"] != ".":
        return row["other"]
    return row["probe"]


def tiebreak(game, key):
    return sha256(f"2025-01-01/{game}/{key}".encode("ascii")).digest()


@dataclass(frozen=True)
class Evidence:
    breadth: int
    count: int
    latest: int
    example: str

    @property
    def score(self):
        return self.breadth, self.count, self.latest


def evidence(training, game, labels, alternate=False):
    scores = {}
    for key in PROBES:
        support = [
            row
            for row in training
            if position(row)[0] == game
            and kind(row["label"]) in labels
            and probe(row, alternate) == key
        ]
        dates = {position(row)[1] for row in support}
        latest = max(dates, default=0)
        anchor = min((position(row)[2] for row in support if position(row)[1] == latest), default=0)
        example = f"{game}{latest}.{anchor}" if latest else "."
        scores[key] = Evidence(len(dates), len(support), latest, example)
    return scores


def order(game, scores, pool):
    return sorted(pool, key=lambda key: (tuple(-v for v in scores[key].score), tiebreak(game, key)))


def legal(scores, pool, n):
    """Every top n list if the final tie is allowed to break either way."""
    if not n:
        yield ()
        return
    boundary = sorted((scores[k].score for k in pool), reverse=True)[n - 1]
    hard = tuple(k for k in pool if scores[k].score > boundary)
    tied = tuple(k for k in pool if scores[k].score == boundary)
    for extra in combinations(tied, n - len(hard)):
        yield (*hard, *extra)


def forecasts(training, reserve=2, alternate=False):
    need(all(position(row)[1] in (1, 2, 3) for row in training), "Later row in selection")
    picks = []
    for game in GAMES:
        pool = PROBES
        for labels in ("FC", *ROUTES):
            scores = evidence(training, game, labels, alternate)
            n = reserve if labels == "FC" else 3
            chosen = order(game, scores, pool)[:n]
            picks.extend((game, labels, k, scores[k]) for k in chosen)
            if labels == "FC":
                pool = tuple(k for k in PROBES if k not in chosen)
    return picks


def selections(training):
    lines = ["game\tbasis\tprobe\treleases\titems\tlast\texample"]
    for game, labels, key, counts in forecasts(training):
        cells = (game, labels, key, *counts.score, counts.example)
        lines.append("\t".join(map(str, cells)))
    return "\n".join([*lines, ""])
