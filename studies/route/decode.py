"""Verify paired eye and near-grid rays against the game decoder's actual XYZ arrays."""

import argparse
import json
import numpy as np
from sight import tree, WORK


def build(name):
    xyz = np.fromfile(WORK / (name + ".f32"), "<f4").reshape(-1, 3)
    return tree(xyz, np.arange(len(xyz), dtype="i").reshape(-1, 3))


def check(name):
    room, door = build("static"), build("door")
    data = json.loads((WORK / (name + ".json")).read_bytes())
    rows = np.fromfile(WORK / (name + ".f32"), "<f4").reshape(-1, 17)
    assert np.isfinite(rows).all()

    def distance(eye, slope, offset):
        s = np.ascontiguousarray(slope)
        a = room[0].run(np.ascontiguousarray(eye), s, query="DISTANCE")
        b = door[0].run(np.ascontiguousarray(eye - offset), s, query="DISTANCE")
        return np.minimum(a, b)

    x, y = np.meshgrid(
        np.linspace(-1, 1, 7, dtype="f"), np.linspace(-1, 1, 5, dtype="f")
    )
    x = x.reshape(1, -1, 1)
    y = y.reshape(1, -1, 1)
    hidden = np.empty(len(rows), bool)
    near = np.empty((len(rows), 35), bool)
    for start in range(0, len(rows), 12000):
        sl = slice(start, start + 12000)
        frame = rows[sl]
        eye, back, up, right = (frame[:, i : i + 3] for i in [0, 3, 6, 9])
        w, h, n, length, travel = frame[:, 12:].T
        offset = np.zeros_like(eye)
        offset[:, 0] = 0.15
        offset[:, 2] = 3.55
        offset[:, 1] = travel
        hidden[sl] = distance(eye, -back, offset) < length - 0.0001
        directions = (
            (right * w[:, None])[:, None] * x
            + (up * h[:, None])[:, None] * y
            - (back * n[:, None])[:, None]
        )
        delta = directions.reshape(-1, 3)
        norm = np.linalg.norm(delta, axis=1)
        hit = distance(
            np.repeat(eye, 35, axis=0),
            delta / norm[:, None],
            np.repeat(offset, 35, axis=0),
        )
        near[sl] = (hit < norm - 0.0001).reshape(-1, 35)
    index = 0
    for shot in data["shots"]:
        assert index == shot["first"]
        prev = index
        index += shot["count"]
        shot.update(
            line=int(hidden[prev:index].sum()),
            near=int(near[prev:index].any(1).sum()),
            samples=int(near[prev:index].sum()),
        )
    assert index == len(rows)
    for group in data["stats"]:
        picked = [
            r
            for r in data["shots"]
            if r["mode"] == group["mode"] and r["method"] == group["method"]
        ]
        for k in ["line", "near", "samples"]:
            group[k] = sum(r[k] for r in picked)
        print(*(group[k] for k in ["mode", "method", "n", "near", "line", "samples"]))
    (WORK / (name + "-checked.json")).write_bytes(
        (json.dumps(data, indent=1) + "\n").encode()
    )


if __name__ == "__main__":
    opts = argparse.ArgumentParser()
    opts.add_argument("--challenge", action="store_true")
    check("challenge" if opts.parse_args().challenge else "repeat")
