"""Separate hidden and off-screen markers in the two camera trials."""

from collections import Counter
from gzip import decompress
from hashlib import sha256
from itertools import product
from math import cos, sin, pi, hypot, isclose, tan
from pathlib import Path
import json
import sys

HERE = Path(__file__).resolve().parent
CHART = json.loads((HERE.parents[1] / "web/moon/bench.json").read_bytes())
WALLS = list(CHART["covers"].values())
for guard in CHART["eyes"]:
    r = guard["side"] / 2
    x, z = guard["x"], guard["z"]
    WALLS.append([x - r, z - r, x + r, z + r])


def valid(x, z):
    return (
        abs(x) <= 44.2 + 1e-9
        and abs(z) <= 30.2 + 1e-9
        and all(hypot(max(a - x, 0, x - c), max(b - z, 0, z - d)) >= 3.8 - 1e-9 for a, b, c, d in WALLS)
    )


def move(x, z, i):
    # Independent check. Minimize the piecewise quadratic squared distance
    # on every segment cut by a box side or its extension.
    u, v = -8.4 * sin(i * pi / 4), -8.4 * cos(i * pi / 4)
    if not valid(x + u, z + v):
        return False
    for a, b, c, d in WALLS:
        if (
            min(x, x + u) > c + 3.8
            or max(x, x + u) < a - 3.8
            or min(z, z + v) > d + 3.8
            or max(z, z + v) < b - 3.8
        ):
            continue
        cuts = [0, 1]
        for delta, t in [(a - x, u), (c - x, u), (b - z, v), (d - z, v)]:
            if abs(t) > 1e-10 and 0 < delta / t < 1:
                cuts.append(delta / t)
        cuts.sort()
        for l, r in zip(cuts, cuts[1:]):
            w = (l + r) * 0.5
            px, pz = x + w * u, z + w * v
            ex = px - min(c, max(a, px))
            ez = pz - min(d, max(b, pz))
            vel = (u * u if ex else 0) + (v * v if ez else 0)
            dt = min(r - w, max(l - w, -(u * ex + v * ez) / vel)) if vel else 0
            if hypot(ex + u * dt if ex else 0, ez + v * dt if ez else 0) < 3.8 - 1.0e-9:
                return False
    return True


def projections(item, coords):
    l, t, r, b = item["rect"]
    width, height = item["width"], item["height"]
    span = max(27, item["minimumWidth"] * height / width)
    length = span * 0.5 / tan(37 * pi / 360)
    y = length * sin(item["tilt"] * pi / 180)
    assert isclose(item["eye"][1], y + 0.75) and isclose(hypot(item["eye"][2], y), length)
    sizes = []
    missed = []
    clipped = []
    assert len(item["headings"]) == 8
    for i, pose in enumerate(item["headings"]):
        box = pose["bounds"]
        assert box["near"] > 0.12 and box["far"] < 310
        if box["x0"] < l or box["x1"] > r or box["y0"] < t or box["y1"] > b:
            clipped.append(i)
        x, z, depth = pose["front"]
        if not 0.04 <= x <= 0.96 or not 0.04 <= z <= 0.96:
            missed.append(i)
        sizes.append([(box["x1"] - box["x0"]) * width, (box["y1"] - box["y0"]) * height])
    bad = [(x, z, i) for x, z, mask in coords for i in missed if mask & (1 << i)]
    return dict(
        size=[width, height],
        angle=item["tilt"],
        minWidth=item["minimumWidth"],
        leastPixels=[round(min(row[j] for row in sizes), 3) for j in [0, 1]],
        clipped=len(coords) * len(clipped),
        firstClip=coords[0][:2] + [clipped[0]] if clipped else None,
        missing=len(bad),
        first=bad[0] if bad else None,
    )


def visibility(test, coords):
    count = Counter()
    center = 0
    high = -1
    worst = None
    for i, heading in enumerate(test["masks"]):
        assert len(heading) == 4
        for j, flags in enumerate(heading):
            for (x, z, _), mask in zip(coords, flags, strict=True):
                assert 0 <= mask <= 511
                n = mask.bit_count()
                count[n] += 1
                center += int(bool(mask & 16))
                if n > high:
                    high = n
                    worst = dict(x=x, z=z, bird=i * 90, actor=j * 45, mask=mask)
    assert sum(count.values()) == len(coords) * 16
    return dict(
        eye=[round(v, 5) for v in test["eye"]],
        center=center,
        blocked=[count[i] for i in range(10)],
        worst=worst if high else None,
    )


def score(data):
    if "--stage" in sys.argv:
        assert (
            data["sha256"]
            == sha256((HERE.parents[1] / "docs/moon/workshop/stage.bin").read_bytes()).hexdigest()
        )
    points = data["positions"]
    expected = [(x, z) for z in range(-30, 31) for x in range(-44, 45) if valid(x, z)]
    for (x, z), (a, b, m) in zip(expected, points, strict=True):
        assert (x, z) == (a, b)
        assert m == sum(int(move(x, z, i)) << i for i in range(8)), (x, z, m)
    poses = data["poses"]
    assert [(p["width"], p["tilt"], p["minimumWidth"]) for p in poses] == list(
        product([1440, 1024, 844, 390], [45, 62], [0, 24])
    )
    assert len(data["tests"]) == 4
    assert {tuple(p["eye"]) for p in poses} == {tuple(t["eye"]) for t in data["tests"]}
    return dict(
        sha256=data["sha256"],
        points=len(points),
        cases=len(points) * 8,
        clear=sum(p[-1].bit_count() for p in points),
        projections=[projections(p, points) for p in poses],
        visibility=[visibility(t, points) for t in data["tests"]],
    )


if __name__ == "__main__":
    data = json.loads(decompress((HERE / "framing-runs.json.gz").read_bytes()))
    table = score(data)
    raw = (json.dumps(table, indent=2) + "\n").encode()
    path = HERE / "framing.json"
    if "--write" in sys.argv:
        path.write_bytes(raw)
    assert path.read_bytes() == raw
    print(table["cases"], table["clear"])
