"""Compare the return lookup on three matched trajectories. Standard-library replay."""

import argparse
import hashlib
import json
import math
from statistics import fmean, median
import struct
import zipfile

from crema import positions, compare, TIMES
from data import SNAPSHOT

LABELS = ("movie", "reverse", "strong")
METHODS = ("bilinear", "bfecc", "inverse")


def read(buf, previous=None):
    assert len(buf) == 11616 * 48
    rows = list(struct.iter_unpack("<dddddd", buf))
    if previous is not None:
        matched = list(struct.iter_unpack("<dddd", previous))
        assert len(matched) == len(rows)
        assert all((a[0], a[1], a[3]) == b[:3] for a, b in zip(matched, rows))
    assert all(math.isfinite(v) for row in rows for v in row)
    assert all(row[4] >= 0 and row[5] >= 0 for row in rows)
    radii = [r for i, r in positions(512, False)]
    assert len(radii) == len(rows)
    interior = [i for i, r in enumerate(radii) if r <= 0.28**2]
    exterior = [i for i, r in enumerate(radii) if r > 0.28**2]

    def average(values):
        return dict(
            inner=fmean(values[i] for i in interior),
            outer=fmean(values[i] for i in exterior),
            mae=fmean(values),
            peak=max(values),
        )

    def score(j):
        difference = [r[j] - r[0] for r in rows]
        return dict(
            **average(list(map(abs, difference))),
            bias=fmean(difference),
            rms=math.sqrt(fmean(t * t for t in difference)),
        )

    return dict(
        scores={m: score(j + 1) for j, m in enumerate(METHODS)},
        defect={m: average([r[k] for r in rows]) for k, m in ((4, "bfecc"), (5, "inverse"))},
    )


def report(rows):
    paired = compare(rows, "inverse", "bfecc")
    del paired["meets"]
    gain = paired["gain"]
    inner = sum(
        r["scores"]["inverse"]["inner"] < r["scores"]["bfecc"]["inner"] for r in rows.values()
    )
    residual = {
        m: {k: median(r["defect"][m][k] for r in rows.values()) for k in ("inner", "outer", "mae")}
        for m in METHODS[1:]
    }
    worst = {m: max(r["defect"][m]["peak"] for r in rows.values()) for m in METHODS[1:]}
    improves = (
        gain["inner"] >= 0.15
        and inner >= 6
        and min(gain["mae"], gain["outer"]) >= -0.02
        and residual["inverse"]["inner"] < residual["bfecc"]["inner"]
    )
    baseline = {m: compare(rows, m, "bilinear") for m in METHODS[1:]}
    return dict(
        cases=rows,
        original_rule=baseline,
        paired=paired,
        inner_wins=inner,
        median_defect=residual,
        largest=worst,
        repairs=improves,
        passes=improves and baseline["inverse"]["meets"],
    )


def run():
    archive = SNAPSHOT / "inverse.zip"
    assert (
        hashlib.sha256(archive.read_bytes()).hexdigest()
        == json.loads((SNAPSHOT / "inverse-check.json").read_bytes())["sha256"]
    )
    output = {}
    with zipfile.ZipFile(archive) as z, zipfile.ZipFile(SNAPSHOT / "crema.zip") as old:
        assert len(z.namelist()) == 24 and all(obj.file_size == 11616 * 48 for obj in z.infolist())
        for label in LABELS:
            output[label] = report(
                {
                    str(i): read(
                        z.read(f"{label}/{i}.f64"),
                        old.read(f"512/{i}.f64") if label == "movie" else None,
                    )
                    for i in TIMES
                }
            )

    def tidy(x):
        if isinstance(x, dict):
            return {k: tidy(v) for k, v in x.items()}
        return round(x, 11) if type(x) == float else x

    return tidy(dict(conditions=output, passes=all(d["passes"] for d in output.values())))


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--write", action="store_true")
    a = p.parse_args()
    results = run()
    dest = SNAPSHOT / "inverse.json"
    if a.write:
        dest.write_bytes((json.dumps(results, indent=2) + "\n").encode())
    assert results == json.loads(dest.read_bytes())
    print("Meets both rules for every flow", results["passes"])
    for label, row in results["conditions"].items():
        print(label, row["inner_wins"], row["repairs"], row["passes"], row["paired"]["gain"])
        print("Against bilinear", row["original_rule"]["inverse"]["gain"])
        print("Defect medians", row["median_defect"])
