"""Replay the measured poses and independently sample both finite segments."""

from collections import Counter
import csv
import gzip
import json
from math import cos, dist, hypot, radians, sin, sqrt
from pathlib import Path
import sys

from section import intersections

HERE = Path(__file__).resolve().parent
TICKS = (26, 57, 102, 106)
GRID = range(-180, 180, 10)
CHECKS = dict(
    face="sleeve_face",
    wood="sleeve_last",
    cloth="sleeve_cloth",
    scarf="sleeve_scarf",
    handFace="hand_face",
)


def sub(a, b):
    return tuple(x - y for x, y in zip(a, b, strict=True))


def add(a, b, s=1):
    return tuple(x + y * s for x, y in zip(a, b, strict=True))


def dot(a, b):
    return sum(x * y for x, y in zip(a, b, strict=True))


def cross(a, b):
    return (a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0])


def norm(a):
    size = hypot(*a)
    return tuple(x / size for x in a)


def segment(a, b, p):
    edge = sub(b, a)
    t = dot(sub(p, a), edge) / dot(edge, edge)
    return dist(p, add(a, edge, min(1, max(0, t))))


def witness(pair):
    # Independently intersect each edge with the other triangle's plane.
    for first, second in [pair, pair[::-1]]:
        a, b, c = second
        n = cross(sub(b, a), sub(c, a))
        for p, q in zip(first, first[1:] + first[:1]):
            d, e = dot(n, sub(p, a)), dot(n, sub(q, a))
            if d * e >= 0:
                continue
            hit = add(p, sub(q, p), d / (d - e))
            if all(
                dot(cross(sub(y, x), sub(hit, x)), n) > 1e-9 for x, y in [(a, b), (b, c), (c, a)]
            ):
                return True
    return False


def read(path):
    with path.open(encoding="utf8") as f:
        return list(csv.DictReader(f, delimiter="\t"))


def flags(row):
    return {k for k in CHECKS if row[k] == "1"}


def elbow(row):
    return tuple(float(row[k]) for k in ("x", "y", "z"))


def check_rows(folder, prior):
    sweep = read(folder / "surfaces.tsv")
    rest = read(folder / "remainder.tsv")
    data = {(r["setup"], int(r["tick"]), int(r["deg"])): r for r in sweep + rest}
    assert len(sweep) == 288 and len(rest) == 492 and len(data) == 780
    for (setup, tick, deg), row in data.items():
        assert setup in ("high", "shot")
        assert (tick in TICKS and deg in GRID) or (
            setup == "shot" and 0 <= tick < 168 and deg in (-20, -10, 0)
        )
        assert all(row[k] in ("0", "1") for k in CHECKS)
        assert 0 <= float(row["wristError"]) < 0.00002
        assert 0 <= float(row["axisError"]) < 0.000001
        assert 0 <= float(row["padError"]) < 0.00002
        ref = prior[setup, tick]
        if not deg:
            assert abs(float(row["padError"]) - float(ref["left_error"])) < 0.000001
            # The earlier study grouped both arms. These particular booleans coincide.
            assert all(row[name] == ref[key] for name, key in CHECKS.items())
    for tick in range(168):
        # The three positions must actually move along the elbow circle.
        d = float(prior["shot", tick]["left_span"])
        along = (10.19**2 - 8.95**2 + d * d) / (2 * d)
        radius = sqrt(10.19**2 - along**2)
        for a, b in [(-20, -10), (-10, 0), (-20, 0)]:
            span = dist(elbow(data["shot", tick, a]), elbow(data["shot", tick, b]))
            assert abs(span - 2 * radius * sin(radians((b - a) / 2))) < 0.00004
    return data


def circle(p, upper, lower):
    s, w = p["shoulder"], p["wrist"]
    axis = norm(sub(w, s))
    normal = norm(cross(axis, p["guide"]))
    d = dist(s, w)
    along = (upper**2 - lower**2 + d * d) / (2 * d)
    center = add(s, axis, along)
    radius = sqrt(upper**2 - along**2)
    offset = cross(normal, axis)

    def point(deg):
        angle = radians(deg)
        return add(add(center, offset, radius * cos(angle)), normal, radius * sin(angle))

    return point


def check_ball(p, meta, entry, poses):
    s, w = p["shoulder"], p["wrist"]
    point = circle(p, meta["upper"], meta["lower"])
    balls = []
    for cx, cy, cz, r in meta["cover"] if entry["model"] == "four" else [[0, 0, 0, 16.8]]:
        center = p["head"]
        for axis, amount in zip(p["axes"], (cx, cy, cz), strict=True):
            center = add(center, axis, amount)
        balls.append((center, r))
    ends = [(s, meta["upperRadius"]), (w, meta["lowerRadius"])]

    def clearance(e):
        return min(segment(a, e, c) - thickness - r for a, thickness in ends for c, r in balls)

    def inside(angle):
        return any(lo <= angle <= hi for lo, hi in arcs)

    arcs = json.loads(entry["degrees"])
    assert all(-180 <= lo <= hi <= 180 for lo, hi in arcs)
    assert all(a[1] < b[0] for a, b in zip(arcs, arcs[1:]))
    for angle in range(-180, 181):
        assert inside(angle) == (clearance(point(angle)) >= 0)
    for a, b in arcs:
        for t in [a, b]:
            if abs(t) < 180:
                assert abs(clearance(point(t))) < 1e-7
    wrist = min(dist(w, c) - meta["lowerRadius"] - r for c, r in balls)
    assert abs(float(entry["wristGap"]) - wrist) < 1e-7
    assert abs(float(entry["gap0"]) - clearance(p["elbow"])) < 1e-7
    allowed = {d for d in GRID if inside(d)}
    for d, row in poses.items():
        assert dist(elbow(row), point(d)) < 0.00004
        assert (d in allowed) == (clearance(elbow(row)) >= 0)
    blocked = {d for d, row in poses.items() if "face" in flags(row)}
    actual = (len(allowed), len(allowed & blocked), len(set(GRID) - allowed - blocked))
    assert actual == tuple(int(entry[k]) for k in ("allowed", "miss", "reject"))
    return allowed


def run(folder):
    with gzip.open(HERE.parent / "seam" / "poses.tsv.gz", "rt", encoding="utf8") as f:
        prior = {
            (r["trial"], int(r["tick"])): r
            for r in csv.DictReader(f, delimiter="\t")
            if r["take"] == "A"
        }
    data = check_rows(folder, prior)
    meta = json.loads((folder / "markers.json").read_bytes())
    assert (meta["upper"], meta["lower"], meta["upperRadius"], meta["lowerRadius"]) == (
        10.19,
        8.95,
        5.75,
        5.35,
    )
    labels = {(r["setup"], int(r["tick"]), r["model"]): r for r in read(HERE / "arcs.tsv")}
    assert len(labels) == 16
    common = set(GRID)
    seen = set()
    for p in meta["poses"]:
        trial, t = p["trial"], p["tick"]
        seen.add((trial, t))
        grid = {deg: data[trial, t, deg] for deg in GRID}
        assert abs(dist(p["shoulder"], p["wrist"]) - float(prior[trial, t]["left_span"])) < 0.00001
        assert dist(p["elbow"], elbow(grid[0])) < 1e-7
        info = p["coverage"]
        assert info["polygons"] == 8800 and info["faceSlack"] > 0.018
        assert info["upperExtent"] < 5.696 and info["lowerExtent"] < 5.317
        for model in ["one", "four"]:
            angles = check_ball(p, meta, labels[trial, t, model], grid)
            if trial == "shot" and model == "four":
                common.intersection_update(angles)
        if trial == "high" and t in (102, 106):
            assert p["witness"]["parts"] == ["Cuff" if t == 102 else "Paw", "Hazelnut"]
            assert witness(p["witness"]["triangles"])
        if trial == "high" and t in (57, 102, 106):
            assert all(flags(row) & {"face", "wood", "cloth"} for row in grid.values())
    assert len(seen) == 8
    assert flags(data["high", 102, 0]) == {"face", "scarf"}
    assert flags(data["high", 102, 60]) == {"wood", "cloth", "scarf"}
    assert sum("face" not in flags(data["high", 102, a]) for a in GRID) == 12
    assert (labels["high", 102, "one"]["allowed"], labels["high", 102, "four"]["allowed"]) == (
        "22",
        "0",
    )
    assert all("handFace" in flags(data["high", 106, a]) for a in GRID)
    assert all("scarf" in flags(row) for (setup, _, _), row in data.items() if setup == "high")
    assert flags(data["shot", 57, -120]) == {"face", "scarf"}
    assert flags(data["shot", 57, -70]) == {"scarf"}
    assert not flags(data["shot", 57, -10])
    for model, expected in [("one", (189, 28, 19)), ("four", (127, 0, 53))]:
        sums = tuple(
            sum(int(row[k]) for row in labels.values() if row["model"] == model)
            for k in ("allowed", "miss", "reject")
        )
        assert sums == expected
        print(model, "sphere model    allowed, missed crossings, rejected with no crossing", sums)
    cuts = json.loads((folder / "sections.json").read_bytes())
    assert Counter((a, b) for a, b, _ in intersections(cuts["0"])) == {("Cuff", "Hazelnut"): 2}
    assert Counter((a, b) for a, b, _ in intersections(cuts["60"])) == {
        ("Sleeve", "Last"): 2,
        ("Sleeve", "Cloth"): 2,
    }
    assert common == set(range(-70, 161, 10))
    picked = {d for d in GRID if all(not flags(data["shot", t, d]) for t in TICKS)}
    assert picked == {-20, -10, 0}
    failures = [
        (d, t, flags(data["shot", t, d]))
        for d in sorted(picked)
        for t in range(168)
        if flags(data["shot", t, d])
    ]
    assert failures == [(-20, t, {"scarf"}) for t in (87, 88, 89)]
    print("780 poses, 2 crossing witnesses. Scarf at -20 degrees on A87, A88 and A89.")


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Keep assertions enabled")
    run(Path(sys.argv[1]) if len(sys.argv) > 1 else HERE)
