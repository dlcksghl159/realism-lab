"""Verify the aggregate tables and event rules offline. No individual log is needed."""

from collections import Counter
from fractions import Fraction
from itertools import product

import collect
from figure import illustration
from substitute import trial
from audit import elapsed, onset_summary, winner
from score import BASE, CUTS, DEVICES, INDEX, METRICS, SETS, rows, table


def examples():
    def point(x):
        return {"X": x, "Y": 0}

    def mouse(kind, t, x, btn=1):
        return {"e": "mouse" + kind, "t": t, "p": point(x), "btn": btn}

    def finger(kind, t, x, index=1):
        contact = {"isActiveTouch": True, "id": index, "pt": point(x)}
        return {"e": "touch" + kind, "t": t, "fingers": [contact]}

    def trial(*ev):
        return {
            "restarts": 0,
            "success": True,
            "errors": [],
            "isOutlier": False,
            "taskEvents": [{"e": "startAreaActive", "t": 1}],
            "mouseEvents": list(ev),
            "touchEvents": list(ev),
        }

    def classify(t, sensor="DESKTOP", action="Dragging"):
        return collect.measure(t, sensor, action)

    a, b = mouse("down", 1, 71), mouse("up", 2, 77)
    c, d = mouse("down", 3, 220), mouse("up", 7, 220)
    v = trial(a, b, mouse("move", 2, 1200), c, mouse("move", 4, 229), d)
    assert classify(v, action="Pointing") == ("clean", 0, 9, 3)
    assert classify(v) == "contact_count"
    v["success"] = False
    assert classify(v, action="Pointing")[0] == "other"
    assert classify(trial(a, b)) == ("clean", 6, 6, 2)
    assert elapsed(trial(a, b), "DESKTOP") == {}
    assert classify(trial(a)) == "unpaired"
    assert classify(trial(a, c, d)) == "nested"
    assert classify(trial(a, mouse("up", 0, 77))) == "ordering"
    assert classify(trial(a, mouse("up", 4, 71, 2))) == "button"
    v = trial(
        finger("start", 1, 0), finger("move", 2, 6), finger("move", 9, 7), finger("end", 18, 60)
    )
    assert elapsed(v, "TOUCH") == {6: 8, 12: 17, 24: 17, 32: 17, 48: 17}
    assert classify(v, "TOUCH") == ("clean", 60, 60, 4)
    v["touchEvents"][-1] = finger("end", 18, 60, 2)
    assert classify(v, "TOUCH") == "unpaired"
    v["touchEvents"][1]["fingers"] *= 2
    assert classify(v, "TOUCH") == "touch_multiple"
    assert onset_summary({("D", 0, 8): [(12, 4), (11, 0), (14, 5), (None, None), (204, 199)]}) == [
        ("D", 0, 8, 5, 4, 12, 4, 199, 1, 1)
    ]
    assert winner([3] + [0] * len(CUTS), [0] * len(CUTS) + [1]) == 0


def grouped(sheet, field, status=None, multiplier=None):
    c = Counter()
    for row in rows(sheet):
        if status is None or row["status"] == status:
            factor = 1 if multiplier is None else int(row[multiplier])
            c[row["device"], row["task"], row["block"]] += int(row[field]) * factor
    return c


def check():
    examples()
    logs = grouped("logs", "logs")
    assert logs == grouped("lengths", "files", "complete") and sum(logs.values()) == 3137
    total = grouped("trials", "trials")
    assert total == grouped("lengths", "files", multiplier="length")
    assert total == grouped("targets", "trials") == grouped("span", "n")
    assert sum(total.values()) == 86642
    kept = grouped("trials", "trials", "included")
    assert kept == grouped("distances", "trials") == grouped("span", "included")
    assert sum(kept.values()) == 82194
    assert min(int(r["amplitude"]) for r in rows("targets") if r["task"] == "Dragging") == 172
    assert all(
        r["activation"] == "before" and int(r["trials"]) == kept[r["device"], "Pointing", r["block"]]
        for r in rows("start")
    )
    hist = rows("distances")
    assert illustration().encode("utf8") == (BASE / "movement.svg").read_bytes()
    assert trial().encode("utf8") == (BASE / "six.tsv").read_bytes()
    delays = {(r["device"], int(r["cut"])): r for r in rows("onset") if r["block"] == "1"}
    for d, q, shift in [("DESKTOP", 64, 5197), ("TOUCH", 48, 2810)]:
        lo, hi = delays[d, 32], delays[d, q]
        assert lo["seen"] == hi["seen"]
        assert int(hi["over_50"]) - int(lo["over_50"]) == shift
    long = Counter()
    for r in hist:
        if r["task"] == "Dragging":
            assert r["peak"] == r["end"]
        if r["end"] == "more":
            long[(r["task"], r["kind"])] += int(r["trials"])
    assert long == {
        ("Dragging", "clean"): 39666,
        ("Dragging", "other"): 998,
        ("Pointing", "clean"): 134,
        ("Pointing", "other"): 28,
    }
    assert all(0 <= INDEX[r["end"]] <= INDEX[r["peak"]] and int(r["trials"]) > 0 for r in hist)
    assert table(hist).encode() == (BASE / "rates.tsv").read_bytes()
    rates = rows("rates")
    assert len(rates) == 240
    for d, sub, measurement in product(DEVICES, SETS, METRICS):
        chosen = None
        for b in ("0", "1"):
            q = [
                r
                for r in rates
                if (r["device"], r["subset"], r["measure"], r["block"]) == (d, sub, measurement, b)
            ]
            assert [int(r["limit"]) for r in q] == list(CUTS)
            loss = [
                (
                    Fraction(int(r["misread_points"]), int(r["points"]))
                    + Fraction(int(r["missed_drags"]), int(r["drags"]))
                )
                / 2
                for r in q
            ]
            assert loss == [Fraction(r["balanced_error"]) for r in q]
            assert [int(r["best_in_block"]) for r in q] == [int(x == min(loss)) for x in loss]
            if b == "0":
                chosen = CUTS[loss.index(min(loss))]
            assert [int(r["limit"]) for r in q if r["chosen_on_0"] == "1"] == [chosen]
            assert all(
                int(a["misread_points"]) >= int(c["misread_points"])
                and int(a["missed_drags"]) <= int(c["missed_drags"])
                for a, c in zip(q, q[1:])
            )

    peak = {
        (r["device"], r["block"], r["limit"]): r
        for r in rates
        if r["measure"] == "peak" and r["subset"] == "all"
    }
    assert len(peak) == 60
    for sheet, labels, fields in [
        ("onset", (DEVICES, "01", ("6", "12", "24", "32", "48", "64")), ("device", "block", "cut")),
        (
            "subset",
            (DEVICES, ("all", "paired"), "01", tuple(map(str, CUTS))),
            ("device", "subset", "block", "limit"),
        ),
        ("coverage", (DEVICES, ("Pointing", "Dragging")), ("device", "task")),
        (
            "span",
            (DEVICES, ("Pointing", "Dragging"), "01", ("opening", "later")),
            ("device", "task", "block", "zone"),
        ),
        (
            "middle",
            (DEVICES, ("Pointing", "Dragging"), "01", ("interior", "end_shorter")),
            ("device", "task", "block", "observation"),
        ),
        ("start", (DEVICES, ("Pointing",), "01"), ("device", "task", "block")),
    ]:
        observed = Counter(tuple(r[k] for k in fields) for r in rows(sheet))
        assert observed == Counter(product(*labels)), sheet
    for r in rows("coverage"):
        assert 0 < int(r["both"]) <= min(int(r["first"]), int(r["second"]))
        for b, key in enumerate(("first", "second")):
            assert int(r[key]) <= logs[r["device"], r["task"], str(b)]
    assert (
        sum(
            int(r["trials"])
            for r in rows("middle")
            if r["observation"] == "end_shorter" and r["task"] == "Dragging"
        )
        == 15894
    )
    for r in rows("subset"):
        if r["subset"] == "all":
            obs = peak[r["device"], r["block"], r["limit"]]
            assert [r[k] for k in ("p", "fp", "n", "fn", "percent")] == [
                obs[k] for k in ("points", "misread_points", "drags", "missed_drags", "percent")
            ]
        else:
            percent = (
                Fraction(int(r["fp"]), int(r["p"])) + Fraction(int(r["fn"]), int(r["n"]))
            ) * 50
            assert r["percent"] == f"{float(percent):.6f}"
    for d, b in product(DEVICES, ["0", "1"]):
        with_middle = {
            r["observation"]: int(r["trials"])
            for r in rows("middle")
            if (r["device"], r["task"], r["block"]) == (d, "Dragging", b)
        }
        assert with_middle["interior"] == kept[d, "Dragging", b]
        for view in ("all", "paired"):
            pop = next(r for r in rows("paired") if r["device"] == d)
            sub = [r for r in rows("omit") if (r["device"], r["subset"], r["block"]) == (d, view, b)]
            assert sum(int(r["sessions"]) for r in sub) == int(
                pop["total" if view == "all" else "paired"]
            )
    for r in rows("onset"):
        scored = peak[r["device"], r["block"], r["cut"]]
        assert int(r["total"]) == int(scored["drags"])
        assert int(r["seen"]) == int(r["total"]) - int(scored["missed_drags"])
        assert 0 <= int(r["added_p50"]) <= int(r["added_p90"])
        assert int(r["same_ms"]) + int(r["over_50"]) <= int(r["seen"])
    selected = [
        (r["device"], r["subset"], r["measure"], r["limit"])
        for r in rates
        if r["block"] == "0" and r["chosen_on_0"] == "1"
    ]
    assert [int(r[-1]) for r in selected] == [64, 64, 48, 48, 48, 48, 64, 48]
    print("86,642 attempts, 82,194 retained. All 240 settings and 24 onset rows checked.")


if __name__ == "__main__":
    check()
