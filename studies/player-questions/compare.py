"""Apply the published source judgments to the retrieved candidates."""

from collections import Counter

import search

URL = "https://docs.xbox.com/build/game-principles/accessibility/xag-deep-dives/xag-"
GUIDES = {
    "101": "text-display",
    "102": "contrast",
    "103": "additional-cues",
    "105": "audio-accessibility",
    "107": "input",
    "108": "difficulty-options",
    "109": "objective-clarity",
    "112": "ui-navigation",
    "114": "ui-context",
    "117": "visual-distractions-motion",
}
REPORTS = {
    "2": "kirby-star-allies",
    "3": "kirby-und-das-vergessene-land",
}


def priority(code):
    """When two instructions tie, max keeps the first one in reading order."""
    present = tuple(letter in code for letter in "TCO")
    return sum(present), *present


def picked(codes):
    return max(codes, key=priority)


def options(row):
    code = row["match"]
    other = row["other"]
    return (code,) if other == "." else (code, other)


def relabel(row, variant):
    choices = options(row)
    if variant == "lower":
        return min(choices, key=priority)
    if variant == "upper":
        return max(choices, key=priority)
    if variant != "base":
        raise ValueError(variant)
    return choices[0]


def group(question):
    return tuple(question[part] for part in ("task", "condition", "observe"))


def coverage(questions, scores):
    return Counter(
        route for row in questions for route, code in scores[row["key"]].items() if code == "TCO"
    )


def distinct(questions, scores):
    found = {
        (route, group(q))
        for q in questions
        for route, code in scores[q["key"]].items()
        if code == "TCO"
    }
    return Counter(route for route, _ in found)


def ratings(order, choices, guides, ranks, variant="base"):
    short = {r["key"]: r["short"] for r in order}
    labels = {(r["key"], r["note"]): relabel(r, variant) for r in choices}
    pages = {(r["key"], r["chapter"]): relabel(r, variant) for r in guides}
    pool = frozenset(search.pool(ranks))
    results = {}
    for row in order:
        key = row["key"]
        slots = ranks[key]

        def mark(note, key=key):
            return labels.get((key, note), "0")

        six = picked(mark(n) for n, _, _ in slots[:6])
        guide = picked(pages[key, c] for c in row["chapters"].split(","))
        results[key] = {
            "summary": short[key],
            "first": mark(slots[0][0]),
            "six": six,
            "pool": picked(mark(n) for n, _, _ in slots if n in pool),
            "guide": guide,
            "either": picked((six, guide)),
        }
    return results


def label(x):
    if x == "TCO":
        return "**TCO**"
    return x if x != "0" else "\N{EN DASH}"


def ranking(choices, ranks):
    """Build the exercise table embedded in matches.md."""
    lines = [
        "| Test | 1 | 2 | 3 | 4 | 5 | 6 |",
        "| --- | --- | --- | --- | --- | --- | --- |",
    ]
    marks = {(r["key"], r["note"]): r["match"] for r in choices}
    for key, notes in search.shortlist(ranks).items():
        cells = [f"[{n}][{n}] {label(marks[key, n])}" for n in notes]
        lines.append(f"| {key} | " + " | ".join(cells) + " |")
    return "\n".join(lines)


def references(ranks):
    return "\n".join(
        f"[{note}]: https://dlcksghl159.github.io/realism-lab/library/?note={note}#results"
        for note in sorted(search.pool(ranks))
    )


def short_readings(order):
    root = "https://www.gaming-ohne-grenzen.de/spiele/uebersicht/"
    lines = ["| Summary | Match | What survives |", "| --- | --- | --- |"]
    for r in order:
        key = r["key"]
        url = root + REPORTS[key[0]] + "/#overview"
        lines.append(f"| [{key}]({url}) | {label(r['short'])} | {r['why']} |")
    return "\n".join(lines)


def chapters(guides):
    lines = ["| Test | XAG | Match | What following it would check |", "| --- | --- | --- | --- |"]
    for r in guides:
        ch = r["chapter"]
        url = URL + ch + "-" + GUIDES[ch]
        lines.append(f"| {r['key']} | [{ch}]({url}) | {label(r['match'])} | {r['reason']} |")
    return "\n".join(lines)


def totals(questions, base, lower, upper):
    raw = coverage(questions, base)
    unique = distinct(questions, base)
    lo = distinct(questions, lower)
    hi = distinct(questions, upper)
    lines = [
        "| Reading route | Sections out of 8 | Distinct tests out of 7 | Distinct with other readings |",
        "| --- | ---: | ---: | ---: |",
    ]
    for code, title in (
        ("summary", "Short account"),
        ("first", "First exercise"),
        ("six", "Best of six"),
        ("pool", "Best of 36"),
        ("guide", "Selected guidance"),
        ("either", "Best of six or guidance"),
    ):
        band = f"{lo[code]} to {hi[code]}" if code != "summary" else "See note below"
        lines.append(f"| {title} | {raw[code]} | {unique[code]} | {band} |")
    return "\n".join(lines)


def describe(key, questions, data, ranks, order, choices, guides):
    q = next(row for row in questions if row["key"] == key)
    print(f"\n{key}\nT  {q['task']}\nC  {q['condition']}\nO  {q['observe']}")
    print("Near miss   " + q["near_miss"])
    row = next(r for r in order if r["key"] == key)
    print(f"Summary {row['short']}   {row['why']}")
    for row in guides:
        if row["key"] == key:
            print(f"XAG {row['chapter']}  {' / '.join(options(row))}   {row['reason']}")
    print("\nRank   Families   Rarity   ID   Match or alternatives")
    marks = {r["note"]: r for r in choices if r["key"] == key}
    titles = {r["id"]: r["tag"] for r in search.notebook()}
    for idx, (note, count, rarity) in enumerate(ranks[key], start=1):
        if note in marks:
            r = marks[note]
            print(f"\n{idx:4}   {count:8}   {rarity:6}   {note}   {' / '.join(options(r))}")
            print(titles[note])
            print(data[note].removeprefix(titles[note] + " "))
            words = search.tokens(data[note])
            starts = []
            for letter, family in zip("TCO", search.families(q), strict=True):
                hits = sorted(stem for stem in family if any(w.startswith(stem) for w in words))
                starts.append(letter + " (" + (", ".join(hits) or "-") + ")")
            print("Matched stems   " + "   ".join(starts))
            print("Judgment   " + r["reason"])
