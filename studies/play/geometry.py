"""Load an evaluated copy of the bar and cast matched primary rays. Coordinates in metres."""

from dataclasses import dataclass
from pathlib import Path
from hashlib import sha256
import json
import numpy as np
from embreex.rtcore_scene import EmbreeScene
from embreex.mesh_construction import TriangleMesh

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
CACHE = ROOT / ".local" / "bar-play"
SHOTS = {
    "counter": ((-0.60, 0.54, 1.50), (-0.136, 0.166, 0.106), 48),
    "front": ((0, 0.33, 0.91), (0, 0.19, 0.047), 51),
    "left": ((-0.48, 0.36, 0.69), (-0.026, 0.208, 0.079), 54),
    "right": ((0.54, 0.407, 0.74), (0.018, 0.19, 0.071), 50),
    "pressure": ((-0.093, 0.343, 0.485), (0, 0.295, 0.149), 88),
    "cup": ((-0.13, 0.244, 0.42), (0, 0.102, 0.1), 73),
    "warmer": ((0.215, 0.769, 0.35), (0, 0.346, 0.002), 51),
    "breakfast": ((-0.526, 0.396, 0.76), (-0.305, 0.049, 0.273), 56),
}


def read(path):
    return json.loads((CACHE / path).read_bytes())


def unit(a):
    return a / np.maximum(np.linalg.norm(a, axis=-1, keepdims=True), 1.0e-20)


def camera(eye, aim, mm, width=768, height=432):
    eye, aim = np.array(eye), np.array(aim)
    forward = unit(aim - eye)
    right = unit(np.cross(forward, [0.0, 1.0, 0.0]))
    up = np.cross(right, forward)
    y, x = np.mgrid[:height, :width]
    sx = 36 / mm / width
    angles = forward + sx * (
        (x.ravel() + 0.5 - width / 2)[:, None] * right
        + (height / 2 - 0.5 - y.ravel())[:, None] * up
    )
    return np.full(angles.shape, eye, dtype="f"), unit(angles).astype("f")


def streams(policy="source"):
    src = (CACHE / "source.bin").read_bytes()
    meta = read("source.json")
    at = 0
    if policy != "source":
        data = (CACHE / (policy + ".bin")).read_bytes()
        budget = read("budgets.json")
        if policy.startswith("tier-"):
            budget.update(read("tiers.json"))
        if policy in ("count", "mixed"):
            budget.update(read("chosen.json"))
        if policy.startswith("exact-"):
            budget.update(read("exact-chosen.json"))
        assert sha256(src).hexdigest() == budget["source"]
        assert sha256(data).hexdigest() == budget[policy]["sha"]
    for g, r in enumerate(meta):
        n = r["vertices"]
        off = r["start"]
        v = np.frombuffer(src, "<f4", n * 8, off).reshape(-1, 8)
        if policy == "source":
            idx = np.frombuffer(src, "<u4", 3 * r["triangles"], off + n * 32)
        else:
            count = budget[policy]["counts"][g]
            idx = np.frombuffer(data, "<u4", 3 * count, at)
            at += idx.nbytes
        assert idx.max() < n and np.isfinite(v).all()
        yield r, v, idx.reshape(-1, 3)
    if policy != "source":
        assert at == len(data)


@dataclass
class Mesh:
    attrs: np.ndarray
    tri: np.ndarray
    group: np.ndarray
    info: list

    @classmethod
    def load(cls, policy="source", skip=("lens",)):
        arrays, triangles, groups, info = [], [], [], []
        offset = 0
        for i, (rec, v, t) in enumerate(streams(policy)):
            info.append(rec)
            if rec["part"] in skip:
                continue
            arrays.append(v)
            triangles.append(offset + t.astype("i"))
            groups.append(np.full(len(t), i, "i"))
            offset += len(v)
        return cls(
            np.vstack(arrays), np.vstack(triangles), np.concatenate(groups), info
        )

    def collider(self):
        return Collider(self)

    def attr(self, hit, slc=slice(0, 8)):
        valid = hit["primID"] >= 0
        idx = self.tri[hit["primID"][valid]]
        u, v = hit["u"][valid], hit["v"][valid]
        a, b, c = self.attrs[idx, slc].transpose(1, 0, 2)
        return a + u[:, None] * (b - a) + v[:, None] * (c - a)


class Collider:
    def __init__(self, mesh):
        self.mesh = mesh
        self.scene = EmbreeScene()
        self.pos = mesh.attrs[:, :3].copy()
        self.model = TriangleMesh(self.scene, self.pos, mesh.tri)

    def cast(self, origins, directions, kind="full"):
        a, b = np.ascontiguousarray(origins, "f"), np.ascontiguousarray(directions, "f")
        assert a.shape == b.shape and a.ndim == 2 and a.shape[1] == 3
        if kind == "full":
            return self.scene.run(a, b, output=1)
        if kind == "distance":
            return self.scene.run(a, b, query="DISTANCE")
        if kind == "index":
            return self.scene.run(a, b)
        raise ValueError(kind)

    def primary(self, *args, **kwargs):
        o, d = camera(*args, **kwargs)
        hit = self.cast(o, d)
        valid = hit["primID"] >= 0
        group = np.full(len(o), -1, "i")
        group[valid] = self.mesh.group[hit["primID"][valid]]
        normal = np.zeros_like(o)
        normal[valid] = unit(self.mesh.attr(hit, slice(3, 6)))
        return group, hit["tfar"], normal
