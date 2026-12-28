"""Score the runtime mip filters against continuous reflected frequencies."""

from itertools import product
from math import ceil
from pathlib import Path
from gzip import decompress
from collections import defaultdict
import json
import sys

HERE = Path(__file__).resolve().parent
METHODS = ["sharp", "fixed", "height", "line"]


def score(blob):
    periods = blob["periods"]
    assert periods == [8, 16, 32, 64, 128] and blob["samples"] == 131072
    items = product([18, 40, 70], [0.012, 0.035], [0.15, 1.5, 6, 18])
    errors = defaultdict(lambda: {k: [] for k in METHODS})
    cases = []
    missed = outside = 0
    for (a, s, h), row in zip(items, blob["rows"], strict=True):
        assert (row["angle"], row["slope"], row["h"]) == (a, s, h)
        missed += row["missing"]
        outside += row["outside"]
        for p, targets, gpu in zip(periods, row["target"], row["rendered"], strict=True):
            trials = {m: [] for m in METHODS}
            for j, goal, values in zip(range(16), targets, gpu, strict=True):
                for k, triple in zip(METHODS, values, strict=True):
                    for axis, x, n in zip(["across", "along", "diagonal"], goal, triple, strict=True):
                        assert 0 <= n <= 255 and isinstance(n, int) and 0 <= x <= 1
                        error = abs(x - n / 255.0)
                        trials[k].append(error)
                        for label in (
                            "all",
                            "angle" + str(a),
                            "slope" + str(s),
                            "height" + str(h),
                            "period" + str(p),
                            axis,
                        ):
                            errors[label][k].append(error)

            if sum(trials["line"]) > sum(trials["fixed"]):
                cases.append(
                    dict(
                        degrees=a,
                        sigma=s,
                        height=h,
                        period=p,
                        excess=round((sum(trials["line"]) - sum(trials["fixed"])) / 48.0, 8),
                    )
                )

    def group(rows):
        return dict(
            n=len(rows),
            mae=round(sum(rows) / len(rows), 8),
            p95=round(sorted(rows)[ceil(0.95 * len(rows)) - 1], 8),
            maximum=round(max(rows), 8),
        )

    result = {k: {name: group(rows) for name, rows in values.items()} for k, values in errors.items()}
    best = min(METHODS, key=lambda k: result["all"][k]["mae"])
    if any(
        result[label][best]["mae"] >= result[label]["fixed"]["mae"]
        for label in ("height0.15", "height18")
    ):
        best = None
    return dict(
        engine=blob["engine"],
        version=blob["version"],
        gpu=blob["gpu"],
        rays=24 * blob["samples"],
        missed=missed,
        beyond=outside,
        preferred=best,
        worseThanFixed=cases,
        groups=result,
    )


def load(suffix):
    path = HERE / ("polish" + suffix + "-runs.json.gz")
    return json.loads(decompress(path.read_bytes()))


if __name__ == "__main__":
    captures = [load(k) for k in ("", "-chromium", "-firefox", "-webkit")]
    for run in captures[1:]:
        for x, y in zip(captures[0]["rows"], run["rows"], strict=True):
            assert x["target"] == y["target"]
    result = [score(blob) for blob in captures]
    path = HERE / "polish.json"
    raw = (json.dumps(result, indent=2) + "\n").encode()
    if "--write" in sys.argv:
        path.write_bytes(raw)
    assert raw == path.read_bytes()
    for data in result:
        print(
            data["engine"],
            data["gpu"],
            data["preferred"],
            [s["mae"] for s in data["groups"]["all"].values()],
        )
