"""The first three camera rigs. Coordinates are (right, forward) in metres."""
from collections import Counter, defaultdict
from itertools import product
from math import radians, cos, sin, tan
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parent
EPS = 1e-10
RANGES = 2, 8
RIGS = ("center", 0, 0), ("right", 3, 0), ("swivel", 0, 90)


def save(name, rows, fields, record=False):
    table = "\t".join(fields) + "\n"
    table += "".join("\t".join(map(str, row)) + "\n" for row in rows)
    file = ROOT / name
    if record:
        file.write_bytes(table.encode())
    assert file.read_text(encoding="utf8") == table, name


def side(x, z):
    if abs(x) > EPS:
        return "R" if x > 0 else "L"
    if abs(z) <= EPS:
        return "here"
    return "ahead" if z > 0 else "either"


def rotate(ray, yaw):
    a = radians(yaw)
    x, z = ray
    return x*cos(a)+z*sin(a), z*cos(a)-x*sin(a)


def better_turn(point, yaw=0):
    """Independent right/left comparison in world space, including the two ties."""
    def aligned(theta):
        x, z = point
        return x*sin(radians(theta)) + z*cos(radians(theta))

    diff = aligned(yaw+1) - aligned(yaw-1)
    if abs(diff) > 1e-12:
        return "R" if diff > 0 else "L"
    if abs(aligned(yaw)) < EPS:
        return "here"
    return "ahead" if aligned(yaw) > 0 else "either"


def bearings():
    for x, z in ((3, 4), (4, 3)):
        for a, b in product((-1, 1), repeat=2):
            yield (a*x/5, b*z/5)
    yield from [(-1, 0), (1, 0), (0, -1), (0, 1)]


def screen(d):
    x, z = d
    return "in" if z > 0 and abs(x) <= z*tan(radians(30)) else "out"


def trial(eye, yaw, ray, distance, role):
    u, v = ray
    x, z = rotate(ray, yaw)
    ex, ez = eye
    p = ex + distance*x, ez + distance*z
    raw = "blank" if abs(v) < EPS else side(u/v, 1)
    camera = side(u, v)
    hull = role == "wheel"
    remap = side(x, z) if hull else camera
    target = side(*p) if hull else camera
    proof = better_turn(p) if hull else better_turn((p[0]-ex, p[1]-ez), yaw)
    assert target == proof
    return raw, camera, remap, target


def measure(group, rig, rays):
    key, cx, yaw = rig
    for role in ("eye", "wheel"):
        for i, ray in enumerate(rays):
            for dist in RANGES:
                a, b, c, d = trial((cx, 0), yaw, ray, dist, role)
                yield (group, key, role, i, dist, screen(ray), a, b, c, d)


def cost(classes):
    mixed = forced = abstain = labels = 0
    for partition in classes.values():
        c = Counter(partition)
        if len(c) > 1:
            mixed += 1
            forced += len(partition) - max(c.values())
            abstain += len(partition)
            labels += sum(1 for j, a in enumerate(partition) for b in partition[j+1:] if a != b)
    return mixed, forced, abstain, labels


def count(rows):
    for visible in ("all", "out"):
        cells = defaultdict(list)
        for row in rows:
            if visible == "out" and row[5] == "in":
                continue
            cells[row[:3]].append(row)
        for key, values in cells.items():
            by_ray = defaultdict(list)
            for row in values:
                by_ray[row[3]].append(row[-1])
            stats = [sum(r[i] != r[-1] for r in values) for i in range(-4, 0)]
            yield (*key, visible, len(values), *stats, len(by_ray), *cost(by_ray))


def main(record=False):
    initial = [r for a in RIGS for r in measure("small", a, list(bearings()))]
    large = list(measure("sweep", RIGS[0], [rotate((0, 1), i) for i in range(-180, 180)]))
    summary = list(count(initial+large))
    save("turns.tsv", initial, "set rig task ray metres view division camera rotated pivot".split(), record)
    save("first.tsv", summary, (
        "set rig task view n division_errors camera_errors rotated_errors pivot_errors rays "
        "mixed min_mistakes flag_cases unequal_pairs"
    ).split(), record)
    print(f"Checked {len(initial)} initial and {len(large)} sweep decisions, {len(summary)} tallies.")


if __name__ == "__main__":
    if not __debug__:
        raise SystemExit("Run with assertions enabled.")
    main(sys.argv[1:] == ["--record"])
