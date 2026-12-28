"""Re-score the shape and motion of the conifers. Python standard library only."""

from argparse import ArgumentParser
import csv
from pathlib import Path
from statistics import median

HERE = Path(__file__).resolve().parent
GROUPS = {"small": [1, 2, 4], "main": [8, 12, 16, 20], "stress": [30, 45]}
OPTIONS = ["flat", "layers"]


def samples(path=HERE):
    with (path / "canopy.csv").open(encoding="utf8", newline="") as data:
        rows = [{k: int(v) for k, v in r.items()} for r in csv.DictReader(data)]
    assert len(rows) == 570
    return rows


def report(values):
    a, b = zip(*values, strict=True)
    return dict(
        pairs=len(a),
        flat=median(a),
        layers=median(b),
        peak_flat=max(a),
        peak_layers=max(b),
        gain=1 - median(b) / median(a),
        wins=sum(x > y for x, y in values),
        ties=sum(x == y for x, y in values),
        losses=sum(x < y for x, y in values),
    )


def summary(rows, group, size, density=2):
    angles = GROUPS[group]
    selected = [
        r
        for r in rows
        if r["density"] == density and r["size"] == size and abs(r["angle"]) in angles
    ]
    losses = []
    changes = []
    flips = 0
    bias = {k: [] for k in OPTIONS}
    for r in selected:
        ink = r["reference"]
        diff = [r[k + "_loss"] / ink for k in OPTIONS]
        losses.append(diff)
        for k in OPTIONS:
            bias[k].append(r[k] / ink - 1.0)
        if abs(r["last_angle"]) in angles:
            assert min(r[k + "_change"] for k in OPTIONS) >= 0
            change = [2 * r[k + "_change"] / (ink + r["previous"]) for k in OPTIONS]
            changes.append(change)
            flips += int((change[0] - change[1]) * (diff[0] - diff[1]) < 0)
    return dict(
        shape=report(losses),
        motion=report(changes),
        reversals=flips,
        bias={k: max(v, key=abs) for k, v in bias.items()},
    )


def keep(rows):
    for size in [88, 176]:
        book = summary(rows, "main", size)
        if book["shape"]["gain"] < 0.15 or book["motion"]["gain"] < 0:
            return False
    return True


if __name__ == "__main__":
    p = ArgumentParser(description=__doc__)
    p.add_argument("--base", type=Path, default=HERE)
    rows = samples(p.parse_args().base)
    print(
        "Boundary contacts",
        sum(v["outer"] > 0 for v in rows),
        "Layers selected",
        keep(rows),
    )
    for d, sizes in [(2, [352, 176, 88, 44]), (4, [88])]:
        for size in sizes:
            for key in GROUPS:
                result = summary(rows, key, size, d)
                print(
                    d,
                    size,
                    key,
                    *[
                        f"{s['flat']:.5f} {s['layers']:.5f} ({s['gain']:.1%}) {s['wins']}v{s['losses']}"
                        for s in (result["shape"], result["motion"])
                    ],
                    "rev",
                    result["reversals"],
                )
