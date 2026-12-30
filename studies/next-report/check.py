"""Audit the saved policy comparisons without opening the original records."""

from fractions import Fraction as F
from itertools import combinations
import csv

from freeze import HERE, NAMES, check as frozen
from choose import GROUPS, ORDER, KEYS, distribution, mean, apply, evaluate
from intervals import Interval


def rows(name):
    with (HERE / f"{name}.tsv").open(encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f, delimiter="\t"))


def check():
    frozen()
    n = 39
    counts = {r["count"]: int(r["value"]) for r in rows("coverage")}
    assert counts["reports"] == counts["eligible"] + counts["empty"] == 710
    assert counts["eligible"] == 617 and counts["eligible_frustration"] == 117
    assert counts["reports"] + counts["pilot_reports"] == 747
    assert counts["during"] == 11 and counts["candidate_events"] == 2118 and counts["after_last"] == 127
    assert counts["sessions"] == counts["eligible_sessions"] == n
    agreement = rows("agreement")
    assert len(agreement) == 4 + len(list(combinations(NAMES, 2)))
    assert (agreement[0]["same_top_set"], agreement[0]["same_expected_outcome"]) == ("20", "34")
    for r in agreement:
        assert int(r["same_top_set"]) <= int(r["same_expected_outcome"]) <= int(r["sessions"]) == n
    scores = rows("scores")
    assert [r["policy"] for r in scores] == ORDER
    totals, rates = {}, {}
    for r in scores:
        name = r["policy"]
        total, rate = F(r["frustration_total"]), F(r["rate"])
        assert total == int(r["n"]) * rate == rate * n
        assert r["percent"] == f"{100*float(rate):.3f}"
        totals[name] = total
        rates[name] = rate
        low, high = F(r["low_total"]), F(r["high_total"])
        assert all(0 <= low <= x <= high <= n for x in (total, F(r["first_total"]), F(r["last_total"])))
        assert int(r["mixed"]) <= int(r["multiple"]) <= n
        if name not in GROUPS:
            assert high - low == int(r["mixed"])
        if name in NAMES:
            assert int(r["multiple"]) == 0
    assert [totals[name] for name in NAMES] == [9, 8, 9, 8, 9, 8, 11, 10, 9]
    for key, names in GROUPS.items():
        assert mean(totals[x] for x in names) == totals[key] == 9
    assert rates["failures"] == F(2921, 14040)
    assert rates["last10"] == F(1841, 6435)
    assert rates["uniform"] == F(426009769, 2309547240)
    assert rates["with-empty"] == F(109810739, 617795640)
    for name in ("failures", "last10"):
        law = {int(r["hits"]): F(r["probability"]) for r in rows("ties") if r["policy"] == name}
        assert sum(law.values()) == 1 and sum(i * p for i, p in law.items()) == totals[name]
        match, = [r for r in scores if r["policy"] == name]
        assert (min(law), max(law)) == (int(match["low_total"]), int(match["high_total"]))
        if name == "last10":
            assert sum(v for k, v in law.items() if k > 11) == F(3501, 8800)
    contrasts = rows("contrasts")
    assert len(contrasts) == (len(ORDER) - 1) * 3
    assert (contrasts[0]["policy"], contrasts[0]["reference"]) == ("Skill", "failures")
    assert [int(contrasts[0][k]) for k in ("wins", "ties", "losses")] == [6, 28, 5]
    for r in contrasts:
        a, b = r["policy"], r["reference"]
        delta = rates[a] - rates[b]
        assert F(r["difference"]) == delta and f"{100 * float(delta):.3f}" == r["difference_pp"]
        assert sum(int(r[k]) for k in ("wins", "ties", "losses")) == n
        assert F(r["min_drop_one"]) <= delta <= F(r["max_drop_one"])
    secondary = {}
    for r in rows("contexts"):
        name = r["policy"]
        v = {k: F(r[k]) for k in KEYS}
        secondary[name] = v
        assert all(0 <= x <= n for x in v.values())
        assert v["frustration"] == totals[name]
        assert v["clear_frustration"] <= totals[name] <= v["clear_frustration"] + v["during"]
        assert v["both_ce"] <= min(v["confusion"], v["engagement"])
        assert v["both_cf"] <= min(v["confusion"], v["frustration"])
        assert v["success_clear"] + v["success_uncertain"] == v["plan_success"]
        assert v["plan_success"] + v["no_plan_success"] + v["no_next"] == n
        assert v["success_clear"] + v["no_success_clear"] + v["next_uncertain"] + v["no_next"] == n
    for label, names in GROUPS.items():
        for k in KEYS:
            assert mean(secondary[x][k] for x in names) == secondary[label][k]
    for policy in ORDER:
        ab = [r for r in rows("strata") if r["policy"] == policy]
        assert [int(r["n"]) for r in ab] == [3, 36, 39]
        assert sum(F(r["frustration_total"]) for r in ab[:2]) == totals[policy]
        for r in ab:
            assert F(r["frustration_total"]) == F(r["rate"]) * int(r["n"])

    # Synthetic interval. The report appears at the boundary. A plan succeeds
    # in the next interval, with an overlapping intervention minute.
    sequence = [
        Interval(((10, "interaction", -1, 1, 1),), frozenset(["engagement", "confusion"]), False, False),
        Interval(((0, "plan", 1, 0, 0),), frozenset(["frustration"]), True, True),
        Interval((), frozenset(["neutral"]), False, False),
    ]
    sample = evaluate(sequence, apply(sequence, {k: len for k in NAMES}))
    assert sample["last10"]["success_uncertain"] == 1 and sample["last10"]["both_ce"] == 1
    assert sample["uniform"]["frustration"] == F(1, 2)
    assert sample["with-empty"]["no_next"] == F(1, 3)
    assert distribution([F(0), F(1, 2), F(1)]) == {1: F(1, 2), 2: F(1, 2)}
    print("Verified 39-session aggregate, nine proposals, tie distributions and outcome partitions.")


if __name__ == "__main__":
    check()
