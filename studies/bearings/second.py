"""A displaced eye turns too. The axis crossing and delayed commands stay explicit."""
from collections import defaultdict
from math import sin, cos, radians
from first import better_turn, side, screen, trial, cost, save
import sys

EYE = -3, -4
YAW = 37
D = 1, 2, 4, 8, 16


def sweep():
    ex, ez = EYE
    for theta in range(-180, 180):
        a, b = radians(theta), radians(theta + YAW)
        loc = sin(a), cos(a)
        ray = sin(b), cos(b)
        for distance in D:
            point = ex+ray[0]*distance, ez+ray[1]*distance
            base = trial(EYE, YAW, loc, distance, "wheel")
            assert base[3] == better_turn(point)
            changes = tuple(better_turn((point[0]+vx*.25, point[1])) for vx in (-4, 4))
            cross = int(ray[0] > 0 and distance > -ex/ray[0])
            yield theta, distance, screen(loc), point, base, changes, cross


def aggregate(rows):
    for name in ("all", "out"):
        points = [r for r in rows if name == "all" or r[2] == "out"]
        wrong = [sum(p[4][j] != p[4][3] for p in points) for j in range(4)]
        yield name, len(points), *wrong, sum(r[5][0] != r[5][1] for r in points), sum(
            c != r[4][3] for r in points for c in r[5]
        )


def split(rows):
    for name in ("all", "out"):
        points = [r for r in rows if name == "all" or r[2] == "out"]
        for label in ("angle", "bin", "crossed", "position", "motion"):
            cells = defaultdict(list)
            for theta, r, _, p, base, next_two, crossed in points:
                if label == "angle":
                    cells[theta].append(base[3])
                elif label == "bin":
                    cells[theta, r >= 5].append(base[3])
                elif label == "crossed":
                    cells[theta, crossed].append(base[3])
                elif label == "position":
                    cells[theta, r].extend(next_two)
                else:
                    for sign, command in zip((-1, 1), next_two):
                        cells[theta, r, sign].append(command)
            yield (name, label, sum(map(len, cells.values())), len(cells),
                   sum(len(a)*(len(a)-1)//2 for a in cells.values()), *cost(cells))


def witnesses(rows):
    # One representative from every bearing where a coarse bin hides a disagreement.
    sets = defaultdict(list)
    for theta, distance, visibility, _, base, delayed, crossed in rows:
        sets[theta, distance >= 5].append((distance, base[3], crossed, visibility))
    for (theta, far), pp in sets.items():
        if len(set(v[1] for v in pp)) <= 1:
            continue
        a = pp[0]
        b = next(p for p in pp if p[1] != a[1])
        yield theta, a[-1], int(far), *a[:3], *b[:3]


def ties():
    # Exact axis cases are deliberately separate. dx = 3/5 cancels ex = -3 at range 5.
    for x, z, name in ((.6, .8, "mast"), (.6, -.8, "aft"), (1, 0, "abeam"), (.28, .96, "ahead")):
        d = 3/x
        for offset in (-.25, 0, .25):
            r = d+offset
            p = (EYE[0]+r*x, EYE[1]+r*z)
            direction = side(*p)
            assert direction == better_turn(p)
            yield name, round(d, 6), offset, int(r >= 5), int(r > d), direction


def main(write=False):
    rows = list(sweep())
    issue = list(witnesses(rows))
    assert len(rows) == 1800
    save("second.tsv", list(aggregate(rows)), (
        "view n division_errors camera_errors rotated_errors pivot_errors split_delays static_on_drift_errors"
    ).split(), write)
    save("pairs.tsv", list(split(rows)), (
        "view info commands groups comparable_pairs mixed_groups min_mistakes flag_cases unequal_pairs"
    ).split(), write)
    save("witnesses.tsv", issue, (
        "degrees view far a_metres a_turn a_crossed b_metres b_turn b_crossed"
    ).split(), write)
    save("exact.tsv", list(ties()), "case crossing_m delta_m far crossed command".split(), write)
    print(f"Checked {len(rows)} positions, {len(rows)*2} delayed turns, {len(issue)} bin conflicts.")


if __name__ == "__main__":
    if not __debug__:
        raise SystemExit("Run with assertions enabled.")
    main(sys.argv[1:] == ["--record"])
