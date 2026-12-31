"""Check the public aggregates and exercise the reader with invented trials, offline."""

import csv
import itertools
from fractions import Fraction as Q
from xml.etree import ElementTree as ET

import recount as a
from figure import draw


def table(name, exp):
    with (a.HERE / f"{name}.tsv").open(encoding="utf-8", newline="") as f:
        return [r for r in csv.DictReader(f, delimiter="\t") if int(r["experiment"]) == exp]


def close(value, expected):
    assert abs(Q(value) - expected) <= Q(1, 10**6), (value, expected)


def verify(exp, totals, matrix, means):
    counts = table("counts", exp)
    assert len(counts) == 6
    for row in counts:
        code = int(row["code"])
        assert row["condition"] == a.NAMES[exp][code]
        assert int(row["listeners"]) == 24
        b = totals[code]
        assert (int(row["bounce"]), int(row["stream"])) == (b, 960 - b)
        close(row["percent"], Q(b * 100, 960))
    assert {int(x["code"]) for x in counts} == set(totals)
    signs = ("up", "equal", "down")
    cells = table("joint", exp)
    assert [(r["gap_minus_steady"], r["tone_minus_silent"]) for r in cells] == list(
        itertools.product(signs, repeat=2))
    assert [int(r["files"]) for r in cells] == matrix and sum(matrix) == 24
    changes = table("changes", exp)
    assert [r["comparison"] for r in changes] == list(a.METHODS)
    g, t = (6, 1) if exp == 1 else (51, 41)
    diff = totals[g] - totals[5]
    increase = totals[t] - totals[0]
    for j, (r, d) in enumerate(zip(changes, (diff, totals[g] - totals[0], increase, diff - increase))):
        expected = Q(d * 100, 960)
        close(r["mean_pp"], expected)
        assert Q(r["boot_low"]) < Q(r["omit_min"]) <= expected <= Q(r["omit_max"]) < Q(r["boot_high"])
        assert (Q(r["boot_low"]) < 0 < Q(r["boot_high"])) == (j == 3)
        for bound in ("omit_min", "omit_max"):
            held = d - Q(r[bound]) * 920 / 100
            assert abs(held - round(held)) < Q(1, 100000)
        n = [int(r[k]) for k in ("higher", "same", "lower")]
        assert sum(n) == 24
        if j == 0:
            assert n == [sum(matrix[k:k + 3]) for k in (0, 3, 6)]
        if j == 2:
            assert n == [sum(matrix[k::3]) for k in range(3)]
    forecasts = table("predict", exp)
    assert [(r["split"], r["forecast"]) for r in forecasts] == list(
        itertools.product(("later", "even"), a.PREDICTORS))
    for offset, scores in zip((0, 4), means):
        assert scores[1] < scores[0] < scores[2] < scores[3]
        for i, mean in enumerate(scores):
            row = forecasts[offset + i]
            close(row["mean_abs_error_pp"], mean)
            delta = scores[0] - mean
            close(row["tone_error_minus_forecast"], delta)
            assert Q(row["diff_omit_min"]) <= delta <= Q(row["diff_omit_max"])
            assert sum(int(row[k]) for k in ("tone_better", "same", "tone_worse")) == int(row["files"]) == 24


def invented():
    # In this fixture practice reports every bounce. Later blocks reverse the gap response.
    header = "trial;answer;block;transient\n"
    rows = []
    for b in range(11):
        for j, k in enumerate(tuple(a.NAMES[1]) * 4):
            bounce = not b or k == 1 or (k == 6 and b <= 5) or (k == 5 and b > 5)
            rows.append(f"{j};{'a' if bounce else 'v'};{b};{k}\n")

    def parse(items):
        return a.eligible((header + "".join(items)).encode(), 1)

    normal = parse(rows[::-1])
    assert len(normal) == 10 and a.scores(normal, a.BLOCKS)["silent"] == 0
    assert a.differences(a.scores(normal, a.BLOCKS)) == (0, 20, 40, -40)
    for bad in (rows[1:], rows[:-1], rows + [rows[4]], rows[1:] + ["0;?;0;0\n"],
                rows[1:] + ["0;a;0;5\n"], rows[1:] + ["24;a;0;0\n"]):
        assert parse(bad) is None
    try:
        parse(rows[1:] + ["0;a;0;90\n"])
    except ValueError as error:
        assert "code" in str(error)
    else:
        raise AssertionError("Unknown codes must stop the analysis")
    silent = {b: dict.fromkeys(a.NAMES[1].values(), 0) for b in a.BLOCKS}
    out = list(a.forecast([normal, silent], a.BLOCKS[:5], a.BLOCKS[5:]))
    assert [r[2] for r in out] == [100, 100, 100, 50]
    assert out[2][4:7] == (1, 0, 1)
    assert out[3][4:7] == (0, 1, 1)
    assert a.percentile([4, 0, 9], Q(1, 8)) == 1
    assert a.bootstrap([(3, 5, -2, 5)] * 2, 1) == [(v, v) for v in (3, 5, -2, 5)]


if __name__ == "__main__":
    invented()
    verify(1, {0: 304, 1: 561, 5: 287, 6: 519, 7: 436, 8: 464}, [19, 0, 2, 1, 1, 0, 1, 0, 0],
           [(Q(405, 24), Q(390, 24), Q(12430, 552), Q(675, 24)),
            (Q(325, 24), Q(320, 24), Q(13150, 552), Q(670, 24))])
    verify(4, {0: 262, 5: 234, 41: 591, 44: 412, 51: 504, 54: 441}, [20, 1, 0, 1, 0, 0, 2, 0, 0],
           [(Q(400, 24), Q(370, 24), Q(12840, 552), Q(750, 24)),
            (Q(415, 24), Q(320, 24), Q(12400, 552), Q(805, 24))])
    svg = (a.HERE / "sound.svg").read_text(encoding="utf-8")
    assert svg == draw() and ET.fromstring(svg).get("viewBox") == "0 0 1020 520"
    print("Two edges, 12 conditions, four splits and a reversed response verified offline.")
