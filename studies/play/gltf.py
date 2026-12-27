"""Small glTF 2.0 writer for the original machine and the café fixtures. Units are metres."""

import json
import struct
import numpy as np

from geometry import read
from materials import finish

MESHES = {
    "machine": ("Bar 05", None),
    "lens": ("Crystal", None),
    "knob": ("Valve", [-0.104, 0.294, 0.170]),
    "switch": ("Brew", [0.091, 0.306, 0.1467]),
    "pilot": ("Ready", None),
    "heat": ("Heat", None),
    "needle": ("Hand", [0.0, 0.295, 0.15012]),
    "pool": ("Crema", [0.0, 0.0907484, 0.099]),
    "bubbles": ("Bubbles", [0.0, 0.0907484, 0.099]),
    "cup": ("Demitasse", [0.0, 0.05171, 0.099]),
    "table": ("Breakfast", None),
    "worktop": ("Counter", None),
    "room": ("Pantry", None),
}
COMPONENTS = {"f": 5126, "B": 5121, "H": 5123, "I": 5125}
ATTRS = ("SCALAR", "VEC2", "VEC3", "VEC4")


class File:
    def __init__(self, name):
        self.b = bytearray()
        self.j = dict(
            asset=dict(
                generator="Realism Lab / Bar 05",
                version="2.0",
                copyright="Original model CC BY 4.0, Realism Lab. CC0 scans and materials by Poly Haven contributors.",
                extras={
                    "sources": "https://github.com/dlcksghl159/realism-lab/blob/main/ATTRIBUTION.md"
                },
            ),
            scene=0,
            scenes=[dict(name=name, nodes=[])],
            nodes=[],
            meshes=[],
            materials=[],
            accessors=[],
            buffers=[],
            bufferViews=[],
            images=[],
            textures=[],
        )
        self.mat = read("materials.json")
        self.maps = read("textures.json")
        self.built = {}
        self.images = {}
        self.ext = set()
        self.tris = 0
        self.vertices = 0

    def append(self, key, obj):
        self.j[key].append(obj)
        return len(self.j[key]) - 1

    def blob(self, data, **extra):
        offset = len(self.b)
        self.b += data
        self.b += bytes((-len(self.b)) % 4)
        return self.append(
            "bufferViews",
            dict(buffer=0, byteLength=len(data), byteOffset=offset, **extra),
        )

    def accessor(self, key, arr, normalized=False):
        arr = np.ascontiguousarray(arr)
        columns = arr.shape[1] if arr.ndim == 2 else 1
        assert np.isfinite(arr).all() and arr.dtype.char in COMPONENTS
        field = dict(
            type=ATTRS[columns - 1],
            count=len(arr),
            componentType=COMPONENTS[arr.dtype.char],
        )
        if normalized:
            field["normalized"] = True
        if key == "POSITION":
            field.update(min=arr.min(0).tolist(), max=arr.max(0).tolist())
            self.vertices += len(arr)
        if key == "INDICES":
            self.tris += len(arr) // 3
        else:
            assert arr.dtype.itemsize * columns % 4 == 0
        field["bufferView"] = self.blob(
            arr.tobytes(), target=34963 if key == "INDICES" else 34962
        )
        return self.append("accessors", field)

    def texture(self, path):
        if path in self.images:
            return self.images[path]
        v = self.blob(path.read_bytes())
        idx = self.append(
            "images",
            dict(
                bufferView=v,
                name=path.stem,
                mimeType="image/png" if path.suffix == ".png" else "image/jpeg",
            ),
        )
        out = self.append("textures", dict(source=idx))
        self.images[path] = out
        return out

    def material(self, title):
        if title in self.built:
            return self.built[title]
        mat = finish(title, self.mat[title], self.maps, self.texture)
        self.ext.update(mat.get("extensions", {}))
        k = self.append("materials", mat)
        self.built[title] = k
        return k

    def primitive(self, title, origin, data, with_light):
        rows, tri = data
        p = rows[:, :3].copy()
        if origin is not None:
            p -= np.array(origin, dtype="f")
        a = dict(
            POSITION=self.accessor("POSITION", p),
            NORMAL=self.accessor("NORMAL", rows[:, 3:6]),
        )
        if title in self.maps:
            uv = rows[:, 6:8]
            if uv.min() >= 0 and uv.max() <= 1:
                a["TEXCOORD_0"] = self.accessor(
                    "TEXCOORD_0", np.rint(65535 * uv).astype("<u2"), True
                )
            else:
                a["TEXCOORD_0"] = self.accessor("TEXCOORD_0", uv)
        if with_light:
            if self.mat[title]["ramps"] and title not in self.maps:
                a["_BASIS"] = self.accessor("_BASIS", rows[:, 14].astype("f"))
            a["_FILL"] = self.accessor(
                "_FILL", np.rint(rows[:, 8:12]).astype("u1"), True
            )
            if rows[:, 12:14].any():
                a["_PATCH"] = self.accessor(
                    "_PATCH",
                    np.rint(np.clip(rows[:, 12:14], 0, 1) * 65535).astype("<u2"),
                    True,
                )
        indices = tri.ravel().astype("<u2" if len(rows) <= 65535 else "<u4")
        return dict(
            attributes=a,
            indices=self.accessor("INDICES", indices),
            material=self.material(title),
        )

    def node(self, role, layers, lighting):
        name, origin = MESHES[role]
        prims = [
            self.primitive(title, origin, data, lighting)
            for title, data in layers.items()
        ]
        mid = self.append("meshes", dict(name=name, primitives=prims))
        node = dict(name=name, mesh=mid, extras=dict(role=role))
        if origin:
            node["translation"] = origin
        self.j["scenes"][0]["nodes"].append(self.append("nodes", node))

    def write(self, path):
        self.j["extensionsUsed"] = sorted(self.ext)
        self.j["buffers"] = [dict(byteLength=len(self.b))]
        if not self.j["images"]:
            for key in ("images", "textures"):
                self.j.pop(key)
        j = json.dumps(
            self.j, ensure_ascii=False, separators=(",", ":"), allow_nan=False
        ).encode("utf8")
        j += b" " * (len(j) % 4 and 4 - len(j) % 4)
        with path.open("wb") as f:
            f.write(
                struct.pack(
                    "<4sIIII", b"glTF", 2, len(j) + len(self.b) + 28, len(j), 0x4E4F534A
                )
            )
            f.write(j)
            f.write(struct.pack("<II", len(self.b), 0x004E4942))
            f.write(self.b)
        print(path.name, self.tris, self.vertices, path.stat().st_size, flush=True)
