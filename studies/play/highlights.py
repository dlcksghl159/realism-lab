"""Score signed residual changes for four frozen browser filters. Python 3.10+.
Without arguments replay all decisions from the printed integer sums.
"""

import argparse
import json
from statistics import median
from angles import OUT, TRACKS, poses
from freeze import NAMES
from registered import acquisition, check_meta, save, SNAPSHOT, reduction

TARGET = SNAPSHOT / "glint.json"
KEYS = ("rgb", "change")


def regions(view):
    x, y, w, h = view["region"]
    l, t, r, b = view["crop"]
    assert l <= x < x + w <= r and t <= y < y + h <= b
    return (r - l, b - t), (w, h), (slice(y - t, y - t + h), slice(x - l, x - l + w))


def load(file, size):
    from PIL import Image
    import numpy as np

    with file.open("rb") as stream:
        header = stream.read(26)
        assert header[:8] == b"\x89PNG\r\n\x1a\n" and header[24] == 8
        stream.seek(0)
        with Image.open(stream) as source:
            assert source.size == size and source.mode in ("RGB", "RGBA")
            if source.mode == "RGBA":
                assert source.getchannel("A").getextrema() == (255, 255)
            return np.asarray(source.convert("RGB"))


def capture(folder=None, meta=None):
    import temporal

    if meta is None:
        meta = acquisition("glint")
    if folder is None:
        folder = OUT / "glint"
    records = {}
    for track in TRACKS:
        frames = [v for v in poses("glint") if v["id"].startswith(track + "-")]
        assert len(frames) == 21
        for method in [*NAMES, *(["seed239"] if track == "grate" else [])]:
            previous = None
            rows = []
            for frame, v in enumerate(frames):
                source_size, region, crop = regions(v)
                label = v["id"]
                true = load(folder / "cycles" / (label + "-113.png"), source_size)[crop]
                if method == "seed239":
                    candidate = load(
                        folder / "cycles" / (label + "-239.png"), source_size
                    )[crop]
                else:
                    candidate = load(
                        folder / "webgl" / (method + "-0") / (label + ".png"), region
                    )
                previous, spatial, change = temporal.fields(true, candidate, previous)
                if frame:
                    count, x, y = temporal.sums(spatial, change)
                    assert x == int(x) and y == int(y)
                    rows.append([frame, count, int(x), int(y)])
            records[track + "/" + method] = rows
    return dict(
        acquisition=meta,
        columns=["i", "pixels", "sum_abs_residual", "sum_abs_signed_change"],
        rows=records,
    )


def summarize(document):
    import temporal

    check_meta(document["acquisition"], "glint")
    rows = document["rows"]
    assert document["columns"] == [
        "i",
        "pixels",
        "sum_abs_residual",
        "sum_abs_signed_change",
    ]
    assert set(rows) == {a + "/" + b for a in TRACKS for b in NAMES} | {"grate/seed239"}
    scores = {}
    for key, data in rows.items():
        track = key.split("/")[0]
        w, h = TRACKS[track][-2:]
        assert [r[0] for r in data] == list(range(1, 21))
        for frame, n, x, y in data:
            assert n == w * h and all(type(v) is int for v in (frame, n, x, y))
            assert 0 <= x <= 3 * 255 * n and 0 <= y <= 6 * 255 * n
        pooled = temporal.report(data)
        assert pooled["pixels"] == 20 * w * h
        scores[key] = dict(rgb=pooled["mae"], change=pooled["change_mae"])
    decisions = {}
    passing = []
    for method in NAMES[1:]:
        gain = {}
        for track in TRACKS:
            ref = scores[track + "/engine"]
            test = scores[track + "/" + method]
            gain[track] = {k: reduction(ref[k], test[k]) for k in KEYS}
        center = {k: median(row[k] for row in gain.values()) for k in KEYS}
        minimum = min(row["change"] for row in gain.values())
        passed = center["rgb"] > 0 and center["change"] > 0 and minimum >= -10
        decisions[method] = dict(
            reductions=gain, median=center, worstChange=minimum, passed=passed
        )
        if passed:
            passing.append(method)
    winner = max(
        passing, key=lambda k: decisions[k]["median"]["change"], default="engine"
    )

    def peak(method, offset):
        samples = []
        for t in TRACKS:
            for frame, n, x, y in rows[t + "/" + method]:
                samples.append(((x, y)[offset] / (3 * n), t, frame))
        value, name, frame = max(samples)
        return dict(track=name, frame=frame, error=value)

    extreme = {m: {key: peak(m, k) for k, key in enumerate(KEYS)} for m in NAMES}
    return dict(scores=scores, comparisons=decisions, worst=extreme, selected=winner)


def replay(path=TARGET):
    document = json.loads(path.read_bytes())
    result = summarize(document)
    if result != document["result"]:
        raise ValueError("Decision changed")
    return result


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--capture",
        action="store_true",
        help="Read newly acquired frames into the private study directory",
    )
    opts = parser.parse_args()
    path = TARGET
    if opts.capture:
        document = capture()
        document["result"] = summarize(document)
        path = OUT / "glint.json.measurements"
        save(path, document)
    result = replay(path)
    for name, row in result["scores"].items():
        print(name, round(row["rgb"], 5), round(row["change"], 5))
    for name, comparison in result["comparisons"].items():
        print(
            name, comparison["median"], comparison["worstChange"], comparison["passed"]
        )
    print("Selected", result["selected"], result["worst"][result["selected"]])
