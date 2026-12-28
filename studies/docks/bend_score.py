"""Replay the holdout tree choice with the standard library."""

from argparse import ArgumentParser
import csv
from pathlib import Path
from canopy_score import report

HERE = Path(__file__).resolve().parent
PAIRS = [("flat", "layers"), ("flat", "bend"), ("atlas", "warp"), ("cut", "warpcut")]


def read(folder=HERE):
    with (folder / "bend.csv").open(encoding="utf8", newline="") as source:
        data = {}
        for r in csv.DictReader(source):
            row = {k: int(v) for k, v in r.items() if k != "method"}
            data[row["tree"], row["angle"], row["size"], r["method"]] = row
        assert len(data) == 12 * 11 * 2 * 7
    return data


def result(data, size, baseline, trial):
    shape = []
    changes = []
    area = []
    reverse = 0
    for key, r in data.items():
        if key[2:] != (size, trial) or key[1] == 0:
            continue
        a = data[key[:3] + (baseline,)]
        assert a["reference"] == r["reference"] and a["previous"] == r["previous"]
        assert (r["previous_angle"] == 0) == (abs(key[1]) == 7)
        shape.append(tuple(row["loss"] / r["reference"] for row in (a, r)))
        area.append(tuple(row["ink"] / r["reference"] - 1 for row in (a, r)))
        if r["previous"]:
            changes.append(
                tuple(
                    2 * row["change"] / (r["reference"] + r["previous"])
                    for row in (a, r)
                )
            )
            reverse += int((a["loss"] - r["loss"]) * (a["change"] - r["change"]) < 0)
    assert (len(shape), len(changes)) == (120, 96)
    return dict(
        shape=report(shape),
        motion=report(changes),
        bias=[max(a, key=abs) for a in zip(*area, strict=True)],
        reversals=reverse,
    )


def selected(rows):
    for size in (88, 176):
        for base, trial in PAIRS[1:]:
            s = result(rows, size, base, trial)
            if (
                s["shape"]["gain"] < (0.15 if base == "flat" else 0.0)
                or s["motion"]["gain"] < 0
            ):
                return False
            if base != "flat" and s["shape"]["gain"] == 0:
                return False
    return True


if __name__ == "__main__":
    p = ArgumentParser(description=__doc__)
    p.add_argument("--base", type=Path, default=HERE)
    data = read(p.parse_args().base)
    print("Use depth", selected(data))
    for size in (88, 176):
        for pair in PAIRS:
            s = result(data, size, *pair)
            print(
                size,
                *pair,
                *(
                    f"{r['flat']:.5f} {r['layers']:.5f} ({r['gain']:.2%}) {r['wins']}v{r['losses']}"
                    for r in (s["shape"], s["motion"])
                ),
                s["reversals"],
                [round(a, 5) for a in s["bias"]],
            )
