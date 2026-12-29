"""Small glTF 2.0 binary writer for this study. One buffer, no extensions."""

import json
import struct

import numpy as np

from plumes import atlas, beak, cornea


def pad(data, ch=b"\x00"):
    return data + ch * ((-len(data)) % 4)


def continuous(q):
    unit = q / np.linalg.norm(q, axis=-1, keepdims=True)
    cross = np.sum(unit[1:] * unit[:-1], axis=-1) < 0
    sign = np.cumprod(np.r_[1, np.where(cross, -1, 1)])
    return unit * sign[:, None]


class Document:
    def __init__(self):
        self.g = {
            "asset": {
                "version": "2.0",
                "generator": "Realism Lab / Reedlight",
                "copyright": "Reedlight character by Realism Lab. CC BY 4.0. https://github.com/dlcksghl159/realism-lab",
            },
            "scenes": [{"name": "Reedlight", "nodes": [0]}],
            "scene": 0,
            "nodes": [],
            "meshes": [],
            "materials": [],
            "textures": [],
            "images": [],
            "samplers": [
                {"magFilter": 9729, "minFilter": 9987, "wrapS": 33071, "wrapT": 33071}
            ],
            "bufferViews": [],
            "accessors": [],
            "animations": [{"name": "Return", "channels": [], "samplers": []}],
        }
        self.binary = bytearray()
        self.mats = {}
        self.clocks = {}

    def add(self, field, item):
        items = self.g.setdefault(field, [])
        items.append(item)
        return len(items) - 1

    def view(self, data, target=None):
        v = {"buffer": 0, "byteOffset": len(self.binary), "byteLength": len(data)}
        if target:
            v["target"] = target
        self.binary.extend(pad(data))
        return self.add("bufferViews", v)

    def accessor(
        self, rows, width=1, component=5126, target=None, bounds=False, normalized=False
    ):
        a = np.asarray(
            rows, dtype={5126: "<f", 5125: "<u4", 5123: "<u2", 5121: "u1"}[component]
        ).reshape(-1, width)
        assert len(a) and np.all(np.isfinite(a))
        item = {
            "bufferView": self.view(a.tobytes(), target),
            "componentType": component,
            "count": len(a),
            "type": {1: "SCALAR", 2: "VEC2", 3: "VEC3", 4: "VEC4", 16: "MAT4"}[width],
        }
        if bounds:
            item.update(min=a.min(0).tolist(), max=a.max(0).tolist())
        if normalized:
            item["normalized"] = True
        return self.add("accessors", item)

    def node(self, name, parent=None, **fields):
        idx = self.add("nodes", dict(name=name, **fields))
        if parent is not None:
            self.g["nodes"][parent].setdefault("children", []).append(idx)
        return idx

    def material(self, name):
        if name in self.mats:
            return self.mats[name]
        rough, tex = {
            "Plumage": (0.71, atlas),
            "Down": (0.87, None),
            "Bill": (0.35, beak),
            "Iris": (0.085, cornea),
            "Tarsi": (0.51, None),
            "Membrane": (0.31, None),
        }[name]
        pbr = {"roughnessFactor": rough, "metallicFactor": 0.0}
        if tex:
            image = self.add(
                "images",
                {"name": name, "mimeType": "image/png", "bufferView": self.view(tex())},
            )
            tid = self.add("textures", {"source": image, "sampler": 0, "name": name})
            pbr["baseColorTexture"] = {"index": tid}
        material = {"name": name, "doubleSided": True, "pbrMetallicRoughness": pbr}
        if name == "Plumage":
            material.update(alphaMode="MASK", alphaCutoff=0.47)
        self.mats[name] = self.add("materials", material)
        return self.mats[name]

    def track(self, node, path, time, values, step=False):
        assert len(time) == len(values) and np.all(np.diff(time) > 0)
        if path == "rotation":
            values = continuous(values)
        # Preserve both sides of a constant interval. Keep strict glTF times.
        a = np.asarray(values, dtype="<f")
        t = np.asarray(time, dtype="<f")
        change = np.any(a[1:] != a[:-1], axis=1)
        keep = np.r_[True, change]
        if not step:
            keep |= np.r_[change, True]
        if not np.any(change):
            return
        t = t[keep]
        a = a[keep]
        assert np.all(np.diff(t) > 0)
        key = t.tobytes()
        if key not in self.clocks:
            self.clocks[key] = self.accessor(t, bounds=True)
        animation = self.g["animations"][0]
        size = 1 if path == "weights" else a.shape[-1]
        sampler = {
            "input": self.clocks[key],
            "output": self.accessor(a, size),
            "interpolation": "STEP" if step else "LINEAR",
        }
        animation["channels"].append(
            {
                "sampler": len(animation["samplers"]),
                "target": {"node": node, "path": path},
            }
        )
        animation["samplers"].append(sampler)

    def write(self, path):
        self.g["buffers"] = [{"byteLength": len(self.binary)}]
        meta = pad(
            json.dumps(self.g, separators=(",", ":"), allow_nan=False).encode("utf8"),
            b" ",
        )
        size = 28 + len(meta) + len(self.binary)
        with path.open("wb") as f:
            f.write(struct.pack("<4sIII4s", b"glTF", 2, size, len(meta), b"JSON"))
            f.write(meta)
            f.write(struct.pack("<I4s", len(self.binary), b"BIN\0"))
            f.write(self.binary)
        assert path.stat().st_size == size
        print(
            path,
            size,
            "bytes",
            len(self.g["nodes"]),
            "nodes",
            len(self.g["animations"][0]["channels"]),
            "tracks",
        )
