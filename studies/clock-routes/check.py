"""Exercise the route comparison with Python 3.10+ offline. Writes nothing."""

import sys
from fractions import Fraction as F
from io import StringIO
from itertools import product
from pathlib import Path
from xml.etree import ElementTree

if __name__ == "__main__":
    sys.dont_write_bytecode = True

from cases import CASES, HEADER, encode, events, sample
from compare import compare, read, report, show

HERE = Path(__file__).resolve().parent
WAIT = "receipt to cue (game ms)"


def need(ok, detail):
    if not ok:
        raise ValueError(detail)


def series(points, **kwargs):
    return StringIO(HEADER + "\n" + encode(points, **kwargs))


def inspect(points, **kwargs):
    [(name, rows)] = read(series(points, **kwargs))
    results, link, stages = compare(rows)
    estimates = (
        stages["contact to receipt"],
        results[WAIT],
        stages["cue to light"],
        stages["cue to sound"],
    )
    return estimates, link, results, rows


def first_pair(points, rate=1):
    def stages(row):
        p, e, c, v, s = row[:5]
        return e * rate - p, c - e, v - c * rate, s - c * rate

    return tuple(b - a for a, b in zip(stages(points[0]), stages(points[1])))


def corners(rows, game, other, sign):
    # Independent enumeration of all 64 corners of a timestamp box.
    values = []
    for a, b, c, x, y, z in product(*(r[key] for key in (game, other) for r in rows)):
        values.append(sign * ((y - x) - (z - x) * (b - a) / (c - a)))
    return min(values), max(values)


def primary():
    naive = known = split = covered = signs = 0
    for q, ppm, delta in product((1, 2, 3), (-200, 0, 200), CASES.values()):
        points = events(delta, q, ppm)
        naive += first_pair(points) == delta
        known += first_pair(points, F(1_000_000 + ppm, 1_000_000)) == delta
        exact, link, totals, _ = inspect(points)
        split += exact == tuple((v, v) for v in delta)
        need(link[0] <= 0 <= link[1], "False clock contradiction")
        if delta == CASES["sound"]:
            need(totals == inspect(events(CASES["pair"], q, ppm))[2], "Different observed gaps")
        windows, link, _, rows = inspect(points, uncertain=True)
        domains = (
            ("receipt", "contact", -1),
            ("receipt", "cue", 1),
            ("cue", "light", 1),
            ("cue", "sound", 1),
        )
        for win, truth, keys in zip(windows, delta, domains):
            need(win == corners(rows, *keys), (q, ppm, keys, win))
            lo, hi = win
            covered += lo <= truth <= hi
            signs += lo > 0 or hi < 0
        need(link == corners(rows, "link_game", "link_rec", 1), "Clock interval")
    need((naive, known, split, covered, signs) == (18, 54, 54, 216, 54), "Primary counts")
    need(first_pair(events(CASES["sound"])) == (12, 0, -12, -4), "Raw pair")
    need(
        show(inspect(events(CASES["sound"]), uncertain=True)[0][3]) == "[+6.500, +9.500]", "Radius"
    )
    print(
        f"All four changes exact in {naive}/54 raw pairs, {known}/54 rate-corrected pairs and {split}/54 returns."
    )
    print(
        f"Timestamp boxes cover {covered}/216 changes. All {signs} nonzero changes retain their sign."
    )


def displaced_stamps():
    # Follow-up. Push each reading to one edge of its stated timestamp interval.
    for delay, expected in ((8, (0, 0, 64)), (1, (5, 48, 16))):
        points = events((0, 0, 0, delay))
        wrong = open_sign = positive = 0
        for signs in product((-1, 1), repeat=6):
            measured = []
            for i, (p, e, c, v, s, g, r) in enumerate(points):
                measured.append((p, e, c + F(signs[i], 4), v, s + F(signs[i + 3], 2), g, r))
            wrong += inspect(measured)[0][3][0] < 0
            lo, hi = inspect(measured, uncertain=True)[0][3]
            need(lo <= delay <= hi, "Displaced timestamp")
            open_sign += lo <= 0 <= hi
            positive += lo > 0
        need((wrong, open_sign, positive) == expected, "Displaced signs")
        print(
            f"+{delay} ms, 64 error patterns. {wrong} negative point estimates, {open_sign} intervals include zero."
        )


def spacing():
    # Follow-up. A clock running 100 ppm slow changes to 100 ppm fast at cue 1.
    for left, output in ((60_000, "[-10.000, +8.000]"), (6_000, "[+6.200, +8.000]")):
        right = 3 * left
        budget = F(left * right, left + right) * F(200, 1_000_000)

        def clock(t):
            return t + 500 + F(abs(t - (1_006 + left)), 10_000)

        rows = []
        for n, e in enumerate((1_000, 1_000 + left, 1_000 + left + right)):
            c = e + 6
            s = clock(c) + (40 if n == 1 else 32)
            rows.append((clock(e) - 16, e, c, clock(c) + 24, s, e, clock(e)))
        sound = inspect(rows, radius=0)[0][-1]
        need(sound == (8 - budget, 8 - budget), "Clock slope bound")
        lines = report(series(rows, radius=0), budget)
        need(any("cue to sound" in line and output in line for line in lines), "Spacing")
        print(f"{left // 1000} s to middle, {right // 1000} s to return. Sound change {output} ms.")


def challenges():
    delayed = events(CASES["sound"])
    watch = events(CASES["sound"], watch=True)
    [(_, rows)] = read(series(watch))
    need(all(row[3] == row[4] for row in watch), "Prepared attack")
    need(compare(rows)[2] == {"cue to light": (0, 0), "cue to sound": (0, 0)}, "Watch replay")
    need("sham" in next(report(series(delayed, sham=True))), "Control route")
    need(inspect(delayed, sham=True)[0] == inspect(delayed)[0], "Workload mimic")

    excursion = events(CASES["steady"], bend=True)
    alternative = (-8, 0, 8, 8)
    real = events(alternative)
    need([r[:5] for r in excursion] == [r[:5] for r in real], "Different performance traces")
    falsely_split, tight, gaps, _ = inspect(excursion)
    need(falsely_split == tuple((v, v) for v in alternative), "Clock mimic")
    need(set(gaps.values()) == {(0, 0)}, "Recorded gap change")
    need(show(tight) == "[+6.000, +10.000]", "Tight clock link")
    need(show(inspect(excursion, radius=5)[1]) == "[-1.998, +17.998]", "Wide clock link")
    need(
        events(CASES["steady"], bend=True, late=True) == events(alternative, late=True), "Late link"
    )
    rejected = "\n".join(report(series(excursion)))
    need("Withholding" in rejected and "cue to light" not in rejected, "Showed contradicted split")
    relaxed = "\n".join(report(series(excursion), F(8)))
    need(relaxed.count("[0.000, +16.000]") == 2 and "[-16.000, 0.000]" in relaxed, "Bend budget")
    print(
        "Prepared replay, sham and clock excursion reproduced. Only the tight nearby link vetoed the split."
    )


def boundaries():
    raw = events(CASES["sound"])
    raw[1] = (*raw[1][:4], None, None, None)
    estimates, link, totals, _ = inspect(raw)
    need(link is None and estimates[-1] is None and estimates[-2] == (0, 0), "Dropout")
    need(totals["contact to sound"] is None and totals["contact to light"] == (0, 0), "Gaps")
    text = series(events(CASES["steady"])).getvalue()
    for old, new in (
        (",one,B,", ",two,B,"),
        (",after,", ",middle,"),
        ("run-2", "run-0"),
        ("one,A,run-2", "one,B,run-2"),
        ("1000~1", "1000~-1"),
        ("1000~1", "-"),
        ("61006", "60999"),
        ("61000~1", "1000~1"),
    ):
        bad = text.replace(old, new)
        try:
            list(report(StringIO(bad)))
        except ValueError:
            continue
        raise ValueError(f"Accepted invalid CSV after replacing {old} with {new}")


def figure():
    svg = ElementTree.parse(HERE / "paths.svg")
    for name in ("steady", "sound", "pair"):
        p, e, c, v, s, *_ = events(CASES[name], ppm=0)[1]
        times = (0, e + 500 - p, c + 500 - p, v - p, s - p)
        lines = svg.findall(f".//*[@id='{name}']/{{*}}line")
        actual = [(int(line.attrib["x1"]), int(line.attrib["x2"])) for line in lines]
        expected = [
            (210 + 10 * times[i], 210 + 10 * times[j]) for i, j in ((0, 1), (1, 2), (2, 3), (2, 4))
        ]
        need(actual == expected, name + " drawing")
    # Hold contact fixed by letting the delayed callback shift with its cue.
    matched = events(CASES["sound"], ppm=0)
    p, e, c, *tail = matched[1]
    matched[1] = (p, e + 8, c + 8, *tail)
    need(first_pair(matched) == CASES["pair"], "Fixed-contact alternative")
    need(inspect(matched)[0] == inspect(events(CASES["pair"], ppm=0))[0], "Receipt shift")
    print(
        "Verified the CSV, 12 drawn intervals and a fixed-contact pair with identical recorder stamps."
    )


if __name__ == "__main__":
    need((HERE / "sample.csv").read_text(encoding="utf-8") == sample(), "sample.csv changed")
    primary()
    challenges()
    displaced_stamps()
    spacing()
    boundaries()
    figure()
