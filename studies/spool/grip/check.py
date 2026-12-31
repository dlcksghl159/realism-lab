"""A second model of these twelve trips. Python 3.10+, no browser."""
import csv
from itertools import product
from pathlib import Path

from picture import draw

ROOT = Path(__file__).resolve().parent
TESTS = {
    "two": ("tap", [[0, 0], [84, 84]]),
    "two-soft": ("tap", [[0, 2], [84, 86]]),
    "abort-soft": ("none", [[0, 2], [84, 86]]),
    "soft-land": ("tap", [[0, 0], [84, 89]]),
    "out": ("drag", [[0, 45, 84]]),
    "last": ("drag", [[0, 84]]),
    "give-back": ("none", [[0, 45, 2], [84, 86]]),
    "short-return": ("none", [[0, 9, 2], [84, 86]]),
    "abort-site": ("none", [[0, 0], [84, 64, 84]]),
    "outside": ("none", [[0, 45, -19], [84, 84]]),
    "clear": ("none", [[0, 0], [0, 0], [84, 84]]),
    "miss-site": ("none", [[0, 0], [95, 97], [84, 84]]),
}
METHODS = "both", "tap", "drag"
RADII = 0, 2, 4, 5, 6, 8, 9, 12


def model(strokes, method, radius, ends=False, leave=False):
    held = False
    log = ""
    for stroke in strokes:
        a, b = stroke[0], stroke[-1]
        if abs(a) > 12 and not held:
            log += "."
            continue
        excursion = abs(b-a) if ends else max(abs(x-a) for x in stroke)
        before, held = held, False
        if excursion > radius:
            if abs(a) <= 12 and abs(b-84) <= 12 and method != "tap":
                log += "D"
            else:
                held = leave and abs(a) <= 12 and method == "both"
                log += "X"
        elif max(abs(a), abs(b)) <= 12 and method != "drag" and not before:
            held = True
            log += "S"
        elif before and max(abs(a-84), abs(b-84)) <= 12:
            log += "T"
        else:
            log += "X"
    assert log.count("D") + log.count("T") <= 1
    outcome = "drag" if "D" in log else "tap" if "T" in log else "none"
    return outcome, int(held), log


def main():
    with (ROOT/"trips.tsv").open(encoding="utf8") as f:
        actual = list(csv.reader(f, delimiter="\t"))
    expected = [["method", "travel", "trace", "goal", "result", "selected", "history"]]
    misses = []
    for method, travel in product(METHODS, RADII):
        wrong = []
        for name, (goal, strokes) in TESTS.items():
            outcome, held, log = model(strokes, method, travel)
            if outcome != goal or held:
                wrong.append(name)
            expected.append([method, str(travel), name, goal, outcome, str(held), log])
        if method == "both":
            misses.append(len(wrong))
    assert expected == actual
    assert misses == [2, 2, 2, 1, 1, 1, 2, 2]
    for alternate in ({}, {"ends": True}, {"leave": True}):
        errors = [name for name, (goal, steps) in TESTS.items()
                  if model(steps, "both", 6, **alternate)[:2] != (goal, 0)]
        print(alternate, errors)
        if alternate.get("ends"):
            assert errors == ["abort-soft", "give-back", "short-return", "abort-site"]
        elif alternate.get("leave"):
            assert errors == ["abort-soft", "give-back", "short-return", "outside"]
        else:
            assert errors == ["abort-soft"]
    assert (ROOT / "distance.svg").read_text("utf8") == draw()
    print(len(actual)-1, "paths and the distance illustration match.")


if __name__ == "__main__":
    main()
