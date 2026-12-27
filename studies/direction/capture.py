"""Acquire the directional study from the same processed RGB files and reader."""

import argparse
import csv
from pathlib import Path

from paths import CACHE, REFERENCE, ITEMS, RAYS, WIDE
from collect import input_file
from analyze import read
from reference import evaluate


def gather(binary, prior):
    _, old = read(prior)
    with (prior / "offaxis.csv").open(newline="", encoding="utf8") as f:
        for row in csv.DictReader(f):
            k = tuple(float(row[k]) for k in ("view", "axis", "polar", "relative"))
            old[row["material"]][k] = tuple(float(row[k]) for k in ("red", "green", "blue"))
    CACHE.mkdir(parents=True, exist_ok=True)
    rows = []
    for name, item in ITEMS.items():
        values = evaluate(binary, input_file(name, item, False), RAYS)
        for i, rgb in enumerate(values):
            if i < 24 and any(
                abs(x - y) > 1e-6 + abs(y) * 1e-6 for x, y in zip(rgb, old[name][WIDE[i]])
            ):
                raise ValueError(f"Changed direction convention on {name}/{i}")
            rows.append([name, i, *rgb])
    with (CACHE / "samples.csv").open("w", encoding="utf8", newline="") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(["material", "ray", "red", "green", "blue"])
        w.writerows(rows)
    print("Reference evaluations:", len(rows), "including", 24 * len(ITEMS), "overlap checks")


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--binary", type=Path, required=True)
    p.add_argument("--prior", type=Path, default=REFERENCE / "snapshot")
    args = p.parse_args()
    gather(args.binary, args.prior)
