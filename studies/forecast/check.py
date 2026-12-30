"""Run the saved release study offline, or inspect a single two-key interval."""

import argparse
import sys
from collections import Counter
from datetime import datetime, timedelta
from fractions import Fraction
from hashlib import sha256
from itertools import combinations, product
from math import comb, isclose
from pathlib import Path
from xml.etree import ElementTree

if __name__ == "__main__":
    sys.dont_write_bytecode = True

import choose as c
import edits
import figure
import joint
import score as s
import source
from choose import need

# Normalized UTF-8 digests check the records. They cannot prove when the files were written.
RECORDS = {
    "scope.md": "0f5cf495ad7e8f9a4c08e10fabdd5e798ce3dd93a125da1f877addd7e97486cf",
    "window.tsv": "ad29782a6e8d575946f5feed085f97d7a149b42754112342db505cfdb617494c",
    "probes.tsv": "1016cde5f29fa494db3c3083bc26826aee41baa73fc20c0b509a3cc7603af328",
    "plan.md": "2bad5d27079e7748cd8c0543627fd9f0d125ee13c4eb9f38f63ee134fd57ad29",
    "choose.py": "ded983a218c7c26695c4da434f2e7420c738ebc06857ca04d25f8f9f5f77802e",
    "training.tsv": "0f5266b1d919ce599124cf4cb40f3b449b8a485e32e8fb019726116e174d2a74",
    "selection.tsv": "ec5247e75139ef707619d6fed918286cc3fdf36c8b06329229f97dff1ee9863f",
    "outcomes.tsv": "17119a58f70336ab35faf2f4c7204b4cea0ed00c6c1dc446fee30209af9600f9",
    "beta.tsv": "13a1398056d2eeb7857a9d73132590ae640692fc424e8a828e7e5872f81449b3",
    "calendar.tsv": "e552d37d942c116032094ccf711e14a5eb991395c3fbe4014d2b1b07c5a8214f",
    "tickets.tsv": "32680fe357ad383c91f6ec8f36fbd271ad383d9c6be06d1f64ed23a610d01b5b",
    "joint-plan.md": "258e45208c29a95ffaf44ffafc8701a7e07496a6d7ce8557f0d764fdf3485d45",
}


def check_frame(early, late, beta, tickets):
    for name, digest in RECORDS.items():
        need(sha256(c.saved(name).encode()).hexdigest() == digest, f"Changed record {name}")
    probes = c.records("probes.tsv")
    need(tuple(r["id"] for r in probes) == c.PROBES, "Probe menu")
    calendar = c.records("calendar.tsv")
    for game, total, eligible in (("R", 69, 64), ("W", 54, 37)):
        rows = [r for r in calendar if r["game"] == game]
        builds = [r for r in rows if r["draft"] == r["prerelease"] == "0" and int(r["build_files"])]
        need((len(rows), len(builds)) == (total, eligible), f"Releases {game}")
    chosen = source.choose_dates(calendar)
    for code, total, marked in (("F", 65, 25), ("C", 43, 10)):
        matching = [r for r in early if c.kind(r["label"]) == code]
        need(
            (len(matching), sum(r["probe"] != "X" for r in matching)) == (total, marked),
            f"Evidence {code}",
        )
    window = c.records("window.tsv")
    need(list(chosen) == [r["slot"] for r in window], "Calendar positions")
    gap = [
        r
        for r in calendar
        if r["game"] == "W"
        and chosen["W3"]["published_utc"] < r["published_utc"] < chosen["W4"]["published_utc"]
    ]
    need(len(gap) == 3 and all(r["prerelease"] == "1" for r in gap), "Intervening betas")
    expected = []
    for r in window:
        slot = r["slot"]
        for field in ("tag", "published_utc", "release_id", "build_files"):
            need(r[field] == chosen[slot][field], f"Release {slot} differs on {field}")
        lines = r["lines"].split(",")
        need(len(lines) == int(r["positions"]), f"Number of lines in {slot}")
        expected.extend(f"{slot}.{n}" for n in lines)
    need([r["row"] for r in sorted(early + late, key=c.position)] == expected, "Stable items")
    need((len(early), len(late), len(beta)) == (108, 60, 81), "Reading set sizes")
    need(
        all(r["row"].startswith("W4.") and 20 < c.position(r)[2] <= 228 for r in beta), "Beta range"
    )
    need(len(s.repairs(beta)) == 81, "Beta labels")
    records = early + late + beta
    need(len(set(r["row"] for r in records)) == len(records), "Overlapping judgments")
    for r in records:
        key, alt = r["probe"], r["other"]
        need(key in (*c.PROBES, "X") and alt in (*c.PROBES, "X", ".") and key != alt, r["row"])
    for rows, prefix in ((late, "Q"), (beta, "B")):
        order = sorted(rows, key=lambda r: sha256(("blind-order:" + r["row"]).encode()).digest())
        need(all(r["draw"] == f"{prefix}{i}" for i, r in enumerate(order, 1)), f"Draws {prefix}")
    fixes = s.repairs(late)
    need((len(s.repairs(late, True)), len(fixes)) == (35, 29), "Later repairs")
    need(sum(r["prior"] != "." for r in late) == 13, "Prior overlap")
    ids = {r["row"] for r in fixes if r["probe"] != "X"}
    need(ids == {r["row"] for r in tickets} and len(ids) == 6, "Linked records")
    need(
        sum(r["created_utc"] < source.CUT < r["closed_utc"] for r in tickets) == 4,
        "Earlier tickets",
    )
    raised = next(r["created_utc"] for r in tickets if r["row"] == "R5.16")
    opened = datetime.strptime(raised, "%Y-%m-%dT%H:%M:%SZ")
    need(opened - datetime(2024, 12, 30, 11, 2, 25) == timedelta(seconds=3010), "Guide report time")
    reading = c.saved("reading.md")
    need(
        source.versions(window) in reading
        and source.tickets_table(window, late, tickets) in reading,
        "Source tables",
    )
    return fixes


def direct_counts(pool, marked, slots):
    """Number of subsets hitting k marked probes, independent of subset enumeration."""
    return {
        k: comb(marked, k) * comb(pool - marked, slots - k) for k in range(min(marked, slots) + 1)
    }


def totals(park, field, subtract):
    result = Counter()
    for i, n in park.items():
        for j, m in field.items():
            result[i + j - subtract] += n * m
    return result


def check_scores(early, late, beta, tickets, fixes):
    picks = c.forecasts(early)
    need(c.selections(early) == c.saved("selection.tsv"), "Locked selection")
    counts = s.frequency(fixes)
    need(counts == Counter([("R", k) for k in "OINKG"] + [("W", "I")]), "Mapped corrections")
    hits, _ = s.evaluation(picks, fixes)
    need(s.scores(hits) == (1, 3) and sum(hits[g, "FC"] for g in c.GAMES) == 0, "Primary points")
    need(s.scores(s.evaluation(picks, fixes, replay=True)[0]) == (0, 0), "Replay points")
    need([k for _, _, k, e in picks if not e.count] == list("OIB"), "Unsupported picks")
    uniform = s.uniform(picks, fixes)
    expected = totals(direct_counts(14, 5, 3), direct_counts(14, 1, 3), 0)
    need(
        uniform == expected
        and sum(uniform.values()) == 132496
        and s.mean(uniform) == Fraction(9, 7),
        "Baseline",
    )
    _, ties = s.tie_margins(early, fixes)
    expected = totals(direct_counts(5, 2, 2), direct_counts(14, 1, 3), 1)
    need(
        ties == expected == {-1: 858, 0: 1950, 1: 754, 2: 78} and s.mean(ties) == Fraction(1, 70),
        "Tied rankings",
    )

    text = c.saved("results.md")
    for table in (
        s.cohort_table(early, late),
        s.deck_table(early, late),
        s.comparison_table(early, late, beta, tickets),
        s.tie_table(early, fixes),
        s.chance_table(picks, fixes),
    ):
        need(table in text, f"Stale table {table.splitlines()[0]}")
    return picks


def changed(rows, flips):
    return [{**row, "probe": c.probe(row, row["row"] in flips)} for row in rows]


def check_alternates(early, fixes, picks):
    options = [r["row"] for r in early + fixes if r["other"] != "."]
    need(len(options) == 44, "Uncertain cases")
    # Compare the dynamic program with all assignments of the twelve later alternatives.
    later = [r["row"] for r in fixes if r["other"] != "."]
    need(len(later) == 12, "Later alternatives")
    margins = set()
    for n in range(len(later) + 1):
        for edits_to_make in combinations(later, n):
            exact = changed(fixes, edits_to_make)
            f, ch = s.scores(s.evaluation(picks, exact)[0])
            margins.add(ch - f)
    need(s.outcomes_allowed(picks, fixes) == margins == {1, 2}, "Alternative coverage")

    subsets = edits.margins(early, fixes)
    for n in range(5):
        need(
            sum(v for (i, _), v in subsets.items() if i == n) == comb(44, n),
            f"Missing subsets of {n}",
        )
    need(edits.table(subsets) in c.saved("results.md"), "Changed alternate table")

    def replay(flips):
        policy = c.forecasts(changed(early, flips))
        return s.scores(s.evaluation(policy, changed(fixes, flips))[0])

    single = Counter()
    for row in options:
        f, ch = replay({row})
        single[ch - f] += 1
    need(single == {d: n for (i, d), n in subsets.items() if i == 1}, "Single-row cross-check")
    pair = {"R2.16", "R5.19"}
    need(replay(pair) == (2, 2) and subsets[2, 0] == 1, "Two readings can tie")
    need(replay(pair | {"R1.35", "R2.8"}) == (3, 2) and subsets[4, -1] == 1, "Four can reverse")


def near(values, target, tolerance=1e-6):
    return all(isclose(x, y, abs_tol=tolerance) for x, y in zip(values, target, strict=True))


def check_midpoint():
    """Arbitrary starts, order of multiplication, and all quaternion sign choices."""
    z = joint.axis(2, 61)
    x = joint.axis(0, 47)
    for a, b in ((170, 170), (130, -15)):
        rig = (z, joint.mul(z, joint.axis(1, a)), x, joint.mul(joint.axis(1, b), x))
        for signs in product((-1, 1), repeat=4):
            keys = tuple(tuple(v * d for v in q) for q, d in zip(rig, signs, strict=True))
            delta, local = joint.measure_rig(*keys)
            angle = joint.midpoint_angle(*keys)
            need(abs(angle - delta[0]) < 1e-5, "Quaternion midpoint")
            need(abs(angle - (180 if a + b > 180 else 0)) < 1e-5, "Changed orientation branch")
            parent = joint.slerp(keys[0], keys[1], 0.5)
            goal = joint.mul(joint.mul(z, joint.axis(1, joint.wrap(a + b) / 2)), x)
            need(
                joint.errors(joint.mul(parent, local), goal)[0] < joint.EPS,
                "Rekey with nonzero starts",
            )
    roll = joint.axis(0, 170)
    identity = joint.IDENTITY
    error, _ = joint.measure_rig(identity, roll, identity, roll)
    need(near(error, (180, 0, 180)), "Roll counterexample")
    error, local = joint.measure_rig(*joint.read_rig(c.saved("rig.json")))
    need(near(error, (180, 180, 0)) and near(local, joint.axis(1, -95)), "Pod correction")
    need(near(joint.trace(0, 170, 120, 1)[8][:1], (55.76162464,)), "Residual bank error")


def check_motion():
    flat = joint.planar()
    need(flat["cases"] == 126 and flat["winding"] == 14, "Planar count")
    for where, n in (("start", 0), ("mid", 14), ("end", 0)):
        need(flat[where, "backward"] == flat[where, "sprites"] == n, "Sprite directions")
    sweep = joint.sweep()
    need(joint.sweep_table(sweep) in c.saved("joint.md"), "Rotation table")
    need(len(sweep) == 630 * 3 and all(end < joint.EPS for _, end in sweep.values()), "Endpoints")
    need(
        all(abs(peak - 90) > joint.EPS for peaks, _ in sweep.values() for peak in peaks),
        "Boundary tie",
    )
    for intervals, count in zip(joint.INTERVALS, (518, 504, 504), strict=True):
        need(joint.summary(sweep, intervals)["nonzero"] == count, "Residual errors")
    for yaw, mount, bank in product(joint.TURNS, joint.MOUNTS, joint.BANKS):
        # An independent integer test of the planar branch. Tilting preserves that sign
        # here because each bank has a strictly positive half-angle cosine.
        reverse = abs(yaw - mount) > 180
        parent = joint.axis(1, mount)
        local = joint.mul(joint.axis(1, yaw - mount), joint.axis(0, bank))
        keys = (joint.IDENTITY, parent, joint.IDENTITY, local)
        pose = joint.midpoint_angle(*keys)
        actual, _ = joint.measure_rig(*keys)
        need(abs(actual[0] - pose) < 1e-5, "Tilted midpoint formula")
        need((pose > 90) == reverse and (actual[1] > 90) == reverse, "Midpoint direction")
        if not bank:
            for n in joint.INTERVALS:
                peak = sweep[yaw, mount, bank, n][0]
                expected = 180 if reverse and n == 1 else 0
                need(near(peak, (expected, expected, 0)), "Exact yaw against 3D samples")
    check_midpoint()


def verify():
    early, late, beta, tickets = (
        c.records(name + ".tsv") for name in ("training", "outcomes", "beta", "tickets")
    )
    fixes = check_frame(early, late, beta, tickets)
    picks = check_scores(early, late, beta, tickets, fixes)
    check_alternates(early, fixes, picks)
    check_motion()
    for name, data in (("ties.svg", figure.ties(early, fixes)), ("pod.svg", figure.split())):
        need(c.saved(name) == data, f"Changed diagram {name}")
        need(ElementTree.fromstring(data).tag.endswith("}svg"), f"Invalid diagram {name}")
    print(
        "108 earlier items, 60 later items, 81 supplemental fixes. All tables and diagrams match."
    )
    print("Changes 3, repairs 1. Across 3,640 tied lists, changes win 832 and repairs win 858.")
    print(
        "Exact replays 0 each. Verified 126 planar pairs and 630 tilted or flat pairs at three key counts."
    )


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    group = parser.add_mutually_exclusive_group()
    group.add_argument(
        "--selection", action="store_true", help="Print the picks from training.tsv alone"
    )
    group.add_argument(
        "--joint", nargs=2, metavar=("MOUNT", "LOCAL"), help="Two signed planar turns in degrees"
    )
    group.add_argument("--rig", type=Path, help="Parent and local XYZW endpoints in a JSON file")
    group.add_argument(
        "--sources", type=Path, help="Also compare with original files in this directory"
    )
    args = parser.parse_args()
    if args.selection:
        print(c.selections(c.records("training.tsv")), end="")
    elif args.joint:
        print(joint.inspect_angles(*args.joint))
    elif args.rig:
        print(joint.inspect_rig(args.rig.read_text(encoding="utf-8-sig")))
    else:
        verify()
        import budget

        budget.main()
        if args.sources:
            source.check_folder(args.sources)
            print(
                "Original sources match all saved section digests, labels and earlier references."
            )


if __name__ == "__main__":
    try:
        main()
    except (ValueError, ArithmeticError, OSError, ElementTree.ParseError) as error:
        sys.exit(f"Check failed. {error}")
