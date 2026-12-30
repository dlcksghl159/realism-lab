"""Check the recorded ray results against independent section and clearance calculations."""
from collections import Counter
from csv import DictReader
from itertools import product
from math import atan2, cos, degrees, hypot, isclose, pi, radians, sin, sqrt, tan
from pathlib import Path

HERE = Path(__file__).resolve().parent


def read(stem):
    with (HERE / (stem + ".tsv")).open(encoding="utf8", newline="") as f:
        for row in DictReader(f, delimiter="\t"):
            yield {k: v if k in ("method", "config") else float(v) for k, v in row.items()}


def near(a, b):
    assert isclose(a, b, abs_tol=0.000000011, rel_tol=1e-10), (a, b)


def section(row):
    taper = row["config"].startswith(("second", "taper"))
    half = 1.5 if taper else 0.0
    waist = 71.5 if taper else 100.0
    avg = 91 if taper else 100
    angle = radians(row["degree"])
    c, s = cos(angle), sin(angle)
    rest = hypot(10, half)
    method = row.get("method", "chord")
    depth = 0 if method == "scale" else 10 * s
    half_height = 10 * c
    # Work in a two-link frame rotated into the current chord for the corrected crease.
    if method == "chord":
        hyp = hypot(half, half_height)
        dz, dy = depth * half_height / hyp, depth * half / hyp
        near(row["minHeight"], half_height - dy)
    else:
        dz, dy = depth, 0
    l1 = hypot(half - dz, half_height + dy)
    l2 = hypot(half + dz, half_height - dy)
    near(row["worst"], max(abs(l1 - rest), abs(l2 - rest)))
    near(row["sideLength"], 14 * (l1 + l2))
    near(row["lengthError"], 14 * (l1 + l2 - 2 * rest))
    near(row["waistLoss"], dz / waist)
    surface = (2 * avg - dz) * (l1 + l2) + half * (l2 - l1)
    near(row["areaLoss"], 1 - surface / (4 * avg * rest))
    assert row["exposed"] == 28 and row["ring"] == row["mark"] == 1
    if "yaw" in row:
        yaw, tilt = radians(row["yaw"]), radians(row["elevation"])
        for label, radius, y in [
            ("ring", avg, 140 - 140 * c),
            ("mark", avg + (half - dz) / 2, 140 - 145 * c - dy / 2),
        ]:
            near(row[label + "X"], -radius * sin(yaw))
            near(row[label + "Y"], y * cos(tilt) - radius * cos(yaw) * sin(tilt))


def record(row):
    section(row)
    n = row["total"]
    assert n == 8064
    near(row["dark"], 0)
    near(row["emissive"], 0.28)
    near(row["screenReference"], 1)
    near(row["intensity"] * cos(radians(row["tilt"])), 1)
    assert 0 <= row["above"] <= row["leaked"] <= row["unblocked"] <= row["open"]
    assert row["open"] <= row["visible"] <= n and row["open"] <= row["aperture"] <= n
    assert row["leaked"] <= row["faces"] <= row["aperture"]
    assert 0 <= row["thresholdArea"] <= row["positiveArea"] <= row["projectedArea"] <= row["facingArea"]
    assert bool(row["leaked"]) == (row["peak"] > 0) == (row["mean"] > 0)
    if row["config"] == "first0" and not row["degree"] and not row["tilt"]:
        assert row["leaked"] == 4032
        near(row["projectedArea"], 56000 * pi / (96 * sin(pi / 96)))
        near(row["peak"], 0.28**2 * 0.68 * cos(pi / 96) / pi)
        assert abs(row["projectedArea"] - 56000) < 10


def boundary(degree, bottom, bow, angle=68, shift=0):
    gap = 270 - bow - bottom + shift
    return 140 - 280 * cos(radians(degree)) + gap * tan(radians(angle)) - 205


def audit():
    first = list(read("first"))
    second = list(read("second"))
    split = list(read("separate"))
    for rows, configs, methods, tilts in [
        (first, ["first0", "first24"], ["scale", "pleat"], [0, 68]),
        (second, ["second"], ["scale", "pleat"], [0, 68]),
        (split, [a + b + c for a, b, c in product(("level", "taper"), ("Flat", "Bent"), ("Low", "High"))],
         ["pleat"], [68]),
    ]:
        keys = [(r["config"], r["method"], r["degree"], r["tilt"]) for r in rows]
        assert keys == list(product(configs, methods, range(61), tilts))
        for row in rows:
            record(row)
            tag = row["config"]
            assert row["bow"] == (65 if tag == "second" or "Bent" in tag else 0)
            assert row["elevation"] == (18 if tag == "second" or "High" in tag else 0)
            assert row["yaw"] == (0 if tag == "first0" else 24)
            bottom = 112 if tag.startswith(("second", "taper")) else 100
            miss = row["degree"] == (53 if bottom == 112 else 45) and row["method"] == "pleat"
            available = boundary(row["degree"], bottom, row["bow"], row["tilt"]) < 0
            missed = bool(row["tilt"] and row["bow"] and miss)
            assert bool(row["leaked"]) == (available and not missed)
    chord = list(read("chord"))
    assert [(r["config"], r["degree"]) for r in chord] == list(product(["cylinder", "taper"], range(61)))
    for row in chord:
        section(row)
        assert row["worst"] < 0.05 and row["minHeight"] > 2.5
    def distance(degree):
        h = 20 * cos(radians(degree))
        return h / 2 - 30 * sin(radians(degree)) / hypot(3, h)
    assert distance(68) > 0 > distance(69)
    theta = degrees(atan2(355, 93))
    move = 355 / tan(radians(68)) - 93
    assert 75 < theta < 76 and 50 < move < 51
    beams = list(read("beams"))
    setups = [(0, 0), (68, 0), (76, 0), (68, 51), (76, -10), (68, 41)]
    assert Counter((r["config"], r["degree"], (r["tilt"], r["shift"])) for r in beams) == Counter(
        product(["cylinder", "taper"], range(61), setups))
    for row in beams:
        taper = row["config"] == "taper"
        bottom, bow = (112, 65) if taper else (100, 0)
        tilt, shift = row["tilt"], row["shift"]
        worst = boundary(0, bottom, bow, tilt, shift)
        near(row["gap"], 270 - bow - bottom + shift)
        near(row["minClear"], worst)
        near(row["current"], boundary(row["degree"], bottom, bow, tilt, shift))
        near(row["ratio"] * cos(radians(tilt)), 1)
        assert row["guard"] == (worst >= 10)
        if row["current"] >= 0:
            assert row["leaked"] == 0
        if taper and not row["degree"]:
            assert bool(row["leaked"]) == ((tilt, shift) not in [(76, 0), (68, 51)])
    tight = list(read("tight"))
    assert len(tight) == 20
    for row in tight:
        assert row["total"] == 8064 * row["grid"]**2
        assert bool(row["leaked"]) == bool(row["area"]) == (row["grid"] > 1)
    print("Mulberry · 488 original, 244 reserved and 488 isolation rows checked.")
    print("122 corrected profiles, 732 beam estimates and 20 density checks agree.")


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O.")
    audit()
