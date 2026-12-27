"""Trace the actual depot triangles including the animated shutter, independently of proxy casts."""

import json
import numpy as np
from transit import geometry, WORK, EmbreeScene, TriangleMesh


def tree(v, t):
    scene = EmbreeScene()
    a = np.ascontiguousarray(v, "f")
    b = np.ascontiguousarray(t, "i")
    mesh = TriangleMesh(scene, a, b)
    return scene, a, b, mesh


def run():
    records, v, t = geometry()
    solid = np.zeros(len(t), bool)
    panel = np.zeros(len(t), bool)
    # Match coordinate quantisation in the browser packer. Decal planes have
    # alpha cutouts and are backed by the opaque surfaces included here.
    positions = v[:, :3].copy()
    for r in records["records"]:
        q = 8192 if r["mutable"] else 1600
        u = slice(r["offset"], r["offset"] + r["n"])
        positions[u] = np.floor(positions[u] * float(q) + 0.5) / float(q)
        if r["tex"] == "print":
            continue
        sl = slice(r["index"], r["index"] + r["m"])
        if not r["mutable"]:
            solid[sl] = True
        if r["part"] == "shutter":
            panel[sl] = True
    room = tree(positions, t[solid])
    door = tree(positions, t[panel])
    shots = json.loads((WORK / "marches.json").read_bytes())
    rows = np.fromfile(WORK / "marches.bin", "f").reshape(-1, 17)
    expected = sum(r["count"] for r in shots)
    assert len(rows) == expected

    def cast(eye, slope, offset):
        first = room[0].run(
            np.ascontiguousarray(eye), np.ascontiguousarray(slope), query="DISTANCE"
        )
        other = door[0].run(
            np.ascontiguousarray(eye - offset),
            np.ascontiguousarray(slope),
            query="DISTANCE",
        )
        return np.minimum(first, other)

    x, y = np.meshgrid(
        np.linspace(-1, 1, 7, dtype="f"), np.linspace(-1, 1, 5, dtype="f")
    )
    x = x.reshape(1, -1, 1)
    y = y.reshape(1, -1, 1)
    eye, back, up, right = (rows[:, i : i + 3].copy() for i in [0, 3, 6, 9])
    w, h, near, length, travel = rows[:, 12:].T
    shift = np.zeros_like(eye)
    shift[:, 0] = 0.15
    shift[:, 2] = 3.55
    shift[:, 1] = travel
    ray = cast(eye, -back, shift)
    hidden = ray < length - 0.0001
    origin = np.repeat(eye, 35, axis=0)
    a = right * w[:, None]
    b = up * h[:, None]
    d = (
        x * a[:, None, :] + y * b[:, None, :] - (back * near[:, None])[:, None, :]
    ).reshape(-1, 3)
    norm = np.linalg.norm(d, axis=1)
    hit = cast(origin, d / norm[:, None], np.repeat(shift, 35, axis=0))
    clipped = (hit < norm - 0.0001).reshape(-1, 35)
    for r in shots:
        idx = slice(r["first"], r["first"] + r["count"])
        r["line"] = int(hidden[idx].sum())
        r["near"] = int(clipped[idx].any(axis=1).sum())
        r["samples"] = int(clipped[idx].sum())
    for orbit in (False, True):
        here = [r for r in shots if r["orbit"] == orbit]
        print(
            "orbit" if orbit else "chase",
            {
                k: sum(r[k] for r in here)
                for k in (
                    "count",
                    "near",
                    "samples",
                    "line",
                    "held",
                    "hidden",
                    "retracted",
                )
            },
        )
    for i in np.flatnonzero(hidden | clipped.any(axis=1))[:6]:
        print(i, rows[i, :3], min(hit[i * 35 : i * 35 + 35]), ray[i], length[i])
    (WORK / "sight.json").write_text(
        json.dumps(shots, indent=1) + "\n", encoding="utf8"
    )
    np.savez(WORK / "sight.npz", center=ray, near=clipped)


if __name__ == "__main__":
    run()
