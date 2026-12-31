"""Replay the six-call decision. Use --before to read assignments only."""
import csv
from dataclasses import dataclass
from itertools import combinations, zip_longest
from math import comb
from pathlib import Path
import sys

HERE = Path(__file__).resolve().parent
LIMIT = 6


def rows(path):
    with path.open(encoding="utf-8", newline="") as file:
        return list(csv.DictReader(file, delimiter="\t"))


@dataclass(frozen=True)
class Game:
    position: int
    app: str
    award: str
    label: str

    def differences(self):
        return (self.award != self.label, self.award != "T")


def games():
    excluded = {"620", "22380", "289070", "281990", "47810", "1213600"}
    for earlier in ("portable", "preis"):
        excluded.update(r["steam_id"] for r in rows(HERE.parent / earlier / "choices.tsv"))
    entries = rows(HERE / "finalists.tsv")
    choices = rows(HERE / "choices.tsv")
    assert len(choices) == len(entries) == 14
    assert [r["section"] for r in entries] == list("V" * 7 + "S" * 7)
    result = []
    for i, (r, c) in enumerate(zip(entries, choices), 1):
        assert all(r[key] == c[key] for key in r)
        app = c["steam_id"]
        assert (app in excluded) == (c["status"] == "prior")
        excluded.add(app)
        if c["status"] != "matched":
            continue
        assert c["controller_ids"] in ("none", "18", "28", "18+28")
        assert c["label"] == ("T" if "28" in c["controller_ids"] else "G")
        assert c["award"] == ("T" if c["section"] == "V" else "G")
        result.append(Game(i, app, c["award"], c["label"]))
    return result


def span(report, game):
    # Each report constrains one difference, award minus the opposite question.
    def decode(cell, clear, warning):
        if cell == "-":
            return (0, 1)
        found = set(cell.split("+"))
        assert found <= {clear, warning}
        return (0, 1) if len(found) > 1 else (int(warning in found),) * 2

    t = decode(report["text_token"], "InterfaceTextIsLegible", "InterfaceTextIsNotLegible")
    g = decode(report["glyph_token"], "ControllerGlyphsMatchDeckDevice",
               "ControllerGlyphsDoNotMatchDeckDevice")
    assert report["status"] == "read" or t == g == (0, 1)
    chosen, other = (t, g) if game.award == "T" else (g, t)
    return chosen[0] - other[1], chosen[1] - other[0]


def margins(field, seen, selected=(), upper=False):
    # Querying a selected game could give it a +1. Keep the adversarial
    # endpoints of every other unseen or incomplete report for a lower bound.
    differences = [[], []]
    for game in field:
        value = 1 if game in selected else seen.get(game, (-1, 1))[int(upper)]
        for k, different in enumerate(game.differences()):
            if different:
                differences[k].append(value)
    return tuple(sum(ds) - max([0] + ds) for ds in differences)


def options(field, seen):
    available = [g for g in field if g not in seen and any(g.differences())]
    for size in range(min(LIMIT - len(seen), len(available)) + 1):
        for group in combinations(available, size):
            limits = margins(field, seen, group)
            # Higher scores first. Earlier positions win a final tie.
            key = (min(limits), sum(limits), -size, tuple(-g.position for g in group))
            yield key, group, limits


def positions(group):
    return " ".join(str(g.position) for g in group) or "-"


def design(field):
    v = [g for g in field if g.award == "T"]
    s = [g for g in field if g.award == "G"]
    order = [g for pair in zip_longest(v, s) for g in pair if g]
    start = order[:LIMIT]
    print("Alternating", positions(start), "best margins", margins(field, {}, start))
    count = sum(min(margins(field, {}, group)) > 0 for group in combinations(field, len(start)))
    print("Could settle", count, "of", comb(len(field), len(start)))
    _, group, limits = max(options(field, {}))
    print("Optimized", positions(group), "best margins", limits)


def replay(field, reports):
    seen = {}
    while True:
        low = margins(field, seen)
        high = margins(field, seen, upper=True)
        print("Opened", len(seen), "lower", low, "upper", high)
        if min(low) > 0:
            decision = "success"
            break
        if min(high) <= 0:
            decision = "failure"
            break
        _, group, limits = max(options(field, seen))
        print("Proposed", positions(group), "best margins", limits)
        if min(limits) <= 0:
            decision = "unresolved within budget"
            break
        selected = next((g for g in group if all(g.differences())), group[0])
        print("Next", selected.position, selected.app)
        if reports is None:
            return
        assert len(seen) < LIMIT and len(seen) < len(reports)
        report = reports[len(seen)]
        assert report["steam_id"] == selected.app
        seen[selected] = span(report, selected)
        print("Observed award minus opposite", seen[selected])
    print(decision, "unused slots", LIMIT - len(seen))
    if reports is not None:
        assert len(reports) == len(seen)


if __name__ == "__main__":
    roster = games()
    design(roster)
    replay(roster, None if "--before" in sys.argv else rows(HERE / "reports.tsv"))
