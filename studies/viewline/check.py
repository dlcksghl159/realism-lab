"""Independent projection and occlusion for Viewline. Standard library, Python 3.10+."""

import csv
from math import cos, sin, tan, radians, hypot, sqrt
from pathlib import Path
import sys

if not __debug__:
    raise SystemExit("Run without -O")

HERE = Path(__file__).resolve().parent
FACES = ((700, 0, 960, 0, 100, 0), (360, 75, 416, 24, 70, 3))
PAINT = (
    (-423, 562),
    (-200, 753),
    (171, 216),
    (296, 434),
    (-457, 465),
    (-36, 147),
    (-93, 391),
    (133, 600),
)
NAMES = [f"bud{i}" for i in range(1, 7)] + ["rose", "pair"]
STEPS = (1, 2, 4, 8, 16, 32, 64, 128)


def saved(name):
    with (HERE / (name + ".tsv")).open(encoding="utf8", newline="") as f:
        rows = list(csv.DictReader(f, delimiter="\t"))
    assert all(v and k for r in rows for k, v in r.items())
    return rows


def close(x, y):
    assert abs(float(x) - y) < 1e-6, (x, y)


def make(fold, r, taper):
    # Equal rods form a triangle. Rotate the half chord by its half apex complement.
    h = 20 * cos(radians(fold))
    travel = hypot(h, taper)
    half = sqrt(max(0.0, 100.0 + taper * taper / 4 - travel * travel / 4))
    radius = r + taper * 0.5 - half * h / travel
    level = 140 - h * 0.5 - half * taper / travel
    nodes = []
    for i in range(14):
        nodes.append((140 - i * h, r + taper * i))
        nodes.append((level - i * h, radius + taper * i))
    nodes.append((140 - 14 * h, r + taper * 14))
    return [(a, b, r, (q - r) / (b - a)) for (a, r), (b, q) in zip(nodes, nodes[1:])]


def coordinate(rings, az, y):
    i = int(y)
    u = y - i
    high, low, r, dr = rings[i]
    height = high + (low - high) * u
    d = r + (height - high) * dr
    return d * sin(radians(az)), height, d * cos(radians(az))


def samples(rings, rotation, art):
    if art:
        return [
            (n, *coordinate(rings, rotation + x * 360 / 2048, y * 28 / 1024))
            for n, (x, y) in zip(NAMES, PAINT)
        ]
    return [
        (f"{a}/{k}/{j}", *coordinate(rings, a + rotation, k + j / 4))
        for a in range(-120, 121, 3)
        for k in range(28)
        for j in (1, 3)
    ]


def clear(rings, p, camera, abscissa):
    # Clip the ray to each vertical slab. Instead of finding the two roots, check
    # whether the range of r(t)^2 - distanceToAxis(t)^2 straddles zero.
    _, x, y, z = p
    front, level = camera[:2]
    dx = x - abscissa
    dy = y - level
    dz = z - front
    if dy == 0:
        return x * (abscissa - x) + z * (front - z) >= 0
    minimum = min(y, level)
    maximum = max(y, level)
    A = dx * dx + dz * dz
    B = dx * abscissa + dz * front
    C = front * front + abscissa * abscissa
    for high, low, r, slope in rings:
        if low > maximum or high < minimum:
            continue
        va = (low - level) / dy
        vb = (high - level) / dy
        start = max(0.0, min(va, vb))
        end = min(1.0 - 1e-8, max(va, vb))
        if start > end:
            continue
        R = r + (level - high) * slope
        dr = dy * slope
        a = dr * dr - A
        b = 2 * (dr * R - B)
        c = R * R - C
        h0 = (a * start + b) * start + c
        h1 = (a * end + b) * end + c
        if h0 * h1 <= 0:
            return False
        if a:
            turn = -b / (2 * a)
            if start < turn < end and h0 * ((a * turn + b) * turn + c) <= 0:
                return False
    return True


def camera_view(camera, key):
    base = camera[2]
    if key.startswith("x"):
        return int(key[1:]), base, 0
    v = {"hold": (1, 0), "wide": (0.75, 0), "long": (1.25, 0), "left": (1, -10), "right": (1, 10)}[
        key
    ]
    return 0, base * v[0], radians(v[1])


def screen(q, camera, view):
    _, x, y, z = q
    shift, f, angle = view
    x -= shift
    depth = camera[0] - z
    # Work in image slopes for horizontal yaw.
    side = x / depth
    move = tan(angle)
    u = f * (side - move) / (1 + side * move)
    v = f * (camera[1] - y) / (depth * cos(angle) * (1 + side * move))
    return u, v, -480 <= u < 480 and -300 <= v < 300


def prepare(rings, camera, turn, art):
    front = camera_view(camera, "hold")
    return [
        (p, screen(p, camera, front)[2], clear(rings, p, camera, 0))
        for p in samples(rings, turn, art)
    ]


def depths(pts, camera):
    d = [camera[0] - p[-1] for p, inside, visible in pts if visible and inside]
    lo, hi = min(d), max(d)
    return lo, hi, (1 / lo + 1 / hi) / 2


def record(pts, rings, camera, view, fit):
    shift, f, angle = view
    source = shown = frameIn = frameOut = liveIn = liveOut = 0
    gained = []
    lost = []
    errors = {}
    for p, inside, a in pts:
        name, x, y, z = p
        u, v, framed = screen(p, camera, view)
        b = (a if not shift else clear(rings, p, camera, shift)) if framed else False
        source += inside and a
        shown += b
        if inside != framed:
            frameIn += framed
            frameOut += inside
            liveIn += b
            liveOut += inside and a
        elif inside:
            if a and b:
                # Parallel displacement per unit disparity. A pan about the source
                # center leaves a ray unchanged for any position on it.
                true = 1 / (camera[0] - z)
                deltas = [
                    shift * f * (proxy - true) for proxy in (1 / (camera[0] - 100), fit, true)
                ]
                errors[name] = [(abs(d), not (-480 <= u - d < 480)) for d in deltas]
            elif a:
                lost.append(name)
            elif b:
                gained.append(name)
    out = dict(
        source=source,
        shown=shown,
        shared=len(errors),
        revealed=len(gained),
        covered=len(lost),
        frameIn=frameIn,
        frameOut=frameOut,
        liveIn=liveIn,
        liveOut=liveOut,
        newPoint=next(iter(gained), "-"),
        lostPoint=next(iter(lost), "-"),
    )
    for i, prefix in enumerate(("front", "fit", "depth")):
        peak = max((r[i][0] for r in errors.values()), default=0)
        bad = [k for k, r in errors.items() if r[i][0] > 1]
        out[prefix + "Over"] = len(bad)
        out[prefix + "Outside"] = sum(r[i][1] for r in errors.values())
        out[prefix + "Peak"] = peak
        out[prefix + "Point"] = next(
            (k for k, r in errors.items() if peak > 1e-10 and peak - r[i][0] < 1e-10), "-"
        )
        out[prefix + "Names"] = ",".join(bad) or "-"
    out["newNames"] = ",".join(gained) or "-"
    out["lostNames"] = ",".join(lost) or "-"
    return out


def initial(index):
    camera = FACES[index]
    rows = saved("near" if index else "initial")
    planes = saved("near-planes" if index else "planes")
    found = set(STEPS)
    views = ["hold", "wide", "long", "left", "right"] + [
        f"x{sign}{d}" for d in STEPS for sign in "-+"
    ]
    assert len(rows) == 126 and len(planes) == 3
    it = iter(rows)
    for fold, plane in zip((0, 29, 58), planes):
        rings = make(fold, *camera[4:])
        samples = prepare(rings, camera, camera[3], False)
        lo, hi, fit = depths(samples, camera)
        for key, v in zip(("fold", "near", "far", "planeZ"), (fold, lo, hi, camera[0] - 1 / fit)):
            close(plane[key], v)
        for key, v in (("frontLimit", 1 / (camera[0] - 100)), ("fitLimit", fit)):
            close(plane[key], 1 / (camera[2] * max(abs(v - 1 / lo), abs(v - 1 / hi))))
        for kind, pts in (("samples", samples), ("marks", prepare(rings, camera, camera[3], True))):
            for view in views:
                r = next(it)
                assert (r["fold"], r["set"], r["view"]) == (str(fold), kind, view)
                v = camera_view(camera, view)
                o = record(pts, rings, camera, v, fit)
                for k, a in r.items():
                    if k in ("fold", "set", "view"):
                        continue
                    if k.endswith("Peak"):
                        close(a, o[k])
                    else:
                        assert a == str(o[k]), (view, k, a, o[k])
                if kind == "samples" and v[0] and not (o["frontOver"] and o["fitOver"]):
                    found.discard(abs(v[0]))
    assert found == ({8, 16, 32, 64, 128} if index else {16, 32, 64, 128})
    print("Parallel and fixed-eye views, shortest qualifying move", min(found), "mm")


def film(frame):
    t = (frame + 0.5) / 24

    def ramp(a, b):
        s = max(0, min(1, (t - a) / (b - a)))
        return 6 * s**5 - 15 * s**4 + 10 * s**3

    fold = (
        29
        - 19 * ramp(3.73, 6.76)
        + 48 * ramp(7.71, 11.56)
        - 39 * ramp(13.05, 17.91)
        + 10 * ramp(17.88, 19.93)
    )
    turn = (
        -14
        + 11 * ramp(0.5, 5.8)
        - 4 * ramp(5.84, 8.2)
        + 23 * ramp(7.83, 13.4)
        - 30 * ramp(13.62, 19.1)
    )
    return fold, turn


def motion(full=False):
    camera = FACES[0]
    rows = saved("flowers")
    assert len(rows) == 960
    keep = {0, 83, 84, 167, 168, 305, 306, 363, 364, 479, 175, 266, 122, 151}
    runs = 0
    for i in range(480):
        fold, turn = film(i)
        rings = make(fold, 100, 0)
        marks = prepare(rings, camera, turn, True)
        consider = full or i in keep
        if consider:
            dense = prepare(rings, camera, turn, False)
            lo, hi, fit = depths(dense, camera)
            runs += 1
        for j, view in enumerate(("x-16", "x+16")):
            r = rows[2 * i + j]
            assert (r["frame"], r["view"]) == (str(i), view)
            if consider:
                close(r["near"], lo)
                close(r["far"], hi)
            else:
                fit = (1 / float(r["near"]) + 1 / float(r["far"])) / 2
            for name in ("marks", "grid"):
                if name == "grid" and not consider:
                    continue
                predicted = record(
                    marks if name == "marks" else dense,
                    rings,
                    camera,
                    camera_view(camera, view),
                    fit,
                )
                for k, field in [
                    ("Shared", "shared"),
                    ("FrontOver", "frontOver"),
                    ("FitOver", "fitOver"),
                    ("New", "revealed"),
                    ("Lost", "covered"),
                    ("FitPeak", "fitPeak"),
                ]:
                    close(r[name + k], predicted[field])
                if name == "marks":
                    for k in ("frontNames", "fitNames", "newNames", "lostNames"):
                        assert r[k] == predicted[k]
    for k in [
        "gridFrontOver",
        "gridFitOver",
        "gridNew",
        "gridLost",
        "marksFrontOver",
        "marksFitOver",
    ]:
        assert all(int(r[k]) > 0 for r in rows)
    assert sum(int(r["marksNew"]) > 0 for r in rows) == 61
    assert sum(int(r["marksLost"]) > 0 for r in rows) == 46
    assert all(
        "rose" in r["fitNames"].split(",") and "rose" not in r["frontNames"].split(",")
        for r in rows
    )
    print("Eight painted centers at 480 timestamps. Independent dense grids at", runs, "of them.")


if __name__ == "__main__":
    if sys.argv[1:] not in ([], ["--full"]):
        raise SystemExit("Run without flags, or --full for every dense grid")
    initial(0)
    initial(1)
    motion("--full" in sys.argv)
