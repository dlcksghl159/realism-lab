"""Collect compact shot ledgers from the complete courier study runs. Requires NumPy."""

import gzip
import json
from pathlib import Path
import numpy as np

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
CACHE = ROOT / ".local" / "route"


def read(stem):
    return json.loads((CACHE / (stem + ".json")).read_bytes())


def rays(stem):
    trial = read("sight-" + stem)
    grid = np.load(CACHE / ("sight-" + stem + ".npz"))
    bars = np.fromfile(CACHE / ("marches-" + stem + ".bin"), "<f4").reshape(-1, 17)
    near = np.asarray(grid["near"])
    blocked = grid["center"] < bars[:, 15] - 0.0001
    assert len(bars) == sum(r["count"] for r in trial)
    assert near.shape == (len(bars), 35)
    lines = np.flatnonzero(blocked).tolist()
    assert len(lines) == sum(r["line"] for r in trial)
    px = np.flatnonzero(near).tolist()
    assert len(px) == sum(r["samples"] for r in trial)
    return dict(shots=trial, lines=lines, grid=px)


def additional(first, last):
    a, b = [
        np.fromfile(CACHE / ("marches-" + n + ".bin"), "<f4").reshape(-1, 17)
        for n in [first, last]
    ]
    assert len(a) == len(b)
    r = read("sight-" + first)
    z = read("sight-" + last)
    assert len(r) == len(z)
    losses = []
    for i, j in zip(r, z):
        for key in ["path", "rate", "aspect", "orbit", "count", "first"]:
            assert i[key] == j[key]
        start = i["first"]
        k = slice(start, start + i["count"])
        dif = np.maximum(0, a[k, 15].astype("d") - b[k, 15].astype("d"))
        losses.append(
            dict(total=float(dif.sum()), peak=float(dif.max()), frame=int(dif.argmax()))
        )
    return losses


def diagnostic():
    groups = read("repeat-checked")["shots"]
    frames = np.fromfile(CACHE / "repeat.f32", "<f4").reshape(-1, 17)
    result = []
    for i in range(0, len(groups), 3):
        _, a, b = groups[i : i + 3]
        assert a["method"] == "covered" and b["method"] == "instant"
        assert a["count"] == b["count"]

        def length(r):
            start = r["first"]
            return frames[start : start + r["count"], 15].astype("d")

        loss = np.maximum(0, length(b) - length(a))
        result.append(
            dict(
                total=float(loss.sum()),
                peak=float(loss.max()),
                frame=int(loss.argmax()),
            )
        )
    return result


def ledger():
    assert read("trial-control") == read("holdout")
    pilots = [read("development")] + [read("preview" + str(i)) for i in range(9)]
    pre = ["start", "detail", "final", "reverse", "reverse-final"]
    data = dict(
        proxies={k: read("sight-" + k) for k in pre},
        projection=additional("start", "final"),
        hangers=additional("reverse", "reverse-final"),
        tuning=[dict(config=d["config"], stats=d["stats"]) for d in pilots],
        development=read("frozen"),
        forecast=read("holdout"),
        control=rays("trial-control"),
        preview=rays("holdout"),
        cover_sizes=[
            {k: v for k, v in read("extra-" + str(mm)).items() if k != "coordinates"}
            for mm in [480, 320, 240, 200, 160, 120, 80]
        ],
        grid=read("sizes")["stats"],
        proof=read("proof"),
        repeat=read("repeat-checked"),
        repeat_loss=diagnostic(),
        challenge=read("challenge-checked"),
        tune=[read(k)["stats"] for k in ["extra", "extra2", "extra3"]],
        turns=read("reserve-checked"),
        decision=read("decision"),
    )
    return data


if __name__ == "__main__":
    data = ledger()
    path = HERE / "shots.json.gz"
    raw = json.dumps(data, allow_nan=False, separators=(",", ":")).encode()
    path.write_bytes(gzip.compress(raw, mtime=0))
    print(path.name, path.stat().st_size, "bytes")
