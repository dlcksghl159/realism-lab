"""Score the archived one-slot choices with Python 3.10+. No network access."""
from collections import Counter
from csv import DictReader
from dataclasses import dataclass
from fractions import Fraction
from itertools import combinations, product
from math import comb
from pathlib import Path

HERE = Path(__file__).resolve().parent
RULES = ("label", "reverse", "festival", "T", "G")
YEARS = ("2023", "2024", "2025")


def read(name):
    with (HERE / name).open(encoding="utf-8", newline="") as file:
        return list(DictReader(file, delimiter="\t"))


def clean(title):
    return "".join(c for c in title.casefold() if c.isalnum())


def decode(cell, clear, warning):
    if cell == "-":
        return None
    found = set(cell.split("+"))
    assert found <= {clear, warning}
    return int(warning in found) if len(found) == 1 else None


@dataclass(frozen=True)
class Game:
    title: str
    year: str
    section: str
    full: bool
    picks: str
    text: int | None
    glyph: int | None

    @property
    def complete(self):
        return self.text is not None and self.glyph is not None

    @property
    def pattern(self):
        return {(0, 0): "clear", (1, 0): "type", (0, 1): "symbol",
                (1, 1): "both"}.get((self.text, self.glyph), "unknown")

    def scores(self):
        assert self.complete
        return tuple(self.text if p == "T" else self.glyph for p in self.picks)


def load():
    roster, choices, reports = map(read, ("finalists.tsv", "choices.tsv", "reports.tsv"))
    assert len(roster) == len(choices) == len(set(r["title"] for r in roster)) == 34
    for year in YEARS:
        for section in "NV":
            assert sum(r["year"] == year and section in r["section"] for r in roster) == 6
    lookup = {r["steam_id"]: r for r in reports}
    assert len(lookup) == len(reports)
    games = []
    for entry, pick in zip(roster, choices):
        title = entry["title"]
        assert pick["title"] == title
        if pick["status"] != "matched":
            print("Outside comparison", title, pick["status"])
            continue
        assert clean(pick["store_name"]) == clean(title)
        assert pick["controller_ids"] in {"28", "18", "none", "18+28"}
        full = "28" in pick["controller_ids"]
        section = entry["section"]
        assert section in ("N", "V", "NV")
        picks = pick["primary"] + pick["reverse"] + pick["festival"]
        assert picks == ("TG" if full else "GT") + ("T" if "N" in section else "G")
        report = lookup.pop(pick["steam_id"])
        t = decode(report["text_token"], "InterfaceTextIsLegible", "InterfaceTextIsNotLegible")
        g = decode(report["glyph_token"], "ControllerGlyphsMatchDeckDevice",
                   "ControllerGlyphsDoNotMatchDeckDevice")
        if report["status"] == "read":
            assert int(report["deck_item_count"]) >= (t is not None) + (g is not None)
        else:
            assert t is None and g is None
        games.append(Game(title, entry["year"], section, full, picks + "TG", t, g))
    assert not lookup
    return games


def totals(games):
    return tuple(sum(g.scores()[i] for g in games) for i in range(len(RULES)))


def compare(games):
    complete = [g for g in games if g.complete]
    ceiling = sum(max(g.text, g.glyph) for g in complete)
    tally = totals(complete)
    print("Matched", len(games), "complete", len(complete), "ceiling", ceiling)
    print("Findings", dict(Counter(g.pattern for g in games)))
    print("Scores", dict(zip(RULES, tally)))
    print("Misses", dict(zip(RULES, (ceiling - n for n in tally))))


def allocations(games):
    # All games passed here have both findings. Keep the type quota in each year.
    ways = Counter({0: 1})
    for year in YEARS:
        block = [g for g in games if g.year == year]
        n = sum(g.full for g in block)
        start = sum(g.glyph for g in block)
        changes = [g.text - g.glyph for g in block]
        local = Counter(start + sum(delta) for delta in combinations(changes, n))
        assert local.total() == comb(len(block), n)
        combined = Counter()
        for old, count in ways.items():
            for more, count2 in local.items():
                combined[old + more] += count * count2
        ways = combined
        print("Year", year, "type slots", n, "of", len(block), "ways", local.total())
    target = totals(games)[0]
    tail = sum(count for k, count in ways.items() if k >= target)
    average = Fraction(sum(k * count for k, count in ways.items()), ways.total())
    print("All allocations by score", dict(sorted(ways.items())))
    print("At least the primary", tail, "of", ways.total(), "mean", average)


def margin(game, fixed):
    # Couple the rules on a shared completion. Different games vary independently.
    texts = (0, 1) if game.text is None else (game.text,)
    glyphs = (0, 1) if game.glyph is None else (game.glyph,)
    differences = []
    for t, g in product(texts, glyphs):
        outcomes = {"T": t, "G": g}
        differences.append(outcomes[game.picks[0]] - outcomes[fixed])
    return min(differences), max(differences)


def decide(games, complete):
    adopt = bool(complete)
    for fixed in ("T", "G"):
        gaps = [margin(g, fixed)[0] for g in complete]
        paired = sum(gaps)
        leave_one = paired - max(gaps, default=0)
        limits = tuple(sum(margin(g, fixed)[i] for g in games) for i in (0, 1))
        print("Primary minus", fixed, "paired", paired, "worst deletion", leave_one,
              "all completions", limits)
        adopt &= leave_one > 0 and limits[0] > 0
    print("Decision", "adopt" if adopt else "stop")


def conflicts(complete):
    counts = Counter((g.full, g.section, g.pattern) for g in complete)
    missed = sum(min(counts[full, section, "type"], counts[full, section, "symbol"])
                 for full, section in product((True, False), ("N", "V", "NV")))
    print("Minimum misses using just these clues", missed)
    for a, b in combinations(complete, 2):
        if (a.full, a.section) == (b.full, b.section) and {a.pattern, b.pattern} == {"type", "symbol"}:
            print("First conflict", a.title, a.pattern, "and", b.title, b.pattern)
            return
    assert missed == 0


def follow_up(games):
    # Descriptive checks after opening the reports. They cannot change the decision.
    for full in (True, False):
        group = [g for g in games if g.full == full]
        print("Full label", full, dict(Counter(g.pattern for g in group)))
    split = [g for g in games if g.picks[0] != g.picks[2]]
    print("Label and festival disagree", dict(Counter(g.pattern for g in split)))
    for g in games:
        if g.pattern != "clear":
            print(g.title, "type", g.text, "symbol", g.glyph)
    complete = [g for g in games if g.complete]
    for g in split:
        if g.text is None or g.glyph is not None:
            continue
        for glyph in (0, 1):
            added = Game(g.title, g.year, g.section, g.full, g.picks, g.text, glyph)
            print("If symbol", glyph, g.title, dict(zip(RULES, totals(complete + [added]))))


def main():
    games = load()
    complete = [g for g in games if g.complete]
    for year in YEARS:
        print(year)
        compare([g for g in games if g.year == year])
    print("All years")
    compare(games)
    allocations(complete)
    decide(games, complete)
    conflicts(complete)
    follow_up(games)


if __name__ == "__main__":
    main()
