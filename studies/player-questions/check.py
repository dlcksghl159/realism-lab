"""Read-only verification of the selection, editorial tables and synthetic camera trials."""

import argparse
import re
import sys
import unicodedata
import xml.etree.ElementTree as ET
from collections import Counter
from fractions import Fraction as F
from functools import cache
from hashlib import sha256

if __name__ == "__main__":
    sys.dont_write_bytecode = True
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")

import compare
import figure
import search
import turn
from search import require, saved, table

QUESTIONS = ["2H", "2U", "2V", "2C", "3H", "3U", "3V", "3C"]
BOOK = "046a226fa726338576cb5a212d8df7889e844b3a399f7f9e39310e99e4aa7b1d"
FROZEN = {
    "cards.md": "61d8cbb5c84c2fa29e77a9b849a1fe103acc89e8124de22b78cff835371fb82c",
    "choices.tsv": "8fc5047472ab4ff75c48cda899ed0ccb5b76c0b72966e423470eb3c93d49809d",
    "guides.tsv": "62dfed415ecbc207e97312a1fc810000a15ebe8872c5d748100be760bd35efde",
    "index.tsv": "c98fe0eb1771baa8fe3fcba8b1de4b99fb9eff2b13291fc2722416c5d004a110",
    "plan.md": "facea6a229df3cc10fac37886a46d9cb42289bef750176d48a712b01d7bed2e8",
    "questions.tsv": "fc4caa7569919f8bdff6bf7f64f59e15f19dd94146639c76f7b2a0715a9a6345",
    "reading-order.tsv": "1809992b14519932cee928fd3b4af16ff92002378fc83bfc44f47e817b1f3087",
    "turn-plan.md": "b1a395f86ffa105c1d84956458549e2e5a2ead62045f43685f714257a005f933",
}


def direct_search(data, questions):
    """Check the prefix index by scanning for each stem at a word start."""
    texts = {k: unicodedata.normalize("NFKC", t).casefold() for k, t in data.items()}
    lookup = {}
    out = {}
    for row in questions:
        weights = {k: [] for k in texts}
        for field in search.FAMILIES:
            group = Counter()
            for stem in row[field].split():
                if stem not in lookup:
                    pattern = re.compile(r"(?<![a-z0-9])" + re.escape(stem))
                    lookup[stem] = [k for k, text in texts.items() if pattern.search(text)]
                present = lookup[stem]
                for k in present:
                    group[k] = max(group[k], 1 + len(data) - len(present))
            for k, w in group.items():
                weights[k].append(w)
        ordered = sorted(weights, key=lambda k: (-len(weights[k]), -sum(weights[k])))
        out[row["key"]] = [(k, len(weights[k]), sum(weights[k])) for k in ordered]
    return out


def check_frame():
    for name, digest in FROZEN.items():
        require(
            sha256(saved(name).encode()).hexdigest() == digest,
            f"Recheck changed source record {name}",
        )
    index = table("index.tsv")
    names = [r["slug"] for r in index]
    require([int(r["position"]) for r in index] == list(range(1, 39)), "Index positions")
    require(len(set(names)) == 38 and names[14:16] == list(compare.REPORTS.values()), "Pair")
    prefixes = Counter(k.split("-")[0] for k in names)
    require(
        [k for k, v in prefixes.items() if v > 1] == ["forza", "kirby", "mario", "super"],
        "Repeated prefixes",
    )
    require(max(prefixes.values()) == 2, "Changed prefix group")


def check_reading(question=None):
    check_frame()
    q, o, c, g = map(table, ("questions.tsv", "reading-order.tsv", "choices.tsv", "guides.tsv"))
    require([r["key"] for r in q] == [r["key"] for r in o] == QUESTIONS, "Question order")
    require(
        len(set(map(compare.group, q))) == 7 and compare.group(q[0]) == compare.group(q[4]),
        "Distinct tests",
    )
    data = search.exercises()
    require(search.signature(data) == BOOK, "English titles, exercises or IDs changed")
    ranks = search.rank(data, q)
    require(ranks == direct_search(data, q), "Prefix and direct search disagree")
    first_ties = [k for k, r in ranks.items() if r[0][1:] == r[1][1:]]
    require(first_ties == ["2U"] and ranks["2U"][0][1:] == (3, 2924), "First-place tie")
    edges = {
        k: [n for n, f, w in r[6:] if (f, w) == r[5][1:]]
        for k, r in ranks.items()
        if r[5][1:] == r[6][1:]
    }
    require(
        edges == {"3U": ["p911", "p973"]} and ranks["3U"][5] == ("p703", 2, 1979), "Tie at cutoff"
    )
    followup = [ranks["3C"][r - 1][0] for r in (7, 40, 59)]
    require(followup == ["p690", "n174", "p974"], "Follow-up exercise ranks")
    expected = [(k, n) for k, notes in search.shortlist(ranks).items() for n in notes]
    rated = [(r["key"], r["note"]) for r in c]
    pool = search.pool(ranks)
    require(len(pool) == 36 and rated[:48] == expected, "Shortlist")
    require(len(rated) == len(set(rated)) == 52, "Duplicate or missing judgment")
    require(all(k in QUESTIONS and n in pool for k, n in rated), "Out-of-pool judgment")
    require(all(r["match"] != "0" for r in c[48:]), "Extra ledger rows")
    order = [(r["key"], x) for r in o for x in r["chapters"].split(",")]
    require(len(order) == 14 and set(compare.GUIDES) == {x for _, x in order}, "Selected chapters")
    require(order == [(r["key"], r["chapter"]) for r in g], "Changed chapter order")
    codes = {"0", "T", "C", "O", "TC", "TO", "CO", "TCO"}
    require(all(r["short"] in codes for r in o), "Short account labels")
    require(all(set(compare.options(r)) <= codes for r in c + g), "Source labels")
    base, lo, hi = [compare.ratings(o, c, g, ranks, v) for v in ("base", "lower", "upper")]
    require(all(t["six"] == t["pool"] for t in base.values()), "Pooled change")
    require(
        [k for k, m in base.items() if m["summary"] == "TCO"] == ["2H", "2C"], "Summary matches"
    )
    require(
        [k for k, m in base.items() if m["six"] == "TCO"] == ["2H", "2U", "3H"], "Exercise matches"
    )
    require(
        [k for k, m in base.items() if m["guide"] == "TCO"] == ["2H", "2C", "3H"], "Chapter matches"
    )
    require(hi["3C"]["either"] != "TCO", "Alternate steering judgment")
    reading = saved("matches.md")
    for section in (
        compare.ranking(c, ranks),
        compare.short_readings(o),
        compare.chapters(g),
        compare.references(ranks),
        compare.totals(q, base, lo, hi),
    ):
        require(reading.count(section) == 1, "Different table or citation in matches.md")
    if question:
        compare.describe(question, q, data, ranks, o, c, g)
    else:
        print(
            "38 index records, 8 questions, 7 distinct tests, 36 exercises and 10 chapters verified."
        )


def dot(a, b):
    return sum(i * j for i, j in zip(a, b, strict=True))


@cache
def check_eye(pos, right):
    """Project from the full three-dimensional camera, independently of the floor formula."""
    x, z = pos
    c, d = right
    ray = x - 24 * d, -32, z + 24 * c
    depth = dot(ray, (-3 * d / 5, F(-4, 5), 3 * c / 5))
    along = dot(ray, (c, 0, d))
    up = dot(ray, (-4 * d / 5, F(3, 5), 4 * c / 5))
    require(depth > 0, "Point behind eye")
    pixel = 480 + 800 * along / depth, 320 - 800 * up / depth
    require(pixel == turn.project(pos, right, True), "Pinhole mismatch")
    for u, v in (pixel, turn.project(pos, right, False)):
        require(0 <= u < 960 and 0 <= v < 640, "Off-screen point")
    return depth


def check_travel(case, role, pos):
    """Check the horizontal sign test without subtracting projected locations."""
    right = case.right
    c = right[0]
    start = turn.ORIGINS[role]
    z = start[1]
    before = check_eye(start, right)
    after = check_eye(pos, right)
    new = case.after[role]
    x2 = 100 if new else 100 * c
    x3 = 4000 / before if new else 4000 * (40 * c + F(3 * z, 5)) / (before * after)
    for p, dx in enumerate((x2, x3)):
        u = turn.project(start, right, bool(p))[0]
        v = turn.project(pos, right, bool(p))[0]
        require((v - u) * case.sticks[role] == dx, "Horizontal motion formula")


def check_trial(case):
    a, b = case.half
    right = case.right
    require(a * a + b * b == dot(right, right) == 1 and right[0] == 1 - 2 * b * b, "Unit yaw")
    targets = turn.goals(case)
    screen = turn.goals(case, "screen")
    for role, z in enumerate((7, -7)):
        step = case.sticks[role] * 5
        fresh = step * right[0], z + step * right[1]
        expected = fresh if case.after[role] else (step, z)
        require(screen[role] == fresh and targets[role] == expected, "Gate placement")
        check_travel(case, role, expected)
        check_eye(fresh, right)
    if case.mixed:
        width2 = 50 * (1 - right[0])
        for r2 in (F(25, 16), F(9, 4), F(4)):
            require(
                turn.shared_possible(25, r2, width2) == (50 * (1 - a) <= r2), "Compromise bound"
            )
    for policy in turn.METHODS:
        actual = turn.drive(case, policy)
        require(turn.drive(case, policy, (1, 0)) == actual[::-1], "Input enumeration order")
        for i, p in enumerate(actual):
            check_eye(p, right)
            require(turn.dist2(p, turn.ORIGINS[i]) == 25, "Changed speed")
            alone = turn.drive(case, policy, (i,))[0]
            require(alone == (screen if policy == "Live" else targets)[i], "Solo heading")
        total = sum(turn.dist2(p, q) for p, q in zip(actual, targets, strict=True))
        require(turn.screen_error(case, actual, targets, False) == 400 * total, "Chart scale")
        if case.mixed:
            errors = {case.after[i]: turn.dist2(actual[i], targets[i]) for i in turn.BOTH}
            analytic = {
                "First": (0, width2),
                "Last": (width2, 0),
                "Half": (50 * (1 - a),) * 2,
                "Own": (0, 0),
                "Live": (width2, 0),
            }
            require((errors[False], errors[True]) == analytic[policy], "Error by start time")
        else:
            require(actual == (screen if policy == "Live" else targets), "Equal-age control")


def check_added(mixed):
    for radius2, counts in ((F(25, 16), (8, 24)), (F(9, 4), (8, 40)), (F(4), (24, 56))):
        hits = []
        for name in ("First", "Half"):
            reached = sum(
                all(
                    turn.dist2(p, q) <= radius2
                    for p, q in zip(turn.drive(case, name), turn.goals(case), strict=True)
                )
                for case in mixed
            )
            hits.append(reached)
        require(tuple(hits) == counts, "Changed gate radius")
    reflected = turn.Case((F(20, 29), F(21, 29)), (False, True), (1, 1))
    destination = turn.drive(reflected, "Own")[0]
    check_travel(reflected, 0, destination)
    dx = []
    for p in (False, True):
        finish = turn.project(destination, reflected.right, p)
        start = turn.project(turn.ORIGINS[0], reflected.right, p)
        dx.append(round(float(finish[0] - start[0]), 2))
    require(dx == [-4.88, 6.15], "Reflected drift")
    for gap, wanted in (
        ("2.48", "can reach both"),
        ("2.49", "cannot reach both"),
        ("6", "cannot reach both"),
    ):
        require(wanted in turn.gate_check("5", "1.25", gap), "Calculator")
    require(
        turn.shared_possible(25, 25, 75) and not turn.shared_possible(25, 25, F(750001, 10000)),
        "Exact boundary",
    )
    require(turn.shared_possible(25, 50, 100) and turn.shared_possible(25, 101, 100), "Wide disks")
    require(
        turn.hits(((F(5, 4), 0), (F(12501, 10000), 0)), ((0, 0), (0, 0))) == (True, False),
        "Closed gates",
    )


def check_model():
    planned = []
    for line in saved("turn-plan.md").splitlines():
        if re.match(r"\| [0-9]", line):
            a, b = map(F, line.strip("|").split("|"))
            planned.append((a, b))
            if a * b:
                planned.append((a, -b))
    require(len(planned) == 14 and tuple(planned) == turn.HALVES, "Unplanned turn")
    cases = list(turn.trials())
    mixed = [c for c in cases if c.mixed]
    require(len(set(cases)) == len(cases) == 224 and len(mixed) == 112, "Trial count")
    require(
        Counter(c.half for c in mixed) == Counter(dict.fromkeys(planned, 8)), "Unbalanced turns"
    )
    for case in cases:
        check_trial(case)
    t, h, e = turn.collect()
    for row in t.values():
        for task in ("mixed", "control", "view", "view-control"):
            require(sum(row[task, k] for k in range(3)) == 112, "Lost trial")
        require(row["control", 1] == row["view-control", 1] == 0, "Split controls")
    require([r["lost"] for r in t.values()] == [104, 104, 88, 0, 0], "Solo to joint")
    require(
        [2 * r["mixed", 2] + r["mixed", 1] for r in t.values()] == [120, 120, 48, 224, 120],
        "Arrivals",
    )
    require(
        h == {(False, 1, 1): 80, (False, -1, -1): 24, (False, 1, -1): 8, (True, 1, 1): 112},
        "Horizontal signs",
    )
    require(all(sum(row.values()) == 112 for row in e.values()), "Projection comparison count")
    results = saved("results.md")
    require(saved("README.md").count(turn.summary_table(t)) == 1, "Changed comparison in README.md")
    for section in (
        turn.paired_table(t),
        turn.alternate_table(t),
        turn.comparison_table(e),
        turn.horizontal_table(h),
    ):
        require(results.count(section) == 1, "Changed table in results.md")
    check_added(mixed)
    for name, render in (("gates.svg", figure.gates), ("drift.svg", figure.drift)):
        image = saved(name)
        ET.fromstring(image)
        require(render() == image, f"Changed illustration {name}")
    print("112 mixed pairs, 112 controls, 5 policies, 2 projections and 2 diagrams verified.")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument(
        "--question",
        choices=QUESTIONS,
        help="Inspect a question and its exercise and chapter judgments.",
    )
    mode.add_argument(
        "--gates",
        nargs=3,
        metavar=("STEP", "RADIUS", "GAP"),
        help="Compare equal full-length steps after aligning starts. Use world units.",
    )
    args = parser.parse_args()
    if args.gates:
        try:
            print(turn.gate_check(*args.gates))
        except (ValueError, ZeroDivisionError) as exc:
            parser.error(str(exc))
    elif args.question:
        check_reading(args.question)
    else:
        check_reading()
        check_model()


if __name__ == "__main__":
    main()
