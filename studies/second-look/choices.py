"""Select the shortest complete lists from saved pairs. No browser required."""

from csv import DictReader
from itertools import combinations, product
from pathlib import Path
import sys


ROOT = Path(__file__).resolve().parent
FAMILIES = "ABCDEF"
ENGINES = ("chromium", "firefox", "webkit")
SUGGESTED = dict(zip(FAMILIES, (5, 8, 8, 1, 4, 6)))
GOALS = ("detect", "flags", "images")
SLOTS = tuple(range(1, 9))
SETS = [choice for size in range(9) for choice in combinations(SLOTS, size)]
assert len(SETS) == 256


def rows(engine):
    with (ROOT / (engine + ".tsv")).open(encoding="utf8") as f:
        return list(DictReader(f, delimiter="\t"))


def distances(data, cutoff):
    graph = {}
    for row in data:
        key = (int(row["slot"]), int(row["phase"]), row["kind"], row["left"] + row["right"])
        flag = int(row["blocks"]) >= cutoff if cutoff else int(row["pixels"]) > 0
        graph.setdefault(key, []).append(flag)
    assert len(graph) == 16 * 10 + 8
    unstable = []
    result = {}
    for key, flags in graph.items():
        if key[2] == "repeat":
            assert len(flags) == 1
            if flags[0]:
                unstable.append(key)
        else:
            assert len(flags) == 2
            if flags[0] != flags[1]:
                unstable.append(key)
            result[key] = flags[0]
    return result, unstable


def opportunities(graph, phase):
    cards = {}
    for n in SLOTS:
        def differs(a, b):
            return graph[(n, phase, "pair", a + b)]
        if differs("C", "A"):
            continue
        x = differs("C", "X") and differs("A", "X")
        y = differs("C", "Y") and differs("A", "Y")
        cards[n] = (x, y, x != y, differs("X", "Y"))
    return cards


def succeeds(cards, choice, goal):
    if choice is None or any(n not in cards for n in choice):
        return False
    tests = {"detect": (0, 1), "flags": (0, 1, 2), "images": (0, 1, 3)}
    return all(any(cards[n][i] for n in choice) for i in tests[goal])


def solve(cards, goal):
    valid = [key for key in SETS if succeeds(cards, key, goal)]
    if not valid:
        return None, 0
    first = valid[0]
    return first, sum(len(row) == len(first) for row in valid)


def label(choice):
    return "".join(map(str, choice)) if choice else "-"


def study():
    plans = [["engine", "game", "cutoff", "goal", "one", "one_ok", "best", "ties", "same_next",
              "best_next", "ties_next", "neighbors_changed"]]
    cards = [["engine", "game", "cutoff", "phase", "slot", "eligible", "x", "y", "split", "direct"]]
    exceptions = [["engine", "game", "cutoff", "slot", "phase", "kind", "pair"]]
    for engine in ENGINES:
        data = rows(engine)
        assert len(data) == 6 * 272
        for family, cutoff in product(FAMILIES, (16, 0, 64)):
            subset = [r for r in data if r["game"] == family]
            graph, failures = distances(subset, cutoff)
            if failures:
                for key in failures:
                    exceptions.append([engine, family, cutoff, *key])
                continue
            sets = [opportunities(graph, phase) for phase in (0, 1)]
            base, other = sets
            for phase in (0, 1):
                for n in SLOTS:
                    active = n in sets[phase]
                    bits = list(map(int, sets[phase][n])) if active else ["-"] * 4
                    cards.append([engine, family, cutoff, phase, n, int(active), *bits])
            for goal in GOALS:
                first, tied = solve(base, goal)
                nxt, tied_next = solve(other, goal)
                picked = SUGGESTED[family]
                plans.append([
                    engine, family, cutoff, goal, picked, int(succeeds(base, (picked,), goal)),
                    label(first), tied, int(succeeds(other, first, goal)) if first else "-",
                    label(nxt), tied_next, sum(graph[n, 1, "neighbor", "CC"] for n in SLOTS),
                ])
    return {"choices": plans, "cards": cards, "unstable": exceptions}


def main():
    write = sys.argv[1:] == ["--write"]
    if sys.argv[1:] and not write:
        raise SystemExit("Use --write once or pass no arguments to verify.")
    report = study()
    for kind, matrix in report.items():
        text = "".join("\t".join(map(str, row)) + "\n" for row in matrix)
        file = ROOT / f"{kind}.tsv"
        if write:
            with file.open("x", encoding="utf-8", newline="\n") as f:
                f.write(text)
        assert file.read_text(encoding="utf-8") == text
        print(kind, len(matrix) - 1)
    for row in report["choices"]:
        if row[0] == "chromium" and row[2] == 16:
            print(*row[1:])


if __name__ == "__main__":
    main()
