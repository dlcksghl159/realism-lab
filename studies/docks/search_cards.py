"""Replay the exploratory choices on the development trees only."""

from io import StringIO
from argparse import ArgumentParser
import csv

import canopy
from canopy_score import summary
from bend import fit, project

TRIALS = [
    (1, 16, 0.5),
    (2, 8, 0.52),
    (4, 8, 0.6),
    (5, 10, 0.41),
    (6, 15, 0.38),
    (6, 15, 0.55),
    (6, 15, 0.76),
    (6, 15, 0.55, True),
    (8, 16, 0.33),
    (8, 16, 0.59),
    (10, 22, 0.7),
    (12, 32, 0.42),
    (12, 32, 0.8),
    (18, 48, 0.67),
    (12, 32, 0.14),
    (14, 34, 0.3),
    (16, 36, 0.33),
    (18, 40, 0.33),
    (20, 48, 0.51),
    (24, 52, 0.35),
    (24, 52, 0.48),
    (28, 64, 0.38),
    (32, 66, 0.36),
    (44, 88, 0.49),
    (48, 104, 0.48),
    (60, 128, 0.5),
    (30, 80, 0.66),
]


def poses(key, source, paired):
    for i, cloud in enumerate(source):
        depth, _ = fit(cloud, *key)
        for angle in (8, 12, 16, 20, -8, -12, -16, -20):
            three = paired[i, angle].copy()
            three[2] = project(depth, angle)
            yield i, angle, three


def replay():
    pairs = {
        (i, angle): a
        for i, angle, a in canopy.read(2, canopy.HERE)
        if abs(angle) in (8, 12, 16, 20)
    }
    source = [canopy.variants(i)[0] for i in range(6)]
    out = StringIO()
    writer = csv.writer(out, lineterminator="\n")
    writer.writerow(
        "nx ny sigma favor_tips size shape_gain motion_gain motion_losses".split()
    )
    for key in TRIALS:
        rows = list(canopy.score(poses(key, source, pairs), 2))
        for size in [88, 176, 352]:
            book = summary(rows, "main", size)
            writer.writerow(
                [
                    *key[:3],
                    int(len(key) > 3),
                    size,
                    round(book["shape"]["gain"], 6),
                    round(book["motion"]["gain"], 6),
                    book["motion"]["losses"],
                ]
            )
    return out.getvalue().encode()


if __name__ == "__main__":
    p = ArgumentParser(description=__doc__)
    p.add_argument("--capture", action="store_true")
    if p.parse_args().capture:
        canopy.CACHE.mkdir(exist_ok=True, parents=True)
        (canopy.CACHE / "search_cards.csv").write_bytes(replay())
    else:
        assert replay() == (canopy.HERE / "search_cards.csv").read_bytes()
