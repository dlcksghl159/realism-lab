"""A small binary glTF writer. Geometry, rest-pose skin and vertex colours travel together."""

import json
from struct import pack

import numpy as np

from kit import ART


def save(studio, meshes, folder=ART):
    data = bytearray()
    doc = dict(
        asset={"generator": "Realism Lab", "version": "2.0"},
        scene=0,
        scenes=[{"nodes": []}],
        nodes=[],
        meshes=[],
        accessors=[],
        bufferViews=[],
        buffers=[],
        materials=[
            {
                "name": "Harbor",
                "pbrMetallicRoughness": {
                    "roughnessFactor": 0.61,
                    "metallicFactor": 0.06,
                },
            }
        ],
    )
    roots = doc["scenes"][0]["nodes"]
    nodes = doc["nodes"]

    def array(a, form, bounds=False, unit=False):
        assert np.isfinite(a).all()
        kind = {"f": 5126, "B": 5121, "H": 5123, "I": 5125}[a.dtype.char]
        while len(data) % 4:
            data.append(0)
        view = dict(buffer=0, byteOffset=len(data), byteLength=a.nbytes)
        data.extend(a.astype(a.dtype.newbyteorder("<"), copy=False).tobytes())
        out = dict(
            bufferView=len(doc["bufferViews"]),
            componentType=kind,
            count=len(a),
            type=form,
        )
        if bounds:
            out.update(min=a.min(axis=0).tolist(), max=a.max(axis=0).tolist())
        if unit:
            out["normalized"] = True
        doc["bufferViews"].append(view)
        doc["accessors"].append(out)
        return len(doc["accessors"]) - 1

    if studio.bones:
        binds = []
        keys = list(studio.bones)
        for i, (name, (parent, point)) in enumerate(studio.bones.items()):
            offset = point.copy()
            inv = np.eye(4)
            inv[:3, 3] = -point
            binds.append(inv.T)
            if parent:
                j = keys.index(parent)
                nodes[j].setdefault("children", []).append(i)
                offset -= studio.bones[parent][1]
            else:
                roots.append(i)
            nodes.append(dict(name=name, translation=offset.tolist()))
        assert len(roots) == 1
        doc["skins"] = [
            dict(
                name="Suit",
                joints=list(range(len(keys))),
                skeleton=roots[0],
                inverseBindMatrices=array(np.array(binds, dtype="<f4"), "MAT4"),
            )
        ]

    for name, (v, t) in meshes.items():
        assert v.dtype.char == "f" and len(t)
        # Vertex colours are linear in glTF. UV1.x packs the shader surface
        # number plus a roughness fraction. UV1.y carries baked sky visibility.
        srgb = np.clip(v[:, 6:9], 0, 1)
        linear = np.where(
            srgb <= 0.04045, srgb / 12.92, ((srgb + 0.055) / 1.055) ** 2.4
        )
        attributes = dict(
            POSITION=array(v[:, :3], "VEC3", True),
            NORMAL=array(v[:, 3:6], "VEC3"),
            COLOR_0=array(
                np.uint16(np.round(np.column_stack((linear, np.ones(len(v)))) * 65535)),
                "VEC4",
                unit=True,
            ),
            TEXCOORD_0=array(v[:, 9:11], "VEC2"),
            TEXCOORD_1=array(v[:, 11:13], "VEC2"),
        )
        node = dict(name=name, mesh=len(doc["meshes"]))
        if studio.bones:
            weight = v[:, 17:21]
            joint = np.where(weight > 1.0e-6, v[:, 13:17], 0)
            mask = np.where(weight > 1.0e-6, weight, 0)
            mask /= mask.sum(axis=1, keepdims=True)
            attributes["JOINTS_0"] = array(np.uint8(joint), "VEC4")
            attributes["WEIGHTS_0"] = array(mask.astype("f"), "VEC4")
            node["skin"] = 0
        tri = array(t.flatten().astype("H" if len(v) < 65536 else "I"), "SCALAR")
        primitive = dict(attributes=attributes, indices=tri, material=0, mode=4)
        doc["meshes"].append(dict(name=name + "Mesh", primitives=[primitive]))
        roots.append(len(nodes))
        nodes.append(node)
    while len(data) % 4:
        data.append(0)
    doc["buffers"].append(dict(byteLength=len(data)))
    header = json.dumps(doc, separators=(",", ":"), allow_nan=False).encode()
    header += b" " * (-len(header) % 4)
    size = 28 + len(header) + len(data)
    result = pack("<4sIII4s", b"glTF", 2, size, len(header), b"JSON") + header
    result += pack("<I4s", len(data), b"BIN\0") + data
    assert size == len(result)
    folder.mkdir(exist_ok=True, parents=True)
    path = folder / (studio.name + ".glb")
    if not path.exists() or result != path.read_bytes():
        path.write_bytes(result)
    print(
        path.name,
        len(meshes),
        "meshes",
        sum(len(v) for v, t in meshes.values()),
        "vertices",
        sum(len(t) for v, t in meshes.values()),
        "triangles",
        size,
        "bytes",
        flush=True,
    )
    return path


def export(studio, samples=0, folder=ART):
    meshes = {key: studio.merge(key) for key in studio.groups}
    if samples:
        from occlusion import bake

        for name, (v, t) in meshes.items():
            v[:, 12] = bake(v, t, samples)
    return save(studio, meshes, folder)
