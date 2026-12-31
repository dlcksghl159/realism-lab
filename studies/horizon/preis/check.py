"""Replay the German comparison and count unavoidable misses across both juries."""
from collections import Counter
from csv import DictReader
from itertools import combinations, product
from pathlib import Path
from runpy import run_path
from sys import stdout

HERE = Path(__file__).resolve().parent
FIRST = HERE.parent / "portable"
screen = run_path(str(FIRST / "check.py"))
PILOTS = {"620", "22380", "289070", "281990", "47810"}
YEARS = ("2024", "2025", "2026")


def rows(name):
    with (HERE / name).open(encoding="utf-8", newline="") as file:
        return list(DictReader(file, delimiter="\t"))


def german_games():
    entries, choices, reports = map(rows, ("finalists.tsv", "choices.tsv", "reports.tsv"))
    earlier = {r["steam_id"] for r in screen["read"]("choices.tsv")}
    answers = {r["steam_id"]: r for r in reports}
    assert not (set(answers) & (earlier | PILOTS))
    assert len(answers) == len(reports)
    assert len(entries) == len(choices) == len({r["title"] for r in entries}) == 15
    for year, section in product(YEARS, "NV"):
        assert sum(r["year"] == year and section in r["section"] for r in entries) == 3
    games = []
    for entry, choice in zip(entries, choices):
        title = entry["title"]
        assert choice["title"] == title
        if choice["status"] != "matched":
            print("Outside comparison", title, choice["status"])
            continue
        assert screen["clean"](title) == screen["clean"](choice["store_name"])
        assert choice["controller_ids"] in {"none", "18", "28", "18+28"}
        full = "28" in choice["controller_ids"]
        section = entry["section"]
        assert section in ("N", "V", "NV")
        rule = choice["primary"] + choice["reverse"] + choice["festival"]
        assert rule == ("TG" if full else "GT") + ("T" if "N" in section else "G")
        answer = answers.pop(choice["steam_id"])
        t = screen["decode"](answer["text_token"], "InterfaceTextIsLegible",
                             "InterfaceTextIsNotLegible")
        g = screen["decode"](answer["glyph_token"], "ControllerGlyphsMatchDeckDevice",
                             "ControllerGlyphsDoNotMatchDeckDevice")
        if answer["status"] == "read":
            assert int(answer["deck_item_count"]) >= (t is not None) + (g is not None)
        else:
            assert t is None and g is None
        games.append(screen["Game"](title, entry["year"], section, full, rule + "TG", t, g))
    assert not answers
    return games


def reassign(complete):
    # Every selection of the right number of type slots within each year.
    blocks = []
    for year in YEARS:
        group = [g for g in complete if g.year == year]
        k = sum(g.full for g in group)
        scores = []
        for chosen in combinations(range(len(group)), k):
            scores.append(sum(g.text if i in chosen else g.glyph for i, g in enumerate(group)))
        print(year, "type slots", k, "of", len(group), "ways", len(scores))
        blocks.append(scores)
    counts = Counter(sum(outcomes) for outcomes in product(*blocks))
    target = sum(g.scores()[0] for g in complete)
    print("All assignments by score", dict(sorted(counts.items())))
    print("At least the label", sum(n for s, n in counts.items() if s >= target), "of", counts.total())


def possibilities(group):
    # Keep each possible pair of counts of type-only and symbol-only warnings.
    states = {(0, 0)}
    for game in group:
        t = (0, 1) if game.text is None else (game.text,)
        g = (0, 1) if game.glyph is None else (game.glyph,)
        states = {(a + (x > y), b + (x < y))
                  for (a, b), x, y in product(states, t, g)}
    return states


def clues(game):
    return game.full, game.section


def cross_check(earlier, later):
    # Each game's completion is shared across both calculations. Different
    # clue groups have disjoint rosters, so extrema add across groups.
    low_shared = high_shared = low_extra = high_extra = 0
    missing = sum((g.text is None) + (g.glyph is None) for g in earlier + later)
    print("Missing fields", missing, "possible completions", 2 ** missing)
    for key in product((True, False), ("N", "V", "NV")):
        previous = [g for g in earlier if clues(g) == key]
        german = [g for g in later if clues(g) == key]
        first = possibilities(previous)
        second = possibilities(german)
        common, excess = [], []
        for (a, b), (c, d) in product(first, second):
            misses = min(a + c, b + d)
            common.append(misses)
            excess.append(misses - min(a, b) - min(c, d))
        print("Full" if key[0] else "Other", key[1], "festival", len(previous),
              "prize", len(german), "shared misses", (min(common), max(common)),
              "excess", (min(excess), max(excess)))
        low_shared += min(common)
        high_shared += max(common)
        low_extra += min(excess)
        high_extra += max(excess)
    print("Shared minimum", (low_shared, high_shared), "extra", (low_extra, high_extra))


def main():
    games = german_games()
    complete = [g for g in games if g.complete]
    for year in YEARS:
        print(year)
        screen["compare"]([g for g in games if g.year == year])
    print("All years")
    screen["compare"](games)
    reassign(complete)
    screen["decide"](games, complete)
    screen["conflicts"](complete)
    for game in games:
        if game.pattern != "clear":
            print(game.title, game.pattern, "T", game.text, "G", game.glyph)
    old = screen["load"]()
    observed = [g for g in old if g.complete]
    for a, b in product(complete, observed):
        if clues(a) == clues(b) and {a.pattern, b.pattern} == {"type", "symbol"}:
            print("First crossing", a.title, a.pattern, b.title, b.pattern)
            break
    else:
        print("No observed cross-jury conflict")
    print("Both fields observed")
    cross_check(observed, complete)
    print("All missing fields free")
    cross_check(old, games)


if __name__ == "__main__":
    if hasattr(stdout, "reconfigure"):
        stdout.reconfigure(encoding="utf-8")
    main()
