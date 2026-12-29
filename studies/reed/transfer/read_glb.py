"""A reader for the subset this study writes. No exporter imports.

Decode XYZ and unit normals after additive morphs, local TRS, optional
inverse binds and linear skinning. Geometry returned in world millimeters.
"""

import json
import numpy as np
from scipy.spatial.transform import Rotation


def normalize(x):
    return x / np.maximum(np.linalg.norm(x, axis=-1, keepdims=True), 1e-12)


def sample(t, x, times, kind, *, match_ahead=0.0):
    if len(t) == 1:
        return np.repeat(x, len(times), axis=0)
    clock = np.clip(times, t[0], t[-1])
    i = np.clip(t.searchsorted(clock, "right") - 1, 0, len(t) - 2)
    if match_ahead:
        # Diagnostic in playback.py only. Mimic an early match to the next
        # key but keep the query time for interpolation, even on a turn.
        early = (t[i + 1] - clock) < np.maximum(1.0, abs(clock)) * match_ahead
        if kind == "STEP":
            return x[i + early.astype(int)]
        i = np.where(early & (i < len(t) - 2), i + 1, i)
    a, b = x[i], x[i + 1]
    u = ((clock - t[i]) / (t[i + 1] - t[i]))[:, None]
    if kind == "STEP":
        return np.where(u < 1, a, b)
    if kind == "rotation":
        dot = (a * b).sum(axis=1, keepdims=True)
        b = np.where(dot < 0, -b, b)
        angle = np.arccos(np.clip(abs(dot), 0, 1))

        def blend(k):
            return k * np.sinc(angle * k / np.pi)

        return normalize(a * blend(1 - u) + b * blend(u))
    return a + (b - a) * u


def matrix(p, q, s=None):
    m = np.repeat(np.eye(4)[None], len(q), axis=0)
    m[:, :3, :3] = Rotation.from_quat(q).as_matrix()
    m[:, :3, 3] = p
    if s is not None:
        m[:, :3, :3] *= s[:, None, :]
    return m


def apply(m, p, n=None):
    R = m[..., :3, :3]
    a = np.einsum("tij,tvj->tvi", R, p) + m[:, None, :3, 3]
    if n is None:
        return a
    return a, normalize(np.einsum("tij,tvj->tvi", R, n))


def skin(m, bones, weights, p, n):
    pos = np.zeros_like(p, dtype=float)
    normal = np.zeros_like(p, dtype=float)
    for j in range(weights.shape[1]):
        v = weights[:, j] > 0
        if not v.any():
            continue
        mat = m[:, bones[v, j]]
        gain = weights[v, j, None]
        pos[:, v] += gain * (
            np.einsum("tvij,tvj->tvi", mat[:, :, :3, :3], p[:, v]) + mat[:, :, :3, 3]
        )
        normal[:, v] += gain * np.einsum("tvij,tvj->tvi", mat[:, :, :3, :3], n[:, v])
    return pos, normalize(normal)


class GLB:
    def __init__(self, path):
        raw = path.read_bytes()
        assert raw[:4] == b"glTF" and raw[16:20] == b"JSON"
        end = 20 + int.from_bytes(raw[12:16], "little")
        self.g = json.loads(raw[20:end])
        self.stream = memoryview(raw)[end + 8 :]
        self.nodes = self.g["nodes"]
        self.byname = {o["name"]: i for i, o in enumerate(self.nodes)}
        self.parent = {
            ch: i for i, o in enumerate(self.nodes) for ch in o.get("children", [])
        }
        self.meshes = {}
        self.tracks = {}
        clip = self.g["animations"][0]
        for ch in clip["channels"]:
            a = ch["target"]
            k = a["node"]
            path = a["path"]
            sampler = clip["samplers"][ch["sampler"]]
            time = self.read(sampler["input"]).ravel()
            data = self.read(sampler["output"]).reshape(len(time), -1)
            kind = "STEP" if sampler["interpolation"] == "STEP" else path
            self.tracks[k, path] = (time, data, kind)

    def read(self, idx):
        a = self.g["accessors"][idx]
        v = self.g["bufferViews"][a["bufferView"]]
        assert "byteStride" not in v
        start = v.get("byteOffset", 0) + a.get("byteOffset", 0)
        dtype = np.dtype(
            {5121: "u1", 5123: "<u2", 5125: "<u4", 5126: "<f4"}[a["componentType"]]
        )
        count = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4, "MAT4": 16}[a["type"]]
        x = np.frombuffer(self.stream, dtype, a["count"] * count, offset=start).reshape(
            -1, count
        )
        if a.get("normalized", False):
            return x / np.iinfo(dtype).max
        return x.astype(float if dtype.kind == "f" else int)

    def geometry(self, key):
        if key in self.meshes:
            return self.meshes[key]
        node = self.nodes[self.byname[key]]
        mesh = self.g["meshes"][node["mesh"]]
        assert len(mesh["primitives"]) == 1
        prim = mesh["primitives"][0]
        v = prim["attributes"]
        out = {k: self.read(a) for k, a in v.items()}
        out["tri"] = self.read(prim["indices"]).reshape(-1, 3)
        for label in ("POSITION", "NORMAL"):
            out["d" + label] = np.array(
                [
                    self.read(a[label]) if label in a else np.zeros_like(out[label])
                    for a in prim["targets"]
                ]
            )
        self.meshes[key] = out
        return out

    def pose(self, times, rate=None, defaults=False, *, match_ahead=0.0):
        self.world = {}
        self.weights = {}
        t = np.asarray(times)

        def channel(i, path, initial):
            if defaults or (i, path) not in self.tracks:
                return np.repeat(np.array(initial)[None], len(t), axis=0)
            tick, x, kind = self.tracks[i, path]
            if rate and kind != "STEP":
                keys = np.arange(round(rate * 11.2) + 1) / rate
                x = sample(tick, x, keys, kind)
                tick = keys
            return sample(tick, x, t, kind, match_ahead=match_ahead)

        for i, node in enumerate(self.nodes):
            p = channel(i, "translation", node.get("translation", [0, 0, 0]))
            q = channel(i, "rotation", node.get("rotation", [0, 0, 0, 1]))
            s = channel(i, "scale", node.get("scale", [1, 1, 1]))
            local = matrix(p, q, s)
            if i in self.parent:
                local = self.world[self.nodes[self.parent[i]]["name"]] @ local
            self.world[node["name"]] = local
            if "mesh" in node:
                mesh = self.g["meshes"][node["mesh"]]
                if "weights" in mesh:
                    self.weights[node["name"]] = channel(
                        i, "weights", node.get("weights", mesh["weights"])
                    )
        return self

    def vertices(self, key, idx, zero=False):
        node = self.nodes[self.byname[key]]
        geo = self.geometry(key)
        w = self.weights[key][idx]
        if zero:
            w = np.zeros_like(w)

        def morph(label):
            return geo[label] + (w @ geo["d" + label].reshape(len(w[0]), -1)).reshape(
                len(w), -1, 3
            )

        x, n = morph("POSITION"), morph("NORMAL")
        if "skin" in node:
            spec = self.g["skins"][node["skin"]]
            inverse = (
                self.read(spec["inverseBindMatrices"])
                .reshape(-1, 4, 4)
                .transpose(0, 2, 1)
            )
            joints = np.stack(
                [self.world[self.nodes[j]["name"]][idx] for j in spec["joints"]], axis=1
            )
            p, n = skin(joints @ inverse, geo["JOINTS_0"], geo["WEIGHTS_0"], x, n)
        else:
            p, n = apply(self.world[key][idx], x, n)
        return p * 1000, n
