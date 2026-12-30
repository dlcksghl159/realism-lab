"""Recompute anonymous aggregates from the published v2 download. Python 3.10+."""

from collections import Counter, defaultdict
from fractions import Fraction
from hashlib import sha256
from io import StringIO
from pathlib import Path
from zipfile import ZipFile
import argparse
import csv

HERE = Path(__file__).resolve().parent
NAME = "Indoor_Navigation_Simulator.csv"
DIGEST = "4bc1ee9087b963f4d5a2b92b43c0083feb0aa35ed13d07a57bbf0027dba7d5ce"

# De Leeuw et al. (2020), Tables 1 & 11. Numbers only. See plan for attribution.
LANDMARKS = {
    1: 1, 11: 2, 31: 3, 41: 4, 51: 5, 61: 6, 71: 7, 101: 8, 121: 9,
    12: 10, 32: 3, 42: 11, 52: 12, 62: 13, 92: 14, 102: 8, 132: 7, 142: 9, 152: 6,
    3: 7, 13: 9, 23: 5, 33: 4, 43: 3, 63: 2, 73: 16, 83: 17, 93: 18,
    113: 19, 133: 20, 143: 21,
}
PUBLISHED = {3: 4, 11: 4, 13: 4, 61: 4, 62: 8, 71: 3, 83: 11,
             92: 1, 101: 7, 102: 6, 113: 7, 132: 1, 142: 6}
# Our grouping from the maps. Retain a singleton if uncertain.
SAME = ((11, 63), (21, 53), (31, 43), (41, 33), (51, 23), (61, 142, 13),
        (71, 132, 3), (81, 122), (91, 112), (101, 102))
POINTS = sorted(10*i + level for level, length in enumerate((14, 19, 17), 1) for i in range(length))
FOCUS = {"shelf": (83,), "poster": (101, 102), "stairs": (13, 61, 142)}
METRICS = ("events", "ids", "share")


def read(source):
    if source.suffix.lower() == ".zip":
        with ZipFile(source) as archive:
            entry, = [x for x in archive.infolist() if Path(x.filename).name == NAME]
            assert entry.file_size == 118474
            data = archive.read(entry)
    else:
        data = source.read_bytes()
    if sha256(data).hexdigest() != DIGEST:
        raise ValueError("Expected the published v2 file without resaving it. See plan.md.")
    logs = {key: {} for key in POINTS}
    info = {}
    negatives = positives = duplicates = conflicts = 0
    for r in csv.DictReader(StringIO(data.decode("utf-8")), delimiter=";"):
        key = int(r["Unique_ID"])
        assert key in logs and key == 10 * int(r["DP"]) + int(r["Level"])
        label = tuple(int(r[c]) for c in ("DP_Group", "DP_Group1", "LM_Group"))
        assert info.setdefault(key, label) == label
        item = r["Player_ID"].strip()
        assert item and r["Wrong_Turn"] in ("0", "1")
        flag = int(r["Wrong_Turn"])
        positives += flag
        negatives += 1 - flag
        group = logs[key]
        if item in group:
            duplicates += 1
            conflicts += group[item] != flag
        group[item] = max(flag, group.get(item, 0))
    assert (negatives, positives, duplicates, conflicts) == (1936, 62, 0, 0)
    assert all(logs.values())
    return logs, info


def group(points, mode):
    locations = {p: min(s) for s in SAME for p in s}
    groups = defaultdict(list)
    for p in points:
        if mode == "point":
            name = str(p)
        elif mode == "location":
            name = str(locations.get(p, p))
        elif mode == "landmark":
            name = "L" + str(LANDMARKS[p]) if p in LANDMARKS else "U" + str(p)
        else:
            raise ValueError(mode)
        groups[name].append(p)
    if mode == "landmark":
        return {n: tuple(g) for n, g in groups.items()}
    return {"+".join(map(str, g)): tuple(g) for g in groups.values()}


def stats(logs, members, people):
    totals = {}
    for name, points in members.items():
        observed = [pid for key in points for pid in logs[key] if pid in people]
        failed = [pid for key in points for pid, v in logs[key].items() if pid in people and v]
        assert observed
        totals[name] = {
            "attempts": len(observed), "observed_ids": len(set(observed)),
            "events": len(failed), "ids": len(set(failed)), "share": Fraction(len(failed), len(observed))
        }
    return totals


def best(totals, key):
    top = max(s[key] for s in totals.values())
    return tuple(sorted(n for n in totals if totals[n][key] == top))


def measure(logs, info):
    all_ids = set.union(*(set(x) for x in logs.values()))
    matched = set.intersection(*(set(logs[p]) for p in (83, 101, 102)))
    complete = set.intersection(*(set(x) for x in logs.values()))
    multiple = [k for k in POINTS if info[k][0] == 2]
    points = [["point", "level", "dp", "topology", "action", "category", "landmark",
               "observations", "errors", "listed", "v2_minus_table"]]
    for p in POINTS:
        n = sum(logs[p].values())
        points.append([p, p % 10, p // 10, *info[p], LANDMARKS.get(p, "-"),
                       len(logs[p]), n, PUBLISHED.get(p, "-"), n - PUBLISHED.get(p, 0)])
    coverage = Counter(Counter(pid for x in logs.values() for pid in x).values())
    units = [["sample", "group", "unit", "points", "population", "observations",
              "observed_ids", "events", "ids", "share"]]
    leaders = [["sample", "group", "metric", "units", "population", "maximum",
                "leaders", "leave_one_out_changes"]]
    sensitivity = [["sample", "group", "metric", "remaining_leaders", "omissions"]]

    def analyze(scope, mode, members, people):
        totals = stats(logs, members, people)
        for n, indices in members.items():
            r = totals[n]
            units.append([scope, mode, n, ",".join(map(str, indices)), len(people),
                          r["attempts"], r["observed_ids"], r["events"], r["ids"], r["share"]])
        leave_one = [stats(logs, members, people - {i}) for i in people]
        for key in METRICS:
            first = best(totals, key)
            other = Counter(best(t, key) for t in leave_one)
            leaders.append([scope, mode, key, len(members), len(people), totals[first[0]][key],
                            ",".join(first), len(people) - other[first]])
            for choice, count in sorted(other.items()):
                sensitivity.append([scope, mode, key, ",".join(choice), count])

    for scope, people, places in (("all", all_ids, POINTS), ("multiple", all_ids, multiple),
                                  ("matched", matched, POINTS), ("complete", complete, POINTS)):
        for mode in ("point", "location", "landmark"):
            analyze(scope, mode, group(places, mode), people)
        two = {n: FOCUS[n] for n in ("shelf", "poster")}
        analyze(scope, "pair", two, people)
    assert all(set(logs[k]).issuperset(matched) for g in FOCUS.values() for k in g)

    # Post hoc sensitivity. Assign one of the two recorded poster approaches to each
    # matched ID independently. This counts assignments, with no model of future play.
    outcomes = Counter({0: 1})
    for pid in matched:
        new = Counter()
        for i, weight in outcomes.items():
            for p in FOCUS["poster"]:
                new[i + logs[p][pid]] += weight
        outcomes = new
    assert sum(outcomes.values()) == 2 ** len(matched)
    return {
        "points": points, "units": units, "leaders": leaders, "sensitivity": sensitivity,
        "coverage": [["points_observed", "ids"], *sorted(coverage.items())],
        "one": [["poster_errors", "assignments"], *sorted(outcomes.items())],
    }


def compare_skill(logs, tables):
    """Run the installed interface on the same observations, using temporary codes."""
    from runpy import run_path

    script = HERE.parents[1] / "skills" / "realism-lab" / "scripts" / "visits.py"
    rank = run_path(str(script))["rank_visits"]
    codes = {}
    envelope = [["group", "unit", "min_errors", "max_errors", "min_affected", "max_affected",
                 "min_rate", "max_rate", "possible_lead", "guaranteed_lead"]]
    header, *entries = tables["units"]
    units = [dict(zip(header, row)) for row in entries]
    for mode in ("point", "location", "landmark"):
        groups = group(POINTS, mode)
        aliases = {name.replace("+", "-"): name for name in groups}
        assert len(aliases) == len(groups)
        observations = [
            dict(unit=f"u{codes.setdefault(pid, len(codes))}", case=f"c{k}",
                 group=label, error=str(bit))
            for label, name in aliases.items() for k in groups[name] for pid, bit in logs[k].items()
        ]
        for sample in ("all", "complete"):
            out = rank(observations, matched=sample == "complete", bounds=True)
            reference = {e["unit"]: e for e in units if e["sample"] == sample and e["group"] == mode}
            assert out["provided_ids"] == len(codes) and len(reference) == len(out["groups"])
            for entry in out["groups"]:
                name = aliases[entry["name"]]
                truth = reference[name]
                assert out["included_ids"] == truth["population"]
                if sample == "all":
                    ext = entry["if_all_cells_possible"]

                    def membership(field):
                        by_measure = out["if_all_cells_possible"]
                        return ",".join(k for k, v in by_measure.items() if entry["name"] in v[field]) or "-"

                    envelope.append([mode, name, *ext["errors"], *ext["affected"], *ext["rate"],
                                     membership("possible"), membership("guaranteed")])
                assert entry["observed"] == truth["observations"]
                assert entry["errors"] == truth["events"] and entry["affected"] == truth["ids"]
                assert entry["rate"] == str(truth["share"])
                assert len(groups[name])*truth["population"] - entry["observed"] == entry["unobserved_cells"]
            for label, metric in zip(("errors", "affected", "rate"), METRICS):
                picked = sorted(aliases[k] for k in out["leaders"][label])
                assert tuple(picked) == best(reference, metric)
    return envelope


def tables(material, create):
    for name, rows in material.items():
        assert len({len(row) for row in rows}) == 1
        path = HERE / (name + ".tsv")
        if create:
            with path.open("x", newline="", encoding="utf8") as f:
                csv.writer(f, delimiter="\t", lineterminator="\n").writerows(rows)
        with path.open("r", newline="", encoding="utf8") as f:
            assert list(csv.reader(f, delimiter="\t")) == [list(map(str, row)) for row in rows], name


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("source", type=Path, help="v2 download ZIP or unchanged processed CSV")
    cli.add_argument("--write", action="store_true", help="create new tables exclusively")
    args = cli.parse_args()
    logs, info = read(args.source)
    data = measure(logs, info)
    data["envelope"] = compare_skill(logs, data)
    tables(data, args.write)
    print("Verified all seven tables and the skill tool against the published v2 CSV.")
