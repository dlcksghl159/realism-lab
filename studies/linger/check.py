"""Check the supplementary observations. Never alter the original repair scores."""

from collections import Counter
from itertools import product
from pathlib import Path
import csv
import json

HERE = Path(__file__).resolve().parent
GAMES = HERE.parent / "lookalikes"
PIXELS = 1120 * 650


def rows(name):
    with (HERE / name).open(encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f, delimiter="\t"))


def check_end():
    end = rows("end.tsv")
    shots = [192, *range(287, 300)]
    assert [(r["course"], r["bank"], int(r["shot"])) for r in end] == list(product(
        ("east", "west"), ("south", "north"), shots
    ))
    assert len(end) == 56
    for row in end:
        t = int(row["shot"])
        remaining = max(0, t + 12 - 300)
        assert int(row["left"]) == remaining
        assert row["same_at_stop"] == row["no_flash_after"] == "1"
        assert int(row["first_clear_tick"]) == 300 + remaining
        assert int(row["held_pixel_count"]) == int(row["after_delta"]) == (PIXELS if remaining else 0)
    assert sum(int(r["left"]) > 0 for r in end) == 44


def check_replays():
    rows_after = rows("after.tsv")
    attempts = json.loads((GAMES / "submissions.json").read_text("utf8"))
    games = rows(GAMES / "results.tsv")
    choices = {"A": ("lamp",), "F": ("192", "288", "289", "299")}
    assert len(rows_after) == 81
    expected = []
    for f, group in choices.items():
        selected = [g for g in games if g["family"] == f and g["success"] == "1"]
        assert len(selected) == 9
        assert len({attempts[g["item"]]["sha256"] for g in selected}) == {"A": 4, "F": 3}[f]
        files = ("submitted", "extra-fix") if f == "F" else ("submitted",)
        expected.extend(product([f], [g["item"] for g in selected], files, group))
    assert expected == [(r["family"], r["item"], r["file"], r["case"]) for r in rows_after]
    for r in rows_after:
        first, last, n, m, held, passed = [int(r[k]) for k in (
            "first", "last", "count_first", "count_last", "held", "passes"
        )]
        if r["family"] == "A":
            assert (first, last, n, m, held, passed) == (269, 84, 903, 900, 1, 1)
            continue
        late = int(r["case"]) > 288
        fixed = r["file"] == "extra-fix"
        assert held == (not (late and fixed)) == (first == last and n == m)
        assert passed == (not late or fixed) == (last < 11900)
        assert 0 < n <= PIXELS and 0 < m <= PIXELS
        if r["case"] == "299":
            assert n == PIXELS and first == 23039
            assert last == (11016 if fixed else first)
    assert Counter(r["passes"] for r in rows_after) == {"0": 18, "1": 63}


def check_reads():
    methods = ["without-redraw", "redraw", "copy", "copy-and-read", "bookends", "flag-on", "flag-off"]
    large = {192: (385688, 3652, 108), 287: (385101, 3680, 108), 299: (377796, 3, 16)}
    for engine in ("chromium", "firefox", "webkit"):
        data = rows("read-" + engine + ".tsv")
        keys = [(int(r["shot"]), r["method"], int(r["sample"])) for r in data]
        assert len(data) == 150
        assert keys == [(t, method, i) for t, method, i in product(large, methods, range(1, 9))
                        if method != "bookends" or i in (1, 8)]
        for r, (t, method, i) in zip(data, keys):
            changes = tuple(int(r[k]) for k in ("changed", "over12", "max"))
            target = (0, 0, 0)
            if engine == "chromium":
                if method in ("redraw", "copy-and-read") and i >= 3:
                    target = large[t]
                elif method == "bookends" and i == 8:
                    target = (5, 0, 4) if t == 299 else (5, 3, 22)
            assert changes == target
            assert 100000 < int(r["green_x1000"]) < 240000



def check_reference():
    checks = rows("reference.tsv")
    expected = []
    for d in rows(GAMES / "dispatch.tsv"):
        if d["family"] == "F":
            expected.extend(product([d["item"]], ("submitted", "extra-fix"),
                                    (192, 288, 289, 299), (300, 480)))
    assert len(expected) == 144
    assert [(r["item"], r["file"], int(r["shot"]), int(r["tick"])) for r in checks] == expected
    for r in checks:
        lit = int(r["shot"]) > 288 and (r["file"] == "submitted" or r["tick"] == "300")
        assert int(r["changed"]) == (PIXELS if lit else 0)


def check_time():
    plans = {
        "steady": ([20] * 162, (995, 1995)),
        "aligned": ([20] * 162, (980, 1980)),
        "early": ([20] * 162, (981, 1981)),
        "slower": ([40] * 81, (995, 1995)),
        "variable": ([10, 34, 16] * 54, (995, 1995)),
        "peak": ([40] * 80, (995, 1995)),
    }
    data = rows("swaps.tsv") + rows("parts.tsv")
    kinds = ["archive", "flash-only", "time-only", "both", "carry", "units"]
    assert [(r["build"], r["plan"], int(r["swaps"])) for r in data] == list(product(kinds, plans, (0, 2)))
    for r in data:
        build, plan = r["build"], r["plan"]
        steps, swaps = plans[plan]
        integer = build in ("time-only", "both", "units")
        dropped = swaps if int(r["swaps"]) and build in ("archive", "flash-only", "units") else ()
        last, credit, ticks = 0, 0, 0
        for dt in steps:
            next_ms = last + dt
            boundary = max([last] + [x for x in dropped if last <= x < next_ms])
            kept = next_ms - boundary
            if integer:
                # Integer millisecond steps permit an independent closed-form remainder.
                credit += kept * 60
                ticks += credit // 1000
                credit %= 1000
            else:
                credit += kept * 60 / 1000
                while credit >= 1:
                    credit -= 1
                    ticks += 1
            last = next_ms
        assert last == int(r["last_frame_ms"]) == int(r["shot_ms"]) - 1
        assert r["control"] == ("click" if plan in ("slower", "variable", "aligned") else "key")
        assert int(r["target"]) == last * 60 // 1000
        assert int(r["observed"]) == ticks
        assert int(r["points"]) == 100 - 2 * abs(192 - ticks)
        assert int(r["closest"]) < 10 and int(r["runner_up"]) > 100
        if build in ("both", "time-only"):
            assert ticks == int(r["target"])


if __name__ == "__main__":
    check_end()
    check_replays()
    check_reads()
    check_reference()
    check_time()
    print("56 exposures, 81 observations, 450 captures, 144 comparisons and 72 schedules verified.")
