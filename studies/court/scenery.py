"""Paired scene-color and shadow ablations. Reuse the same rows as the blade test."""

import csv
import gzip
import io
import sys
from statistics import fmean
from edge_score import PATH, DATA, parse
from edges import FINISHES
from math import isclose

LAYERS = ("bare", "color", "shadow", "both")


def export():
    for layer in LAYERS:
        raw = (DATA / f"grove-{layer}.csv").read_bytes()
        (PATH / f"grove-{layer}.csv.gz").write_bytes(gzip.compress(raw, mtime=0))


def table(layer):
    raw = (
        (PATH / "stone.csv").read_bytes()
        if layer == "stone"
        else gzip.decompress((PATH / f"grove-{layer}.csv.gz").read_bytes())
    )
    rows = list(map(parse, csv.DictReader(io.StringIO(raw.decode("utf-8")))))
    assert len(rows) == 396
    return sorted(rows, key=lambda r: (r["w"], r["shoulder"], r["t"]))


def study():
    stone = table("stone")
    runs = [table(layer) for layer in LAYERS]
    for ref, *group in zip(stone, *runs, strict=True):
        for layer, row in enumerate(group):
            for k in ref:
                if k == "pixels":
                    assert isclose(ref[k], row[k], abs_tol=1e-8)
                elif layer == 0 or k in list(ref)[:15]:
                    assert ref[k] == row[k], (k, ref[k], row[k])
            assert row["outside"] == 0
    scores = {}
    for option in FINISHES:

        def score(run):
            return [r[option + "0.08"] for r in run]

        arrays = [score(run) for run in runs]
        base, color, shade, both = map(fmean, arrays)
        interaction = both - shade - color + base
        scores[option] = [base, color, shade, both, interaction]
        print(option, *(round(s * 100, 4) for s in scores[option]))
    v = [b["unchanged0.08"] - a["unchanged0.08"] for a, b in zip(runs[0], runs[3])]
    print(sum(x > 0 for x in v), "worse", sum(x < 0 for x in v), "better")
    for pick in (min, max):
        r = runs[3][v.index(pick(v))]
        print(round(pick(v), 5), r["w"], r["t"], r["shoulder"])
    assert round(scores["unchanged"][3], 5) == 0.31545
    assert sum(x > 0 for x in v) == 248 and sum(x < 0 for x in v) == 119


if __name__ == "__main__":
    if "--export" in sys.argv:
        export()
    study()
