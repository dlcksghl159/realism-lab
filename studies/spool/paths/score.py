"""Recompute all trial-weighted rates locally from the two-dimensional histogram."""

import argparse
import csv
from fractions import Fraction
from itertools import product
from pathlib import Path

from collect import CUTS, LABELS

BASE = Path(__file__).resolve().parent
DEVICES = ("DESKTOP", "TOUCH")
SETS = ("all", "clean")
METRICS = ("peak", "end")
INDEX = {v: i for i, v in enumerate(LABELS)}
SHEET = [
    "device",
    "subset",
    "measure",
    "block",
    "limit",
    "misread_points",
    "points",
    "missed_drags",
    "drags",
    "balanced_error",
    "percent",
    "best_in_block",
    "chosen_on_0",
]


def rows(name, root=BASE):
    with (root / (name + ".tsv")).open(encoding="utf8", newline="") as src:
        return list(csv.DictReader(src, delimiter="\t"))


def fit(group, i, column):
    """Each stored radius is an upper edge. The game changes action only *above* the limit."""
    points = drags = fp = fn = 0
    for row in group:
        q = int(row["trials"])
        crossed = INDEX[row[column]] > i
        if row["task"] == "Pointing":
            points += q
            if crossed:
                fp += q
        else:
            drags += q
            if not crossed:
                fn += q
    loss = (Fraction(fp, points) + Fraction(fn, drags)) / 2
    return fp, points, fn, drags, loss


def evaluate(hist):
    for device, group, measure in product(DEVICES, SETS, METRICS):
        for block in (0, 1):
            sub = [
                r
                for r in hist
                if r["device"] == device
                and int(r["block"]) == block
                and (group == "all" or r["kind"] == "clean")
            ]
            data = [fit(sub, i, measure) for i in range(len(CUTS))]
            least = min(v[-1] for v in data)
            if block == 0:
                chosen = min(c for c, v in zip(CUTS, data, strict=True) if v[-1] == least)
            for c, (fp, n, fn, m, rate) in zip(CUTS, data, strict=True):
                yield (
                    device,
                    group,
                    measure,
                    block,
                    c,
                    fp,
                    n,
                    fn,
                    m,
                    rate,
                    f"{float(100 * rate):.6f}",
                    int(rate == least),
                    int(c == chosen),
                )


def table(hist):
    return (
        "\t".join(SHEET)
        + "\n"
        + "".join("\t".join(map(str, entry)) + "\n" for entry in evaluate(hist))
    )


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--tables", type=Path, default=BASE)
    parser.add_argument(
        "--write", action="store_true", help="Replace rates.tsv beside distances.tsv"
    )
    args = parser.parse_args()
    result = table(rows("distances", args.tables))
    if args.write:
        (args.tables / "rates.tsv").write_bytes(result.encode("utf8"))
    else:
        print(result, end="")
