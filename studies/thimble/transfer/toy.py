"""A compact glTF writer for a rigid articulated toy. Original code under MIT."""

import json
import struct
import numpy as np


def pad(data, char=b"\0"):
    return data + char * ((-len(data)) % 4)


def rotations(values):
    """Use a continuous quaternion sign. The rig never spins a half turn in one interval."""
    unit = np.array(values, dtype=np.float64)
    unit /= np.linalg.norm(unit, axis=-1, keepdims=True)
    flipped = np.sum(unit[1:] * unit[:-1], axis=1) < 0
    sign = np.cumprod(np.r_[1, np.where(flipped, -1, 1)])
    return unit * sign[:, None]


class Toy:
    def __init__(self):
        self.g = {
            "asset": {
                "version": "2.0",
                "generator": "Realism Lab / Thimble",
                "copyright": "Thimble by Realism Lab. CC BY 4.0. https://github.com/dlcksghl159/realism-lab",
            },
            "scenes": [{"name": "Thimble", "nodes": [0]}],
            "scene": 0,
            "nodes": [],
            "meshes": [],
            "materials": [],
            "bufferViews": [],
            "accessors": [],
            "animations": [],
            "extras": {
                "forward": [1, 0, 0],
                "up": [0, 1, 0],
                "sideViewEye": [0, 0, 1],
                "metersPerStride": 0.054,
                "secondsPerStride": 0.4,
                "rootTravel": False,
            },
        }
        self.binary = bytearray()
        self.joints = {}
        self.mats = {}
        self.lines = 0
        self.vertices = 0
        self.triangles = 0

    def add(self, field, item):
        entries = self.g[field]
        entries.append(item)
        return len(entries) - 1

    def attribute(self, data, dim=1, targets=None, kind=5126, bounds=False):
        a = np.array(data, dtype={5126: "<f4", 5123: "<u2", 5121: "u1"}[kind]).reshape(-1, dim)
        if not len(a) or not np.isfinite(a).all():
            raise ValueError("Invalid attribute")
        payload = a.tobytes()
        view = dict(buffer=0, byteOffset=len(self.binary), byteLength=len(payload))
        if targets:
            view["target"] = targets
        self.binary.extend(pad(payload))
        entry = {
            "bufferView": self.add("bufferViews", view),
            "componentType": kind,
            "count": len(a),
            "type": {1: "SCALAR", 3: "VEC3", 4: "VEC4"}[dim],
        }
        if bounds:
            entry.update(min=a.min(0).tolist(), max=a.max(0).tolist())
        if dim == 4 and kind != 5126:
            entry["normalized"] = True
        return self.add("accessors", entry)

    def joint(self, name, parent, pose, marks):
        fields = {"name": name, "translation": pose[0], "rotation": rotations([pose[1]])[0].tolist()}
        if marks:
            fields["extras"] = {"landmarks": marks}
        ix = self.add("nodes", fields)
        self.joints[name] = ix
        if parent is not None:
            self.g["nodes"][self.joints[parent]].setdefault("children", []).append(ix)

    def clip(self, title, time, poses, shared):
        frames = list(poses)
        clock = self.attribute(time, bounds=True)
        ends = None
        clip = dict(name=title, samplers=[], channels=[])
        for joint, index in self.joints.items():
            for axis, path in enumerate(["translation", "rotation"]):
                data = [p[joint][axis] for p in frames]
                if axis:
                    data = rotations(data)
                data = np.array(data, dtype="<f4")
                base = np.asarray(self.g["nodes"][index][path], dtype="<f4")
                if (joint, path) not in shared and np.allclose(base, data, rtol=0, atol=1e-9):
                    continue
                stamp = clock
                if np.all(data == data[0]):
                    if ends is None:
                        ends = self.attribute([time[0], time[-1]], bounds=True)
                    data = data[[0, -1]]
                    stamp = ends
                accessor = self.attribute(data, 3 + axis)
                clip["channels"].append({
                    "sampler": len(clip["samplers"]),
                    "target": {"node": index, "path": path},
                })
                clip["samplers"].append(dict(input=stamp, output=accessor, interpolation="LINEAR"))
        self.add("animations", clip)

    def material(self, key, rough, metal, wool=False):
        data = {
            "name": key,
            "pbrMetallicRoughness": {"roughnessFactor": rough, "metallicFactor": metal},
        }
        if wool:
            data["extras"] = {"fiberLengthMm": wool}
        self.mats[key] = self.add("materials", data)

    def shape(self, joint, primitives):
        name = joint + " pieces"
        mesh = dict(name=name, primitives=[])
        for material, (p, n, c, f) in primitives:
            if f.min() < 0 or f.max() >= len(p) or len(p) > 65535:
                raise ValueError((joint, material, "index out of range"))
            if not np.isfinite(c).all() or len(c) != len(n) or len(c) != len(p):
                raise ValueError("Invalid colors")
            # 16-bit per channel. Near-black wool and beads need more than one linear byte.
            tint = np.c_[np.clip(c, 0, 1), np.ones(len(c))]
            mesh["primitives"].append({
                "indices": self.attribute(f, 1, 34963, 5123),
                "material": self.mats[material],
                "attributes": {
                    "POSITION": self.attribute(p, 3, 34962, bounds=True),
                    "NORMAL": self.attribute(n, 3, 34962),
                    "COLOR_0": self.attribute(np.rint(65535 * tint), 4, 34962, 5123),
                },
            })
            self.lines += 1
            self.vertices += len(p)
            self.triangles += len(f)
        self.g["nodes"][self.joints[joint]]["mesh"] = self.add("meshes", mesh)

    def glb(self):
        self.g["buffers"] = [dict(byteLength=len(self.binary))]
        meta = pad(json.dumps(self.g, separators=(",", ":"), allow_nan=False).encode(), b" ")
        return (
            struct.pack("<4sII", b"glTF", 2, 28 + len(meta) + len(self.binary))
            + struct.pack("<I4s", len(meta), b"JSON")
            + meta
            + struct.pack("<I4s", len(self.binary), b"BIN\0")
            + self.binary
        )
