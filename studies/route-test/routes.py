"""Rebuild question lists and test their sensitivity on the saved issue IDs."""

import csv
from collections import Counter
from dataclasses import dataclass
from itertools import combinations, product
from pathlib import Path

HERE = Path(__file__).resolve().parent
MENU = "ABCDEFGHIJKL"
PROJECTS = {
    "ddnet": "ddnet/ddnet",
    "luanti": "luanti-org/luanti",
    "osu": "ppy/osu",
    "openra": "OpenRA/OpenRA",
}


def need(ok, detail):
    if not ok:
        raise ValueError(detail)


def read(name):
    return (HERE / name).read_text(encoding="utf-8")


def table(stem):
    return list(csv.DictReader(read(stem + ".tsv").splitlines(), delimiter="\t"))


def centered(ids):
    n = len(ids)
    return ids if n <= 6 else [ids[(2 * i + 1) * n // 12] for i in range(6)]


def sample():
    """Screen the raw returns, drop duplicates, then take centered ranks."""

    def numbers(cell):
        ids = [] if cell == "-" else list(map(int, cell.split(",")))
        need(ids == sorted(set(ids)), cell)
        return ids

    retained, plans, rejected = {}, {"primary": [], "extension": [], "rest": []}, []
    index = table("index")
    need(
        [(r["project"], r["route"]) for r in index] == list(product(PROJECTS, ("tech", "lang"))),
        "Index order",
    )
    for row in index:
        project, route = row["project"], row["route"]
        raw, drops = numbers(row["raw"]), numbers(row["nonmatch"])
        need(set(drops) <= set(raw), "Title filter")
        rejected += [(project, n) for n in drops]
        eligible = [n for n in raw if n not in drops]
        overlap = [n for n in eligible if (project, n) in retained]
        need(overlap == numbers(row["overlap"]), "Duplicate returns")
        frame = [n for n in eligible if n not in overlap]
        selected = centered(frame)
        stage = "primary" if project in ("ddnet", "luanti") else "extension"
        for n in frame:
            retained[project, n] = route
            plans[stage if n in selected else "rest"].append((project, n))
    return retained, plans, rejected


@dataclass(frozen=True)
class Issue:
    project: str
    number: int
    route: str
    direct: frozenset[str]
    possible: frozenset[str]


def cases():
    def letters(s):
        if s == "-":
            return frozenset()
        need(s and s == "".join(sorted(set(s))) and set(s) <= set(MENU + "Z"), s)
        return frozenset(s)

    retained, plans, rejected = sample()
    for project, n in [*retained, *rejected]:
        need(
            f"(https://github.com/{PROJECTS[project]}/issues/{n})" in read("reports.md"),
            f"Missing report link {project} {n}",
        )
    stages = []
    for name, keys in plans.items():
        rows = table(name)
        need(keys == [(r["project"], int(r["issue"])) for r in rows], f"Sample {name}")
        stage = []
        for key, row in zip(keys, rows):
            d, p = letters(row["direct"]), letters(row["possible"])
            need(not (d & p), key)
            stage.append(Issue(*key, retained[key], d, p))
        stages.append(stage)
    need(sum(bool(r.direct) for r in stages[0]) < 4, "Extension gate closed")
    return stages


def selections(size=3, reading="direct"):
    """Every tied optimal list in menu order, under the shared test budget."""
    pages = table("manuals")
    need("".join(r["probe"] for r in pages) == MENU, "Check order")
    rankings = []
    for pair in [("sdl", "godot"), ("microsoft", "apple")]:
        rank = {}
        for page in pages:
            k = page["probe"]
            grades = [int(page[p]) for p in pair]
            need(set(grades) <= {0, 1, 2}, k)
            if reading == "promote" and "sdl" in pair:
                if k == "J":
                    grades[0] = 2
                if k == "F":
                    grades[1] = 2
            if reading == "wide":
                grades = [2 if grade else 0 for grade in grades]
            if reading == "pages":
                grades = [grade if grade == 2 else 0 for grade in grades]
            if 2 in grades:
                rank[k] = grades.count(2), grades.count(1)
        rankings.append(rank)
    size = min(size, *map(len, rankings))
    choices = []
    for rank in rankings:
        best = sorted(rank.values(), reverse=True)[:size]
        choices.append(
            [
                "".join(s)
                for s in combinations(rank, size)
                if sorted((rank[k] for k in s), reverse=True) == best
            ]
        )
    return choices


def extra(issue, rule="direct"):
    if rule == "field" and (issue.project, issue.number) == ("ddnet", 1008):
        return set()
    marks = issue.direct
    if rule in ("wide", "actions"):
        marks = marks | (issue.possible - {"Z"})
    if rule in ("wide", "routine") and "Z" in issue.possible:
        return set()
    return set() if rule != "repeat" and "Z" in marks else marks - {"Z"}


def score(issues, selected, rule="direct"):
    reports, pairs = 0, set()
    for issue in issues:
        hits = extra(issue, rule).intersection(selected)
        reports += bool(hits)
        pairs.update((issue.project, k) for k in hits)
    return reports, len(pairs)


def uniform(issues, size=3):
    return Counter(score(issues, s)[0] for s in combinations(MENU, size))


def fitted(issues, rule="direct"):
    """All highest scoring menus on the reports already opened."""
    rows = [r for r in issues if extra(r, rule)]
    scores = {"".join(s): score(rows, s, rule)[0] for s in combinations(MENU, 3)}
    best = max(scores.values())
    return [s for s, n in scores.items() if n == best]


def replay(issues, rule="direct"):
    """Compare fixed lists with the best and worst tied fits on omitted reports."""
    pool = [r for r in issues if r.project == "osu" and r.route == "tech"]
    need(all(not extra(r, rule) for r in issues if r.route == "lang"), "Language score")
    fixed = [r for r in issues if r.project != "osu"]
    (game,), (keys,) = selections()
    counts = {game: Counter(), keys: Counter()}
    for chosen in combinations(pool, 6):
        unseen = [r for r in pool if r not in chosen]
        choices = fitted(fixed + list(chosen), rule)
        scores = [score(unseen, s, rule)[0] for s in choices]
        for s in counts:
            held = score(unseen, s, rule)[0]
            side = "above" if held > max(scores) else "below" if held < min(scores) else "within"
            counts[s][side] += 1
    return counts


def margin(issues):
    """Keyboard minus implementation, for all size-matched samples in each stratum."""
    (game,), (keys,) = selections()
    totals = Counter({0: 1})
    for project, route in product(PROJECTS, ("tech", "lang")):
        pool = [r for r in issues if r.project == project and r.route == route]
        differences = Counter(
            score(s, keys)[0] - score(s, game)[0] for s in combinations(pool, min(6, len(pool)))
        )
        updated = Counter()
        for (a, n), (b, m) in product(totals.items(), differences.items()):
            updated[a + b] += n * m
        totals = updated
    return totals


def comparisons(primary, extension, rest):
    cols = ["manuals", "issues", "game", "keys"]
    for sample_name in ("primary", "extension", "rest"):
        for side in ("game", "keys"):
            cols.extend([f"{sample_name}_{side}_reports", f"{sample_name}_{side}_pairs"])
    lines = ["\t".join(cols)]
    for reading, rule in [
        ("direct", x) for x in ("direct", "field", "routine", "actions", "wide", "repeat")
    ] + [("promote", "direct"), ("wide", "direct"), ("wide", "wide"), ("pages", "direct")]:
        sizes = [1, 2, 3] if reading == rule == "direct" else [3]
        for size in sizes:
            for game, keys in product(*selections(size, reading)):
                row = [reading, rule, game, keys]
                for issues in (primary, extension, rest):
                    for tests in (game, keys):
                        row.extend(map(str, score(issues, tests, rule)))
                lines.append("\t".join(row))
    return "\n".join(lines) + "\n"
