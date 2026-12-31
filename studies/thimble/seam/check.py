"""Verify the contact and camera comparisons from the three tables. Python 3.10+."""
from collections import Counter
import csv
import gzip
from itertools import combinations, groupby, product
from pathlib import Path
import sys

from timing import play, TAKES, BRANCH, RETURN, COUNT


HERE = Path(__file__).resolve().parent
CASES = ("low", "wide", "high", "collar", "snag", "shot")
POSES = ([(k, t) for k in TAKES for t in range(COUNT) if k == "A" or BRANCH <= t < RETURN])
SIDES = ("left", "right")
ORDER = ["sleeve_last", "hand_last", "sleeve_cloth", "hand_cloth", "sleeve_face", "hand_face",
         "sleeve_scarf", "hand_scarf", "sleeve_lace", "other_arm"]
COUNTS = (
    (150, 0, 208, 47, 0, 0, 408, 400, 95, 0),
    (82, 0, 118, 47, 21, 0, 408, 400, 0, 0),
    (0, 0, 0, 0, 184, 27, 408, 340, 0, 0),
    (0, 0, 0, 0, 0, 0, 408, 10, 0, 0),
    (0, 0, 4, 3, 0, 0, 0, 0, 0, 0),
    (0,)*10,
)
CUES = ["near_end", "far_end", "near_cross", "far_cross"]
AZ = (0, 20, 35, 53, 70, 90)
EL = (0, 9, 20, 35, 52, 70)
VIEWS = tuple(product(AZ, EL))
FRONT = (53, 9)
HIGH = (53, 70)


def data(stem, alternate):
    if not alternate:
        raw = gzip.decompress((HERE / (stem+".tsv.gz")).read_bytes())
    else:
        raw = (Path(alternate)/(stem+".tsv")).read_bytes()
    return list(csv.DictReader(raw.decode("utf-8").splitlines(), delimiter="\t"))


def contacts(rows):
    indices = [(d["trial"], d["take"], float(d["tick"])) for d in rows]
    assert indices == [(c, k, t) for c in CASES for k, t in POSES]
    result = {}
    for (c, records), expected in zip(groupby(rows, lambda r: r["trial"]), COUNTS, strict=True):
        line = list(records)
        assert len(line) == 408
        for d in line:
            for f in ORDER+CUES:
                assert d[f] in ("0", "1")
            for s in SIDES:
                assert 1.24 < float(d[s+"_span"]) < 19.14
                assert 0 <= float(d[s+"_error"]) < .00002
        assert tuple(sum(int(r[k]) for r in line) for k in ORDER) == expected
        if c == "snag":
            for key, last in [("sleeve_cloth", 59), ("hand_cloth", 58)]:
                assert [(d["take"], int(d["tick"])) for d in line if int(d[key])] == [
                    ("A", t) for t in range(56, last+1)]
        if c == "shot":
            result = {(d["take"], int(d["tick"])): d for d in line}
    return result


def whole(shot, k, t):
    return shot[(k if BRANCH <= t < RETURN else "A", t)]


def same_time(a, b):
    # Match authored positions before the float32 vector conversion. At tick
    # 140 one path reaches -6.7 from the other side by about 9e-16 mm.
    rest = set(a) - set(SIDES)
    return (a.keys() == b.keys() and all(a[f] == b[f] for f in rest)
            and all(abs(x-y) < 1e-12 for k in SIDES for x, y in zip(a[k], b[k], strict=True)))


def performance(shot, between):
    assert len(between) == 1675
    schedule = [(k, t*.5) for k in TAKES for t in range(2*COUNT-1)]
    for (k, t), d in zip(schedule, between, strict=True):
        assert (d["trial"], d["take"], float(d["tick"])) == ("shot", k, t)
        assert all(d[field] == "0" for field in ORDER)
        assert all(d[field] in ("0", "1") for field in CUES)
        assert 0 <= int(d["covered"]) <= 12
        assert 0 <= float(d["door_deg"]) <= 180 and abs(float(d["down_deg"])) <= 90
        for s in SIDES:
            assert 0 <= float(d[s+"_error"]) < .00002
        if t == int(t):
            other = whole(shot, k, int(t))
            assert all(d[field] == other[field] for field in ORDER+CUES+["covered"])
        if t < BRANCH-1 or t >= RETURN:
            assert same_time(play(t, k), play(t, "A"))
    change = range(BRANCH, RETURN)
    for a, b in combinations(TAKES, 2):
        first = next(i for i in range(COUNT) if not same_time(play(i, a), play(i, b)))
        assert first == BRANCH
        for t in range(COUNT):
            if t not in change:
                assert same_time(play(t, a), play(t, b))
    for k in TAKES:
        states = [whole(shot, k, t) for t in change]
        for field in CUES:
            times = [int(r["tick"]) for r in states if int(r[field])]
            if k in "AC":
                expected = {"near_cross": [*range(98, 104), 111, 112, 113],
                            "near_end": [101, 102, 111, 112, 113]}
            elif k in "BD":
                expected = {"near_cross": list(range(96, 123)), "far_cross": list(range(99, 126))}
            else:
                expected = {"near_end": list(range(87, 130)), "far_end": list(range(88, 131))}
            assert times == expected.get(field, [])
        angle = min(float(r["door_deg"]) for r in states)
        if k in "BC":
            assert 3.54 < angle < 3.56
        elif k in "AD":
            assert 82.30 < angle < 82.32
        else:
            assert 78.23 < angle < 78.25
    assert [t for t in range(80) if int(shot["A", t]["near_end"])] == [
        *range(21), *range(54, 73)]
    for t in change:
        for a, b in ("AD", "BC"):
            for key in ("door_deg", "down_deg"):
                assert shot[a, t][key] == shot[b, t][key]
        for a, b in ("AC", "BD"):
            for key in CUES+["covered", "left_span", "right_span"]:
                assert shot[a, t][key] == shot[b, t][key]


def cameras(rows, shot):
    assert len(rows) == 10800
    expected = list(product(TAKES, range(BRANCH, RETURN), VIEWS))
    totals = {k: {v: Counter() for v in VIEWS} for k in TAKES}
    all_hits = Counter()
    for row, (k, t, v) in zip(rows, expected, strict=True):
        assert (row["take"], int(row["tick"]), (int(row["yaw"]), int(row["pitch"]))) == (k, t, v)
        hits = row["first"]
        assert len(hits) == 12
        if v == FRONT:
            assert hits.count("H") == int(shot[k, t]["covered"])
        totals[k][v].update(hits)
        all_hits.update(hits)
    assert all_hits == Counter(Y=88635, y=1800, F=16326, H=11672, A=7215, K=352, R=3600)
    assert all(totals[k][20, 0] == Counter(R=720) for k in TAKES)
    for k, hand in zip(TAKES, (13, 176, 13, 176, 0), strict=True):
        assert totals[k][FRONT] == Counter(H=hand, Y=720-hand)
    assert totals["A"][HIGH] == Counter(F=719, H=1)
    assert totals["B"][HIGH] == Counter(Y=236, F=209, H=268, A=7)
    assert [totals[k][HIGH]["Y"] for k in TAKES] == [0, 236, 467, 0, 5]
    for a, b, wins, ties in [("A", "B", 29, 1), ("A", "D", 30, 6),
                             ("C", "B", 35, 1), ("C", "A", 9, 26), ("B", "D", 9, 26)]:
        diffs = [totals[a][v]["Y"] - totals[b][v]["Y"] for v in VIEWS]
        assert (sum(i > 0 for i in diffs), diffs.count(0)) == (wins, ties)
        if a+b == "AB":
            assert [v for v, delta in zip(VIEWS, diffs) if delta < 0] == [(x, 70) for x in AZ]
    return totals


def main(path=None):
    shot = contacts(data("poses", path))
    performance(shot, data("between", path))
    totals = cameras(data("rays", path), shot)
    print("Six arm setups x 408, 1,675 half-tick visits, 129,600 rays OK")
    print("First hits on an upper tie, per 720 observations")
    for v in [FRONT, HIGH, (20, 0)]:
        print(v, *(k+str(totals[k][v]['Y']) for k in TAKES))


if __name__ == "__main__":
    main(*sys.argv[1:])
