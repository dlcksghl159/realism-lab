"""Reproduce all schedules and validate the worked example without browser libraries."""

from collections import Counter
from pathlib import Path
import statistics

from chart import diagram
from replay import POLICIES, cases, refresh, run, serialize, stage

HERE = Path(__file__).resolve().parent


def require(condition, label):
    if not condition:
        raise RuntimeError(label)


def verify_priority():
    last = [-1, -4, -2, -5, -9]
    distance = [16, 1, 0, None, 9]
    pending = {0: 9, 1: 7}
    require(refresh(3, last, distance, pending) == [1, 0, 2], "deadline")
    require(refresh(3, last, distance, pending, reserve=1) == [1, 0, 4], "reserve")
    require(refresh(2, last, distance, pending, reserve=2) == [1, 0], "full")
    require(refresh(1, last, [None] * 5, {}) == [4], "missing")
    require(refresh(0, [], [], {}) == [], "empty")
    for bad in [
        (-1, last, distance, {}),
        (6, last, distance, {}),
        (1, last, distance, {5: 2}),
        (2, [1], [-1], {}),
        (1, [0], [float("nan")], {}),
    ]:
        try:
            refresh(*bad)
        except ValueError:
            continue
        raise RuntimeError("invalid actor budget accepted")


def main():
    verify_priority()
    rows = list(cases())
    require(len(rows) == 2304 and len({r[:8] for r in rows}) == 2304, "factorial")
    require(serialize(rows) == (HERE / "results.tsv").read_text("utf8"), "trace drift")
    require(diagram() == (HERE / "signs.svg").read_text("utf8"), "figure drift")
    target = {
        "oldest": (7120, 9584, 42304, 40736, 11, 6.941, 7.041),
        "near": (12893, 3399, 67107, 73596, 159, 4.203, 14.460),
        "onset": (2464, 7840, 17248, 416814, 159, 2.779, 14.400),
        "both": (2464, 7840, 17248, 12320, 159, 2.878, 14.025),
        "mixed": (2464, 7840, 17248, 12320, 27, 3.373, 12.784),
        "overlay": (0, 0, 0, 0, 159, 4.203, 14.460),
    }
    for policy in POLICIES:
        sample = [r for r in rows if r[7] == policy]
        require(sum(r[8] for r in sample) == 21504, policy)
        observed = (
            *(sum(r[i] for r in sample) for i in range(9, 13)),
            max(r[13] for r in sample),
            *(round(statistics.mean(r[i] for r in sample), 3) for i in (14, 15)),
        )
        require(observed == target[policy], (policy, observed))
        if policy in ("both", "mixed", "onset"):
            for r in sample:
                require(r[9] == 7 * max(0, r[5] - r[6] * r[4]), "infeasible load")
    ages = Counter()
    for r in rows:
        if r[7] == "near":
            ages[r[3]] += r[9]
    require(ages == {"0": 3677, "2": 3770, "6": 3773, "drop": 1673}, "target age")
    trace = stage(24, 3, 2, 0, 6)
    for name, expected in zip(("near", "onset", "both"), ((30, 0), (0, 1023), (0, 7))):
        result = run(trace, 4, 5, 2, name)
        require((result[1], result[4]) == expected, "worked example")
    print(len(rows), "pose schedules, 384 matched cases and six policies verified")


if __name__ == "__main__":
    main()
