"""Offline checks of the published aggregates. The input ZIP is optional."""

import csv
from fractions import Fraction as F
from math import comb
import runpy

from measure import FOCUS, HERE, LANDMARKS, METRICS, POINTS, PUBLISHED, SAME, best, group


def rows(name):
    with (HERE / (name + ".tsv")).open(encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f, delimiter="\t"))


def check_missing(units):
    # Independent bound checks. A single ID cannot raise "affected" twice.
    first = {(r["group"], r["unit"]): r for r in units
             if r["sample"] == "all" and r["group"] != "pair"}
    env = rows("envelope")
    assert len(env) == len(first) == 127
    assert {(r["group"], r["unit"]) for r in env} == first.keys()
    for r in env:
        u = first[r["group"], r["unit"]]
        size = len(u["points"].split(","))
        room = int(u["population"]) * size
        gap = room - int(u["observations"])
        assert int(r["min_errors"]) == int(u["events"]) == int(r["max_errors"]) - gap
        assert int(r["min_affected"]) == int(u["ids"])
        assert 0 <= int(r["max_affected"]) - int(u["ids"]) <= gap
        assert int(r["max_affected"]) <= min(int(u["population"]), int(r["max_errors"]))
        for side in ("min_", "max_"):
            assert F(r[side + "rate"]) == F(int(r[side + "errors"]), room)
        others = [o for o in env if o["group"] == r["group"] and o != r]
        for col, mine, theirs in [("possible_lead", "max_", "min_"), ("guaranteed_lead", "min_", "max_")]:
            winners = [m for m in ("errors", "affected", "rate")
                       if all(F(r[mine + m]) >= F(o[theirs + m]) for o in others)]
            assert r[col] == (",".join(winners) or "-")
    locations = [r for r in env if r["group"] == "location"]
    assert {r["unit"]: r["possible_lead"] for r in locations if r["possible_lead"] != "-"} == {
        "13+61+142": "errors,affected", "101+102": "errors,affected", "83": "rate"
    }
    assert [r["unit"] for r in locations if r["guaranteed_lead"] != "-"] == ["83"]
    assert [r["max_affected"] for r in locations if r["unit"] == "13+61+142"] == ["13"]


def check():
    points = {int(r["point"]): r for r in rows("points")}
    assert len(points) == len(rows("points")) == len(POINTS) == 50
    assert sorted(points) == POINTS
    assert len(LANDMARKS) == 31 and set(LANDMARKS.values()) == set(range(1, 22)) - {15}
    assert len({p for g in SAME for p in g}) == sum(map(len, SAME))
    multiple = [p for p in POINTS if points[p]["topology"] == "2"]
    assert len(multiple) == 18
    assert [p for p in POINTS if points[p]["category"] != "0" and p not in LANDMARKS] == [172]
    for p, r in points.items():
        assert p == int(r["dp"]) * 10 + int(r["level"])
        assert r["landmark"] == str(LANDMARKS.get(p, "-"))
        assert r["listed"] == str(PUBLISHED.get(p, "-"))
        assert int(r["errors"]) - PUBLISHED.get(p, 0) == int(r["v2_minus_table"])
    assert sum(PUBLISHED.values()) == 66
    assert sum(int(r["errors"]) for r in points.values()) == 62
    assert {p: int(r["v2_minus_table"]) for p, r in points.items() if int(r["v2_minus_table"])} == {
        71: -2, 83: -1, 93: 1, 101: -1, 113: -1
    }
    coverage = {int(r["points_observed"]): int(r["ids"]) for r in rows("coverage")}
    assert sum(coverage.values()) == 41 and coverage[50] == 33
    assert sum(k*n for k, n in coverage.items()) == sum(int(r["observations"]) for r in points.values()) == 1998

    units, leaders, changes = rows("units"), rows("leaders"), rows("sensitivity")
    assert len(units) == 3 * (50+38+39+2) + 18+13+13+2
    check_missing(units)
    assert len(leaders) == 4 * 4 * 3
    for sample, n in (("all", 41), ("multiple", 41), ("matched", 38), ("complete", 33)):
        ids = multiple if sample == "multiple" else POINTS
        get = lambda mode: {r["unit"]: r for r in units if r["sample"] == sample and r["group"] == mode}
        for mode in ("point", "landmark", "location", "pair"):
            expected = group(ids, mode) if mode != "pair" else {k: FOCUS[k] for k in ("shelf", "poster")}
            actual = get(mode)
            assert set(actual) == set(expected)
            totals = {}
            for unit, keys in expected.items():
                r = actual[unit]
                assert tuple(map(int, r["points"].split(","))) == keys
                obs, used, err, people = map(int, [r["observations"], r["observed_ids"], r["events"], r["ids"]])
                by_key = [get("point")[str(k)] for k in keys]
                assert obs == sum(int(item["observations"]) for item in by_key)
                assert err == sum(int(item["events"]) for item in by_key)
                assert int(r["population"]) == n
                assert max(int(item["events"]) for item in by_key) <= people <= min(used, err)
                assert obs <= used * len(keys) and used <= n and err <= obs
                assert F(r["share"]) == F(err, obs)
                totals[unit] = dict(events=err, ids=people, share=F(err, obs))
                if mode == "point" and sample in ("all", "multiple"):
                    assert (obs, err) == (int(points[keys[0]]["observations"]), int(points[keys[0]]["errors"]))
            for metric in METRICS:
                match = lambda r: (r["sample"], r["group"], r["metric"]) == (sample, mode, metric)
                leader, = filter(match, leaders)
                names = best(totals, metric)
                assert leader["leaders"] == ",".join(names)
                assert F(leader["maximum"]) == totals[names[0]][metric]
                assert len(expected) == int(leader["units"]) and n == int(leader["population"])
                drop = list(filter(match, changes))
                assert n == sum(int(v["omissions"]) for v in drop)
                different = sum(int(v["omissions"]) for v in drop if v["remaining_leaders"] != leader["leaders"])
                assert int(leader["leave_one_out_changes"]) == different
        location = get("location")
        a, b = get("pair")["shelf"], get("pair")["poster"]
        assert all(a[k] == location["83"][k] and b[k] == location["101+102"][k]
                   for k in ("events", "ids", "observations", "observed_ids"))
        if sample == "all":
            assert [int(location[g]["ids"]) for g in ("83", "101+102", "13+61+142")] == [10, 11, 11]
        if sample == "matched":
            assert int(a["ids"]) == 9 and int(b["ids"]) == 11
            assert all(get("point")[k]["ids"] == "6" for k in ("101", "102"))
    law = {int(r["poster_errors"]): int(r["assignments"]) for r in rows("one")}
    assert law == {i+1: comb(10, i) * 2**28 for i in range(11)}
    assert F(law[10] + law[11], 2**38) == F(11, 1024)

    # The example packaged with the skill is synthetic.
    scripts = HERE.parents[1] / "skills" / "realism-lab" / "scripts"
    rank = runpy.run_path(str(scripts / "visits.py"))["rank_visits"]
    with (scripts / "visits.tsv").open(encoding="utf8", newline="") as f:
        example = list(csv.DictReader(f, delimiter="\t"))
    assert rank(example)["leaders"] == {"errors": ["lift"], "affected": ["poster"], "rate": ["bridge"]}
    assert rank(example, matched=True)["included_ids"] == 7
    assert rank(example, split=True)["leaders"]["errors"] == ["bridge", "poster-in"]
    print("50 points, 38 inferred locations, 48 leader comparisons and one balanced poster check verified.")


if __name__ == "__main__":
    check()
