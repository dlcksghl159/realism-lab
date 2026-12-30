"""Read-only replay of the hand-coded comparison, probe and diagram."""

from collections import Counter
from fractions import Fraction
from pathlib import Path
import csv
import re

from figure import figure
from probe import BASE, CHALLENGE, require, table


ROOT = Path(__file__).resolve().parent
IDS = [2533, 3010, 3612, 3723, 4146, 4573, 4928, 5576, 5947, 6548, 7032, 8273]
ORDER = "tilt turn fraction density offset spin fade crowd path history".split()


def read(name):
    return (ROOT / name).read_text(encoding="utf-8")


def rows(name, header):
    records = csv.DictReader(read(name + ".tsv").splitlines(), delimiter="\t")
    require(records.fieldnames == header.split(), name + " header")
    out = list(records)
    require(all(None not in r and all(r.values()) for r in out), name + " fields")
    return out


def sample():
    frame = rows("frame", "tracker id")
    require(Counter(r["tracker"] for r in frame) == {"native": 31, "shaders": 1, "js": 83},
            "source frame")
    js = [r["id"] for r in frame if r["tracker"] == "js"]
    numbers = sorted(int(n) for n in js if re.fullmatch(r"[0-9]+", n))
    require(len(numbers) == len(set(numbers)) == 82 and "5911a" in js, "frame exclusions")
    chosen = [numbers[(2 * j + 1) * len(numbers) // 24] for j in range(12)]
    require(chosen == IDS, "midpoint sample")


def controls(data, expected):
    require([int(r["id"]) for r in data] == expected, "missing or repeated source")
    codes = {}
    for r in data:
        words = [] if r["codes"] == "-" else r["codes"].split()
        require(words == [k for k in ORDER if k in words], "unknown or repeated condition")
        codes[int(r["id"])] = set(words)
    return codes


def compare(left, right):
    """Shift the scene index only. Count shared controls, including shift zero."""
    scores = [sum(len(left[n] & right[IDS[(i + shift) % len(IDS)]])
                  for i, n in enumerate(IDS)) for shift in range(len(IDS))]
    only_left = [(n, k) for n in IDS for k in ORDER if k in left[n] - right[n]]
    only_right = [(n, k) for n in IDS for k in ORDER if k in right[n] - left[n]]
    empty = sum(not (left[n] | right[n]) for n in IDS)
    return only_left, only_right, empty, scores


def review():
    sample()
    titles = rows("titles", "id kind codes title_reading")
    require(all(r["kind"] == "issue" for r in titles), "mixed issue types")
    short = controls(titles, IDS)
    scenes = controls(rows("scenes", "id codes scene_reading"), IDS)
    notes = rows("notes", "id line codes release_reading")
    cross = controls(notes, [3010, 3723, 5947, 6548])
    require([int(r["line"]) for r in notes] == [1569, 1382, 841, 741], "release lines")
    combined = {n: short[n] | cross.get(n, set()) for n in IDS}
    require(combined == short, "release links added a control")
    lost, gained, empty, scores = compare(combined, scenes)
    require(lost == [(3010, "history")] and empty == 5, "strict misses")
    require(scores == [2, 1, 0, 0, 1, 1, 0, 1, 0, 1, 1, 1], "strict pairing")
    audit = rows("audit", "id code opening reason")
    keys = [(int(r["id"]), r["code"]) for r in audit]
    require(keys == gained and len(keys) == 6, "audit coverage")
    require(all(r["opening"] in ("yes", "no") for r in audit), "audit status")
    supported = [key for key, r in zip(keys, audit) if r["opening"] == "yes"]
    require(supported == [(2533, "history")], "strict choice")

    broad = {n: set(combined[n]) for n in IDS}
    for n, code in [(2533, "history"), (3612, "fade"), (3723, "fade"),
                    (4928, "density"), (6548, "crowd")]:
        broad[n].add(code)
    lost, gained, empty, scores = compare(broad, scenes)
    require((len(lost), len(gained), empty) == (3, 3, 3), "permissive counts")
    require(scores == [5, 2, 0, 0, 1, 2, 1, 1, 0, 1, 2, 3], "permissive pairing")
    require(not set(gained).intersection(supported) and gained[0] == (3612, "crowd"),
            "permissive choice")
    print("12 pairs, 4 release links. Strict choice 2533 history. No permissive support.")


def replay():
    actual = table(BASE | CHALLENGE, (False, True))
    require(actual == read("results.tsv"), "results.tsv differs from replay")
    counts = rows("results", "order view scene pick deck gaps first_wrong cycle split stable_wrong")
    require(len(counts) == 80, "incomplete trial grid")
    for row in counts:
        flat = row["view"] == "map"
        total = 6912 if flat else 4744
        gaps = 3024 if flat else (1882 if row["order"] == "base" else 2270)
        require((int(row["deck"]), int(row["gaps"])) == (total, gaps), "coverage")
        key = row["scene"], row["pick"]
        cycle = key == ("paint", "display")
        split = key == ("glow", "display")
        wrong = (key == ("open", "start") or
                 (key[0] in ("slats", "glow", "open") and key[1] == "rectangle"))
        actual = [int(row[k]) for k in ("first_wrong", "cycle", "split", "stable_wrong")]
        require(actual == [gaps * bad for bad in (wrong, cycle, split, wrong)], str(key))
    require(figure() == read("picks.svg"), "diagram differs from replay")
    print("80 rows and diagram agree. Alternation at 3024 map and 1882 or 2270 board addresses.")


def area():
    """Post-result check. No inverse picking, samples or transition rules."""
    def strip(width, start, end):
        z0, z1 = (9 + Fraction(4, 5) * v for v in (start, end))
        projected = width * 108**2 * Fraction(27, 8) * (1 / z0**2 - 1 / z1**2)
        y_change = 108 * Fraction(3, 5) * (end / z1 - start / z0)
        mean_width = 54 * width * (1 / z0 + 1 / z1)
        require(projected == y_change * mean_width, "continuous area cross-check")
        return projected

    total = strip(8, -3, 3)
    base = sum(strip(7, v, v + 1) for v in (-2, 0, 2)) / total
    reverse = sum(strip(7, v, v + 1) for v in (-3, -1, 1)) / total
    flat = Fraction(7 * 3, 8 * 6)
    require(base + reverse == 2 * flat and flat == Fraction(3024, 6912), "gap areas")
    sampled = (Fraction(1882, 4744), Fraction(2270, 4744))
    require(base < sampled[0] < flat < sampled[1] < reverse, "sampling direction")
    values = [round(10000 * x) for x in (base, reverse, *sampled)]
    require(values == [3743, 5007, 3967, 4785], "board fractions")
    print("Continuous board gaps 37.43% and 50.07%. Pixel centers 39.67% and 47.85%.")


if __name__ == "__main__":
    review()
    replay()
    area()
