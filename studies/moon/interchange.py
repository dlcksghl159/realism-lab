"""Export independently poseable, metre-scale components with glTF 2.0 materials."""

import json
from struct import pack
import numpy as np


def linearize(rgb):
    c = np.clip(rgb, 0, 1)
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


def meshes(s):
    return {k: s.merge(k) for k in s.groups}


def update(path, raw):
    path.parent.mkdir(parents=True, exist_ok=True)
    if not path.is_file() or path.read_bytes() != raw:
        path.write_bytes(raw)


TYPES = [
    "Ceramic",
    "Alloy",
    "Lacquer",
    "Nacre",
    "Light",
    "Walnut",
    "Leather",
    "Paper",
    "Glass",
    "Dial",
    "Silk",
    "Iron",
    "Pine",
    "Ink",
    "Slate",
    "Silhouette",
]


def material(k, r, emission):
    pbr = dict(
        metallicFactor={1: 1.0, 2: 0.19, 3: 0.26, 9: 0.38, 11: 1}.get(k, 0),
        roughnessFactor=float(r),
    )
    m = dict(name=f"{TYPES[k]}_{r:.3f}", pbrMetallicRoughness=pbr)
    if emission:
        m["name"] += "_" + bytes(emission).hex()
        m["emissiveFactor"] = linearize(np.array(emission) / 255).tolist()
    if k in (2, 3):
        m["extensions"] = {
            "KHR_materials_clearcoat": {
                "clearcoatFactor": 0.66 if k == 2 else 0.38,
                "clearcoatRoughnessFactor": 0.142 if k == 2 else 0.22,
            }
        }
    if k == 3:
        m["extensions"]["KHR_materials_iridescence"] = {
            "iridescenceFactor": 0.34,
            "iridescenceIor": 1.37,
            "iridescenceThicknessMaximum": 345.0,
        }
    return m


def export(s, path, model=None, scale=0.01, animation=None, parents=None):
    model = model or meshes(s)
    data = bytearray()
    doc = dict(
        asset={"generator": "Realism Lab · Moonwinder", "version": "2.0"},
        scene=0,
        scenes=[{"nodes": [0]}],
        nodes=[dict(name=path.stem, children=[])],
        meshes=[],
        accessors=[],
        bufferViews=[],
        buffers=[],
        materials=[],
    )
    extensions = set()
    mat_indices = {}

    def array(a, form, bounds=False, unit=False, target=34962):
        assert np.isfinite(a).all()
        kind = {"f": 5126, "B": 5121, "H": 5123, "I": 5125}[a.dtype.char]
        data.extend(bytes(-len(data) % 4))
        view = dict(buffer=0, byteOffset=len(data), byteLength=a.nbytes)
        if target:
            view["target"] = target
        data.extend(a.astype(a.dtype.newbyteorder("<"), copy=False).tobytes())
        out = dict(
            bufferView=len(doc["bufferViews"]), componentType=kind, count=len(a), type=form
        )
        if bounds:
            out.update(
                min=a.reshape(len(a), -1).min(axis=0).tolist(),
                max=a.reshape(len(a), -1).max(axis=0).tolist(),
            )
        if unit:
            out["normalized"] = True
        doc["bufferViews"].append(view)
        doc["accessors"].append(out)
        return len(doc["accessors"]) - 1

    ids = {}
    for name, (v, t) in model.items():
        pivot = np.asarray(s.pivots[name])
        mesh = dict(name=name + "Mesh", primitives=[])
        k = v[:, 11].astype(int)
        rough = np.rint((v[:, 11] - k) * (1000 / 0.875)).astype(int)
        surface = np.column_stack(
            (k, rough, np.rint(v[:, 6:9] * 255) * np.isin(k, [4, 10])[:, None])
        ).astype(int)
        assert np.all(surface[t] == surface[t[:, :1]])
        valid, codes = np.unique(surface[t[:, 0]], axis=0, return_inverse=True)
        for i, (kind, r, *em) in enumerate(valid.tolist()):
            key = kind, r, tuple(em) if kind in (4, 10) else ()
            if key not in mat_indices:
                m = material(kind, r / 1000, key[2])
                mat_indices[key] = len(doc["materials"])
                doc["materials"].append(m)
                extensions.update(m.get("extensions", {}))
            indices, tri = np.unique(t[codes.ravel() == i].ravel(), return_inverse=True)
            verts = v[indices]
            color = np.column_stack([linearize(verts[:, 6:9]), np.ones(len(verts))])
            attrs = dict(
                POSITION=array(((verts[:, :3] - pivot) * scale).astype("<f4"), "VEC3", True),
                NORMAL=array(verts[:, 3:6], "VEC3"),
                COLOR_0=array(np.uint16(np.round(color * 65535)), "VEC4", unit=True),
            )
            ix = array(tri.astype("H" if len(indices) < 65536 else "I"), "SCALAR", target=34963)
            mesh["primitives"].append(
                dict(attributes=attrs, indices=ix, material=mat_indices[key])
            )
        node = dict(name=name, mesh=len(doc["meshes"]), translation=(pivot * scale).tolist())
        ids[name] = len(doc["nodes"])
        doc["nodes"][0]["children"].append(ids[name])
        doc["nodes"].append(node)
        doc["meshes"].append(mesh)

    for child, parent in (parents or {}).items():
        index = ids[child]
        doc["nodes"][0]["children"].remove(index)
        doc["nodes"][ids[parent]].setdefault("children", []).append(index)
        delta = np.subtract(s.pivots[child], s.pivots[parent])
        doc["nodes"][index]["translation"] = (delta * scale).tolist()

    if animation:
        doc["animations"] = []
        for clip in animation:
            anim = dict(name=clip["name"], channels=[], samplers=[])
            grids = {}
            for track in clip["tracks"]:
                grid = tuple(track.get("seconds", clip["seconds"]))
                if grid not in grids:
                    ns = np.array(grid, dtype="f")
                    assert np.all(np.diff(ns) > 0) and ns[0] >= 0
                    grids[grid] = array(ns, "SCALAR", True, target=None)
                times = grids[grid]
                node = ids[track["name"]] if track["name"] else 0
                for prop in ("translation", "rotation"):
                    if prop not in track:
                        continue
                    a = np.array(track[prop], dtype="f")
                    assert len(a) == len(grid)
                    if prop == "translation":
                        a *= scale
                    if np.allclose(a, a[0], atol=1e-9) and np.allclose(
                        a[0],
                        doc["nodes"][node].get(
                            prop, [0, 0, 0, 1] if prop == "rotation" else [0, 0, 0]
                        ),
                        atol=1e-9,
                    ):
                        continue
                    v = array(a, "VEC4" if prop == "rotation" else "VEC3", target=None)
                    anim["channels"].append(
                        dict(sampler=len(anim["samplers"]), target=dict(node=node, path=prop))
                    )
                    anim["samplers"].append(dict(input=times, output=v, interpolation="LINEAR"))
            doc["animations"].append(anim)
    if extensions:
        doc["extensionsUsed"] = sorted(extensions)
    data.extend(bytes(-len(data) % 4))
    doc["buffers"].append(dict(byteLength=len(data)))
    header = json.dumps(doc, separators=(",", ":"), allow_nan=False).encode()
    header += b" " * (-len(header) % 4)
    size = 28 + len(header) + len(data)
    raw = (
        pack("<4sIII4s", b"glTF", 2, size, len(header), b"JSON")
        + header
        + pack("<I4s", len(data), b"BIN\0")
        + data
    )
    assert len(raw) == size
    update(path, raw)
    print(
        path.name,
        len(model),
        "meshes",
        len(mat_indices),
        "materials",
        size,
        "bytes",
        flush=True,
    )
    return path


if __name__ == "__main__":
    from bench import WORK
    from hero import make

    for level in range(3):
        export(make(level), WORK / f"Beetle{level}.glb")
