"""Marker visibility against the game geometry decoded by framing.mjs."""

import json
import sys
from gzip import compress, decompress
from pathlib import Path

import numpy as np
from embreex.rtcore_scene import EmbreeScene
from embreex.mesh_construction import TriangleMesh

HERE = Path(__file__).resolve().parent
WORK = HERE.parents[1] / ".local/moon"
BOARD = json.loads((HERE.parents[1] / "web/moon/bench.json").read_bytes())
R = 3.8


def screens():
    walls = [list(q) for q in BOARD["covers"].values()]
    for e in BOARD["eyes"]:
        r = e["side"] / 2
        walls.append([e["x"] - r, e["z"] - r, e["x"] + r, e["z"] + r])
    x, z = np.meshgrid(np.arange(-44, 45), np.arange(-30, 31))
    x, z = x.ravel(), z.ravel()

    def fits(px, pz):
        clear = (np.abs(px) <= 48 - R + 1e-8) & (np.abs(pz) <= 34 - R + 1e-8)
        for l, t, r, b in walls:
            w = np.maximum(0, np.maximum(l - px, px - r))
            h = np.maximum(0, np.maximum(t - pz, pz - b))
            clear &= w * w + h * h >= R * R - 1e-8
        return clear

    ok = fits(x, z)
    x, z = x[ok], z[ok]
    allowed = np.zeros_like(x)
    for i in range(8):
        a = i * np.pi / 4
        u, v = -np.sin(a), -np.cos(a)
        front = fits(x + u * 8.4, z + v * 8.4)
        # Both endpoints are outside each wall. Interior minima are
        # either a segment crossing, or a corner-to-segment distance.
        for l, t, r, b in walls:
            for dx, dz in [(l, t), (r, t), (r, b), (l, b)]:
                length = np.clip((dx - x) * u + (dz - z) * v, 0, 8.4)
                front &= (dx - x - length * u) ** 2 + (dz - z - length * v) ** 2 >= R * R - 1e-8
            if abs(u) < 1.0e-8:
                front &= ~(
                    (x >= l)
                    & (x <= r)
                    & (np.maximum(z, z + 8.4 * v) >= t)
                    & (np.minimum(z, z + 8.4 * v) <= b)
                )
            elif abs(v) < 1.0e-8:
                front &= ~(
                    (z >= t)
                    & (z <= b)
                    & (np.maximum(x, x + 8.4 * u) >= l)
                    & (np.minimum(x, x + 8.4 * u) <= r)
                )
            else:
                x0, x1 = (l - x) / u, (r - x) / u
                z0, z1 = (t - z) / v, (b - z) / v
                front &= np.maximum(0, np.maximum(np.minimum(x0, x1), np.minimum(z0, z1))) > np.minimum(
                    8.4, np.minimum(np.maximum(x0, x1), np.maximum(z0, z1))
                )
        allowed |= front.astype("i") << i
    return np.column_stack([x, z, allowed])


def read(parts):
    raw = (WORK / "camera.raw").read_bytes()
    p = 0
    for m in parts:
        xyz = np.frombuffer(raw, dtype="<f4", offset=p, count=3 * m["vertices"]).reshape(-1, 3)
        p += xyz.nbytes
        faces = np.frombuffer(raw, dtype="<u4", offset=p, count=m["indices"]).reshape(-1, 3)
        p += faces.nbytes
        assert faces.max() < len(xyz)
        yield m["key"], xyz, np.array(m["pivot"]), faces
    assert p == len(raw)


def trace(eye, parts, turn, bases):
    a = np.pi * 0.5 * turn
    c, s = np.cos(a), np.sin(a)
    m = np.array([[c, 0, -s], [0, 1, 0], [s, 0, c]])
    scene = EmbreeScene()
    stash = []
    for name, vertices, pivot, indices in parts:
        v = vertices @ m.T if name.startswith("Warden") else vertices
        p = np.ascontiguousarray(v + pivot, "f")
        ids = np.ascontiguousarray(indices, "i")
        shape = TriangleMesh(scene, p, ids)
        stash.append((shape, p, ids))
    head = np.ascontiguousarray(np.repeat(bases + np.asarray(eye)[None, :], 9, axis=0), "f")
    out = []
    for i in range(4):
        angle = i * np.pi * 0.25
        c, s = np.cos(angle), np.sin(angle)
        dots = np.array(
            [(c * x + s * z, 1.5, c * z - s * x) for z in (-1.45, 0, 1.45) for x in (-1.08, 0, 1.08)]
        )
        end = (bases[:, None, :] + dots[None, :, :]).reshape(-1, 3)
        rays = end - head
        distance = np.linalg.norm(rays, axis=1)
        hits = scene.run(head, np.ascontiguousarray(rays / distance[:, None], "f"), query="DISTANCE")
        blocked = (hits < distance - 1.0e-5).reshape(-1, 9)
        out.append((blocked @ (1 << np.arange(9))).tolist())
    return out


def record():
    data = json.loads((WORK / "camera.json").read_bytes())
    parts = list(read(data.pop("meshes")))
    states = screens()
    data["positions"] = states.tolist()
    eyes = []
    for pose in data["poses"]:
        if pose["eye"] not in eyes:
            eyes.append(pose["eye"])
    assert len(eyes) == 4
    base = np.zeros((len(states), 3))
    base[:, [0, 2]] = states[:, :2]
    data["tests"] = [
        dict(eye=eye, masks=[trace(eye, parts, i, base) for i in range(4)]) for eye in eyes
    ]
    return json.dumps(data, separators=(",", ":")).encode()


if __name__ == "__main__":
    raw = record()
    path = HERE / "framing-runs.json.gz"
    if "--write" in sys.argv:
        path.write_bytes(compress(raw, compresslevel=9, mtime=0))
    assert raw == decompress(path.read_bytes())
    print(len(raw), "bytes before compression")
