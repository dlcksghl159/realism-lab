"""Offline replay of rain on the shuttle. Run with Python 3.10 or later."""

import csv
from io import StringIO
from pathlib import Path
from xml.etree import ElementTree

import draw
import phase
import rain
from rain import (F, BASE, RESERVED, BRAKE, BEND, ZERO, RULES, FALL, H,
                  require, score, strokes, actual, intercepted, binary_floor)


ROOT = Path(__file__).resolve().parent


def check_file(name, expected):
    value = (ROOT / name).read_text(encoding="utf-8")
    require(value == expected, name + " differs from replay")
    if name.endswith(".svg"):
        ElementTree.fromstring(value)


def meeting():
    calm, gust, ride, pier, dolly = BASE
    for dims in (2, 3):
        for s in BASE + RESERVED:
            for rule in RULES:
                v = score(s, dims, rule)
                require(v.net == 0, "splash counts changed")
                if s is calm or rule == "history":
                    require(not any(v), "negative control or exact history")
                if s in BASE and rule in ("split", "buffer"):
                    require(not any(v), "constant deck velocity")
                if s in RESERVED:
                    require(s.time > rain.SHUTTER, "camera moved before speed change ended")
                if rule in ("vertical", "delay"):
                    require(v.wrong >= binary_floor(s, dims), "binary mask bound")
            for w in FALL:
                require(rain.predicted(s, "history", w) == actual(s, w), "old position")
        require(score(gust, dims, "vertical").false_splash == F(1, 2), "steady drift")
        require(score(ride, dims, "camera").wrong == 0, "riding camera")
        require(score(pier, dims, "camera").false_splash == F(5, 6), "detached camera")
        require(score(pier, dims, "delay").wrong == binary_floor(pier, dims), "one wait")
        require(score(pier, dims, "camera").wrong == (F(1, 3) if dims == 2 else F(1, 12)),
                "pier error denominator")
        for w in FALL:
            require(actual(ride, w) == actual(pier, w) == actual(dolly, w) ==
                    (-H / w, F(0)), "camera changed the rain shadow")
    require(score(pier, 2, "deck").streak_mse == F(256, 9), "side projection")
    require(score(pier, 3, "deck").streak_mse == F(7504, 243), "perspective projection")
    for s, dx in ((ride, -F(10, 3)), (pier, F(10, 3)), (dolly, -F(180, 73))):
        near = list(strokes(s, 3, "camera"))[::6]
        measured = [b[0] - a[0] for a, _, b in near]
        require(measured == ([dx] * 3 if s != dolly else [dx, 0, -dx]), "near drift")
    require(all(a[0] == b[0] for a, _, b in strokes(dolly, 2, "camera")), "side dolly")
    print("All steady shots verified. Pier loses 5/6 of cover with unchanged splash count.")


def changes():
    expected = {
        ("brake", 2): (F(29, 200), F(1, 10), F(1, 640)),
        ("brake", 3): (F(29, 800), F(1, 40), F(1, 2560)),
        ("bend", 2): (F(53, 288), F(119, 1440), F(1, 1440)),
        ("bend", 3): (F(129023, 2211840), F(12331, 442368), F(671, 2211840)),
    }
    for s in RESERVED:
        for d in (2, 3):
            values = tuple(score(s, d, r).wrong for r in ("split", "delay", "buffer"))
            require(values == expected[s.name, d], "challenge errors")
            require(values[2] < binary_floor(s, d) <= values[1] < values[0], "history ranking")
    require(binary_floor(BEND, 3) == F(11539, 442368), "depth challenge floor")
    require([actual(BRAKE, w)[0] for w in FALL] == [-F(147, 200), -F(27, 200)],
            "braking distances")
    for dims in (2, 3):
        require(list(strokes(BASE[0], dims, "split")) == list(strokes(BRAKE, dims, "split")),
                "the two posed histories have different streaks")
        center = ZERO[:dims - 1]
        require([intercepted(BRAKE, w, center) for w in FALL] == [False, True],
                "slow and fast center hits")
        require(all(intercepted(BASE[0], w, center) for w in FALL), "parked center")
    print("Brake and Bend verified. The slow class reaches the center after braking.")


def clocks():
    raw = phase.summary()
    check_file("phase.tsv", raw)
    rows = list(csv.DictReader(StringIO(raw), delimiter="\t"))
    require(len(rows) == 8, "phase table size")
    require(round(phase.CROSS * 1000, 3) == 167.544, "crossing in milliseconds")
    for r in rows:
        values = (int(r["phases"]), int(r["late_at_168_ms"]), round(float(r["max_lag_ms"]), 3))
        target = (250, 231, 3.096) if r["hz"] == "8" else (125, 80, 0.773)
        require(values == target, "phase sweep")
    for a, b in zip(rows[:4], rows[4:]):
        require(float(b["max_wrong_pct"]) < float(a["max_wrong_pct"]), "denser record")
    print("375 clock phases verified. Both rates agree at the adjacent aligned 60 Hz checks.")


if __name__ == "__main__":
    meeting()
    changes()
    clocks()
    check_file("scores.tsv", rain.summary(BASE + RESERVED))
    check_file("brake.svg", draw.brake())
    check_file("frames.svg", draw.frames())
    print("112 score rows and both SVGs match.")
