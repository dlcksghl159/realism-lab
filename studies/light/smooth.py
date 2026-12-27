"""Replay the smooth cap intervention and isolate the solver response."""

import argparse
import json
from statistics import fmean, median

from data import CACHE, SNAPSHOT
from gauge import save_strip, unpack
from sun import FRAMES, SEEDS, JOBS, DIR, W, H, images, cells, verify, fixed

MODES = ("thin", "path", "mnee")
SOURCE = tuple((m, s) for s in SEEDS for m in MODES)


def build(frame):
    import numpy as np
    from PIL import Image

    records = []
    plates = []
    for m, s in SOURCE:
        path = CACHE / "split" / str(frame) / f"{m}-{s}.png"
        records.append(json.loads(path.with_suffix(".json").read_bytes()))
        with Image.open(path) as im:
            assert im.mode == "RGB" and im.size == (W, H)
            plates.append(np.asarray(im))
    rgb = np.array(plates).reshape(3, 3, H, W, 3).transpose(0, 2, 1, 3, 4).reshape(H * 3, W * 3, 3)
    save_strip(rgb, DIR / f"{frame}-split.png")
    return records


def frames(frame):
    rgb = unpack(DIR / f"{frame}-split.png", W * 3, H * 3)
    for i in range(9):
        row, col = divmod(i, 3)
        start = (row * H * 3 + col) * W * 3
        yield b"".join(rgb[k : k + W * 3] for k in range(start, start + H * 9 * W, 9 * W))


def individual(frame, parent, split):
    x = cells(verify(parent, frame))
    source = list(images(frame))
    geometry = split[0]["geometry"]
    assert (
        geometry["max_delta"] <= 0.0002 and geometry["corners"] == 2496 and geometry["rim"] == 192
    )
    for key, obj in zip(SOURCE, split):
        assert obj == dict(parent[JOBS.index(key)], geometry=geometry)
    a, b = source[-2:]
    from sun import score

    trials = {str(k): {} for k in SEEDS}
    for (mode, s), rgb in zip(SOURCE, frames(frame)):
        original = source[JOBS.index((mode, s))]
        delta = fmean(abs(rgb[k] - original[k]) for k in x[0])
        result = score(rgb, a, b, *x)
        before = score(original, a, b, *x)
        trials[str(s)][mode] = dict(
            delta=delta, errors=result, gains={k: before[k] - v for k, v in result.items()}
        )
    means = {
        m: dict(
            delta=fmean(o[m]["delta"] for o in trials.values()),
            errors={k: fmean(o[m]["errors"][k] for o in trials.values()) for k in result},
            gains={k: fmean(o[m]["gains"][k] for o in trials.values()) for k in result},
        )
        for m in MODES
    }
    return dict(trials=trials, means=means)


def summarize(frames, sun):
    changes = {m: median(row["means"][m]["delta"] for row in frames.values()) for m in MODES}
    reacts = changes["mnee"] > 5 and max(changes["thin"], changes["path"]) < 1
    pairs = {}
    for m in MODES:

        def diffs(k):
            return [
                sun["frames"][f]["means"][m][k] - r["means"]["mnee"]["errors"][k]
                for f, r in frames.items()
            ]

        sign = {k: median(diffs(k)) for k in ("face", "a", "b", "block", "rim")}
        robust = (
            sign["face"] >= 1
            and min(diffs("face")) > 0
            and min(sign[x] for x in ("block", "a", "b")) > 0
        )
        pairs[m] = dict(robust=robust, median=sign, gains=diffs("face"))
    return dict(
        changes=changes,
        specific=reacts,
        pairs=pairs,
        eligible=reacts and all(v["robust"] for v in pairs.values()),
    )


def run(pack=False):
    metadata = SNAPSHOT / "smooth-inputs.json"
    if pack:
        records = {str(i): build(i) for i in FRAMES}
        metadata.write_bytes((json.dumps(records, indent=2, allow_nan=False) + "\n").encode())
    records = json.loads(metadata.read_bytes())
    parent = json.loads((SNAPSHOT / "sun-inputs.json").read_bytes())
    sun = json.loads((SNAPSHOT / "sun.json").read_bytes())
    checks = {k: individual(int(k), parent[k], rows) for k, rows in records.items()}
    return fixed(dict(summary=summarize(checks, sun), frames=checks))


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--pack", action="store_true")
    a = p.parse_args()
    result = run(a.pack)
    dest = SNAPSHOT / "smooth.json"
    if a.pack:
        dest.write_bytes((json.dumps(result, indent=2, allow_nan=False) + "\n").encode())
    assert result == json.loads(dest.read_bytes())
    print(result["summary"])
