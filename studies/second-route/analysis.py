"""An editorial comparison at the request level. No network and no language model calls."""

from collections import Counter
from pathlib import Path
from itertools import permutations

HERE = Path(__file__).resolve().parent
METHODS = "ABCDE"
CASES = [f"N{i:02}" for i in range(1, 28)]


def read(name):
    head, *body = (HERE / (name + ".tsv")).read_text(encoding="utf8").splitlines()
    return [dict(zip(head.split("\t"), row.split("\t"), strict=True)) for row in body]


def encode(rows):
    return "".join("\t".join(map(str, row)) + "\n" for row in rows)


def judgments():
    people = []
    for key in ["sand", "fog"]:
        people.append({r["item"]: r["grade"] for r in read(key)})
    return {item: x + people[1][item] for item, x in people[0].items()}


def lists():
    observations = {(m, c): [] for m in METHODS for c in CASES}
    for entry in read("links"):
        if entry["item"] != "-":
            group = observations[entry["method"], entry["id"]]
            assert int(entry["rank"]) == len(group) + 1
            group.append(entry["item"])
    return observations


def score():
    ratings = judgments()
    runs = lists()
    table = [
        (
            "method",
            "requests",
            "d1",
            "d3",
            "x1",
            "empty",
            "sand_d1",
            "sand_d3",
            "fog_d1",
            "fog_d3",
            "sand_x1",
            "fog_x1",
            "shown",
            "disputed",
            "d3_exclusive",
            "mean_chars",
            "max_chars",
        )
    ]
    matrix = [("id", "method", "items", "votes", "first_agreed_D", "agreed_X_first", "unique_D")]
    successes = {}
    failures = {}
    cards = {r["item"]: r for r in read("cards")}
    for method in METHODS:
        first, top, wrong, unique = set(), set(), set(), set()
        seen = []
        single = Counter()
        for c in CASES:
            group = runs[method, c]
            seen.extend(group)
            grades = [ratings[k] for k in group]
            other = {k for m in METHODS if m != method for k in runs[m, c]}
            solo = [k for k in group if ratings[k] == "DD" and k not in other]
            if grades[:1] == ["DD"]:
                first.add(c)
            if grades[:1] == ["XX"]:
                wrong.add(c)
            if "DD" in grades:
                top.add(c)
            if solo:
                unique.add(c)
            for j in range(2):
                if grades:
                    single[j, "d1"] += grades[0][j] == "D"
                    single[j, "d3"] += any(g[j] == "D" for g in grades)
                    single[j, "x1"] += grades[0][j] == "X"
            matrix.append(
                (
                    c,
                    method,
                    " ".join(group) or "-",
                    " ".join(grades) or "-",
                    (grades.index("DD") + 1) if "DD" in grades else "-",
                    int(c in wrong),
                    " ".join(solo) or "-",
                )
            )
        sizes = [len(cards[k]["title"]) + len(cards[k]["test"]) for k in seen]
        table.append(
            (
                method,
                len(CASES),
                len(first),
                len(top),
                len(wrong),
                sum(not runs[method, c] for c in CASES),
                single[0, "d1"],
                single[0, "d3"],
                single[1, "d1"],
                single[1, "d3"],
                single[0, "x1"],
                single[1, "x1"],
                len(seen),
                sum(ratings[k][0] != ratings[k][1] for k in seen),
                len(unique),
                f"{sum(sizes) / len(sizes):.1f}" if sizes else "-",
                max(sizes, default=0),
            )
        )
        successes[method] = top
        failures[method] = wrong

    def names(items):
        return " ".join(sorted(items)) or "-"

    pairs = [
        (
            "first",
            "second",
            "kept",
            "gained",
            "lost",
            "net",
            "gained_ids",
            "lost_ids",
            "union_d3",
            "new_X_first",
            "removed_X_first",
        )
    ]
    for a, b in permutations(METHODS, 2):
        one, two = successes[a], successes[b]
        pairs.append(
            (
                a,
                b,
                len(one & two),
                len(two - one),
                len(one - two),
                len(two) - len(one),
                names(two - one),
                names(one - two),
                len(two | one),
                names(failures[b] - failures[a]),
                names(failures[a] - failures[b]),
            )
        )
    selected = (
        "D"
        if len(successes["D"]) - len(successes["C"]) >= 2
        and len(failures["D"]) <= len(failures["C"])
        else "C"
    )
    chosen = successes[selected]
    passes = (
        all(len(chosen) - len(successes[m]) >= 4 for m in "AB")
        and 2 * len(chosen) >= len(CASES)
        and len(successes["A"] - chosen) <= 2
        and len(failures[selected]) <= len(failures["A"])
    )
    return (
        {"scores": table, "matrix": matrix, "paired": pairs},
        successes,
        failures,
        selected,
        passes,
    )


if __name__ == "__main__":
    import sys

    tables, hits, wrong, candidate, promote = score()
    if sys.argv[1:] == ["--write"]:
        for name, out in tables.items():
            with (HERE / (name + ".tsv")).open("x", encoding="utf8", newline="") as f:
                f.write(encode(out))
    print(encode(tables["scores"]))
    print(
        encode(
            [
                r
                for r in tables["paired"]
                if (r[0] + r[1]) in ("AB", "AC", "AD", "AE", "BC", "CD", "CE", "DE")
            ]
        )
    )
    print(Counter(judgments().values()))
    print("passage candidate", candidate, "promote", promote)
    print("No shared direct test on any list", sorted(set(CASES) - set.union(*hits.values())))
    print("Only the reader", sorted(hits["E"] - set.union(*(hits[m] for m in "ABCD"))))
    print("Only the automatic routes", sorted(set.union(*(hits[m] for m in "ABCD")) - hits["E"]))
