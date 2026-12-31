"""Check arithmetic, coverage, figure and synthetic counterexamples offline."""

import csv
import itertools
import math

import aggregate as a
from figure import plot


def records(name):
    with (a.ROOT / (name + ".tsv")).open(encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f, delimiter="\t"))


def ledger():
    m = {row["group"]: int(row["count"]) for row in records("ledger")}
    assert m == dict(rows=2348, rows_stop=1152, rows_adjust=1196, other_stop=288, other_adjust=306,
                     unknown_code=0, duplicate_rows=0, invalid=0, files=17, usable=1754, absent=82,
                     complete_DL=14, complete_DML=14, low_ratio=18, outside_fences=110, after_both=1626)
    coverage = records("coverage")
    assert [(r["task"], r["level"], int(r["speed"])) for r in coverage] == list(
        itertools.product(a.TASKS, a.LEVELS, a.SPEEDS))
    for r in coverage:
        assert int(r["slots"]) == m["files"] * len(a.DISTANCES)
        assert int(r["usable"]) == sum(int(r[k]) for k in ("low_ratio", "outside_fences", "kept"))
    for label in ("usable", "low_ratio", "outside_fences", "kept"):
        assert sum(int(r[label]) for r in coverage) == m["after_both" if label == "kept" else label]
    assert m["usable"] + m["absent"] == len(coverage) * 102
    for task in a.TASKS:
        assert sum(int(r["usable"]) for r in coverage if r["task"] == task) == m["rows_" + task] - m["other_" + task]
    return coverage


def examples():
    assert a.measure("stop", 10, 20, "magnitude") == a.measure("stop", 40, 20, "magnitude")
    assert a.measure("stop", 10, 20, "signed") == -a.measure("adjust", 10, 20, "signed")
    assert a.measure("stop", 10, 20, "gain_error") == 1
    assert a.measure("adjust", 10, 20, "gain_error") == .5
    assert a.quartile([5, 4, 2, 3], .25) == 2.75
    values, counts = a.cells([b" L,1,11,10,1\n L,1,12,10,1\n M,1,0,10,1\n D,1,nan,10,1\n N,1,3,10,1\n"])
    assert not values and counts["duplicate_rows"] == 2 and counts["invalid"] == 2 and counts["other_stop"] == 1
    # At equality the first threshold keeps the response. Isolate the high outlier too.
    raw = {(i, "stop", "L", 10, 10): x for i, x in enumerate([5, 6, 5, 6, 5, 99, 4.999])}
    retained, early = a.exclusions(raw)
    assert len(retained) == 5 and next(iter(early))[0] == 6
    sparse = {0: {10: 0.0}, 1: {10: 2.0, 15: 2.0}}
    assert a.stats(sparse)[5] == 1.0
    swap = a.compare_ends({0: {10: 1, 15: -8}, 1: {15: 0}}, {0: {10: -1}, 1: {15: 0}})
    assert swap[1] == 2 and swap[5] == -1 and swap[-3] == 1 and swap[-5] == 1


def tables(cov):
    effects, switches = records("effects"), records("switches")
    keys = list(itertools.product(("complete", "available", "filtered"), a.METRICS, a.TASKS, a.PAIRS))
    key = lambda r: tuple(r[k] for k in ("sample", "metric", "task", "pair"))
    assert [key(r) for r in switches] == keys
    assert [(key(r), int(r["speed"])) for r in effects] == list(itertools.product(keys, a.SPEEDS))
    by = {(key(r), int(r["speed"])): r for r in effects}
    for r in effects + switches:
        sample, _, task, pair = key(r)
        files, pairs = int(r["files"]), int(r["pairs"])
        assert files == sum(int(r[k]) for k in ("negative", "tie", "positive"))
        assert 2 <= files <= 17 and files <= pairs <= files * 6
        assert all(math.isfinite(float(r[k])) for k in ("mean", "median", "min_file", "max_file", "min_dist", "max_dist"))
        assert float(r["min_file"]) <= float(r["mean"]) <= float(r["max_file"])
        if sample == "complete":
            assert files == 14 and pairs == 84
            assert float(r["min_dist"]) <= float(r["mean"]) <= float(r["max_dist"])
        if "speed" in r:
            label = "kept" if sample == "filtered" else "usable"
            assert pairs <= min(int(x[label]) for x in cov if
                                x["level"] in pair and x["speed"] == r["speed"] and x["task"] == task)
            if sample == "complete" and pair == "DL":
                m = lambda p: float(by[(key(r)[:3] + (p,), int(r["speed"]))]["mean"])
                assert math.isclose(m("DL"), m("DM") + m("ML"), abs_tol=2e-9)
        else:
            assert files == sum(int(r[i+j]) for i, j in itertools.product("nzp", repeat=2))
            if sample == "complete":
                ends = [by[(key(r), v)] for v in (1, 10)]
                assert math.isclose(float(ends[1]["mean"]) - float(ends[0]["mean"]),
                                    float(r["mean"]), abs_tol=2e-9)
                assert int(ends[0]["negative"]) == sum(int(r["n" + x]) for x in "nzp")
                assert int(ends[1]["negative"]) == sum(int(r[x + "n"]) for x in "nzp")
    expected = {
        ("stop", "DL"): (-343192, -16438, -21457),
        ("adjust", "DL"): (-62958, -40431, -79824),
        ("stop", "ML"): (-367417, -17628, 143351),
        ("adjust", "ML"): (91673, 79155, -76600),
        ("stop", "DM"): (24224, 1190, -164808),
        ("adjust", "DM"): (-154631, -119587, -3224),
    }
    for k, target in expected.items():
        assert tuple(round(float(by[("complete", "magnitude", *k), s]["mean"]) * 1e6) for s in a.SPEEDS) == target
    for task, np, pn in (("stop", 5, 3), ("adjust", 3, 2)):
        row = next(r for r in switches if key(r) == ("complete", "magnitude", task, "DL"))
        assert int(row["np"]) == np and int(row["pn"]) == pn
    for sample in ("complete", "available", "filtered"):
        assert float(by[(sample, "magnitude", "stop", "ML"), 1]["max_file"]) < 0
        assert float(by[(sample, "magnitude", "stop", "ML"), 10]["min_file"]) > 0
    assert float(by[("filtered", "magnitude", "stop", "DL"), 10]["mean"]) > 0
    assert (a.ROOT / "distance.svg").read_text(encoding="utf-8") == plot()


if __name__ == "__main__":
    examples()
    tables(ledger())
    print("Verified the 17-file ledger, aggregate comparisons, leave-one ranges and chart.")
