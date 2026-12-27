"""Measure aligned, uncropped 1280-by-720 stills and replay the paired decisions."""

import argparse
import json
import math
from statistics import median

from angles import poses, OUT
from highlights import replay as winner
from registered import acquisition, check_meta, save, SNAPSHOT, reduction

TARGET = SNAPSHOT / "display.json"
REPORT = ("rgb", "tile", "edge", "x", "y")


def capture(folder=None, meta=None):
    from measure import load, error
    import numpy as np

    choice = winner()["selected"]
    a = acquisition("test", choice) if meta is None else meta
    d = OUT / "test" if folder is None else folder
    by_seed = {}
    rows = []
    for view in poses("test"):
        key = view["id"]
        label = key + "-113.png"
        first = load(d / "cycles" / label)
        references = {113: first}
        if key.endswith("-a"):
            second = load(d / "cycles" / (key + "-239.png"))
            references[239] = second
            by_seed[key] = error(first, second)
        for n in a["samples"]:
            for method in a["methods"]:
                file = d / "webgl" / f"{method}-{n}" / (key + ".png")
                test = load(file)
                for seed, ref in references.items():
                    score = error(ref, test)
                    # Cross-check the primary metric against an integer path.
                    diff = test.astype(np.int16) - ref.astype(np.int16)
                    steps = int(abs(diff).sum(dtype=np.int64))
                    assert score["rgb"] == steps / diff.size
                    rows.append(
                        dict(
                            view=key,
                            seed=seed,
                            method=method,
                            n=n,
                            absolute=steps,
                            **score,
                        )
                    )
    return dict(acquisition=a, choice=choice, reference=by_seed, rows=rows)


def validate(row):
    for name in REPORT:
        value = row[name]
        assert type(value) is float and math.isfinite(value) and 0 <= value <= 510
    assert row["tile"] <= row["rgb"] + 1e-12 and row["rgb"] <= 255
    assert len(row["signed"]) == 3 and all(abs(x) <= 255 for x in row["signed"])
    assert sum(abs(x) for x in row["signed"]) / 3 <= row["tile"] + 1e-10
    w, h = 1280, 720
    nx = (w - 1) * h
    ny = w * (h - 1)
    assert abs(row["edge"] - (row["x"] * nx + row["y"] * ny) / (nx + ny)) < 1e-10


def summarize(document):
    data = document["acquisition"]
    choice = winner()["selected"]
    assert document["choice"] == choice
    check_meta(data, "test", choice)
    labels = [r["id"] for r in poses("test")]
    short = [k for k in labels if k.endswith("-a")]
    assert set(document["reference"]) == set(short)
    for record in document["reference"].values():
        validate(record)
    expected = {
        (k, seed, n, m)
        for seed, views in [(113, labels), (239, short)]
        for k in views
        for n in data["samples"]
        for m in data["methods"]
    }
    values = {}
    for row in document["rows"]:
        key = tuple(row[k] for k in ("view", "seed", "n", "method"))
        if key not in expected or key in values:
            raise ValueError(key)
        validate(row)
        assert type(row["absolute"]) is int and row["rgb"] == row["absolute"] / (
            1280 * 720 * 3
        )
        values[key] = row
    assert set(values) == expected and len(values) == 300

    def contrast(keys, n, seed, method):
        def get(k, m, metric):
            return values[(k, seed, n, m)][metric]

        results = {}
        for metric in REPORT[:3]:
            full = [get(k, "full", metric) for k in keys]
            ablated = [get(k, method, metric) for k in keys]
            gain = [reduction(x, y) for x, y in zip(ablated, full)]
            results[metric] = dict(
                full=median(full),
                control=median(ablated),
                wins=sum(x > 0 for x in gain),
                losses=sum(x < 0 for x in gain),
                reduction=median(gain),
                best=max(gain),
                worst=min(gain),
                bestView=keys[gain.index(max(gain))],
                worstView=keys[gain.index(min(gain))],
                opposed=[k for k, g in zip(keys, gain) if g < 0],
            )
        return results

    panels = {}
    for title, keys, seed in (
        ("all", labels, 113),
        ("repeat", short, 239),
        ("first", short, 113),
    ):
        for n in data["samples"]:
            panels[title + str(n)] = {
                method: contrast(keys, n, seed, method)
                for method in data["methods"]
                if method != "full"
            }
    primary = panels["all16"]["room"]
    rgb, tiles = primary["rgb"], primary["tile"]
    passed = (
        rgb["wins"] >= 8
        and rgb["reduction"] >= 15
        and tiles["full"] <= tiles["control"]
    )
    noise = median(v["rgb"] for v in document["reference"].values())
    return dict(passed=passed, medianReference=noise, comparisons=panels)


def replay(path=TARGET):
    document = json.loads(path.read_bytes())
    result = summarize(document)
    if result != document["result"]:
        raise ValueError("Mismatched summary")
    return result


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--capture", action="store_true")
    opts = parser.parse_args()
    path = TARGET
    if opts.capture:
        document = capture()
        document["result"] = summarize(document)
        path = OUT / "display.json.measurements"
        save(path, document)
    result = replay(path)
    print(
        "Primary", result["passed"], "Second seed", round(result["medianReference"], 6)
    )
    for panel in ("all16", "all0", "first16", "repeat16"):
        for key, row in result["comparisons"][panel].items():
            if panel.startswith("all") or key == "room":
                print(
                    panel,
                    key,
                    row["rgb"]["wins"],
                    row["rgb"]["losses"],
                    [round(r["reduction"], 3) for r in row.values()],
                    row["rgb"]["worstView"],
                    round(row["rgb"]["worst"], 3),
                )
