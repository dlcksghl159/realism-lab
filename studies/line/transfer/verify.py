"""Check each local triangle with an independent reader specialized to the test writer."""

import hashlib
import json
from pathlib import Path
import struct
import zlib

import numpy as np

HERE = Path(__file__).parent
STAGE = HERE.parents[2] / ".local/line/transfer/sweep"


def image(view):
    assert view[:8] == b"\x89PNG\r\n\x1a\n"
    width, height = struct.unpack_from(">II", view, 16)
    assert view[24:29] == b"\x08\x02\x00\x00\x00"
    length, tag = struct.unpack_from(">I4s", view, 33)
    assert tag == b"IDAT" and width * height < 2**18
    data = zlib.decompress(view[41 : 41 + length])
    grid = np.frombuffer(data, "u1").reshape((height, 3 * width + 1))
    assert np.all(grid[:, 0] == 0)
    return grid[:, 1:].reshape(height, width, 3)


def audit(path, source=None):
    raw = path.read_bytes()
    assert struct.unpack_from("<4sII", raw) == (b"glTF", 2, len(raw))
    n = struct.unpack_from("<I", raw, 12)[0]
    spec = json.loads(raw[20 : 20 + n])
    payload = raw[n + 28 :]

    def view(k):
        b = spec["bufferViews"][k]
        assert b["buffer"] == 0 and "byteStride" not in b
        i = b.get("byteOffset", 0)
        return payload[i : i + b["byteLength"]]

    def data(k):
        a = spec["accessors"][k]
        size = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[a["type"]]
        dt = {5126: "<f4", 5123: "<u2", 5125: "<u4"}[a["componentType"]]
        assert not a.get("byteOffset") and "sparse" not in a
        return np.frombuffer(view(a["bufferView"]), dt).reshape(a["count"], size)

    maps = [image(view(v["bufferView"])) for v in spec["images"]]
    for s in spec["samplers"]:
        assert s["minFilter"] == s["magFilter"] == 9729

    result = {}
    for mesh in spec["meshes"]:
        triangles = []
        for draw in mesh["primitives"]:
            attrs = draw["attributes"]
            material = spec["materials"][draw["material"]]
            positions = data(attrs["POSITION"])
            normal = data(attrs["NORMAL"])
            color = data(attrs["COLOR_0"])
            index = data(draw["indices"]).reshape(-1, 3)
            assert color.dtype == np.uint16 and spec["accessors"][attrs["COLOR_0"]]["normalized"]

            def sample(slot):
                pixels = maps[spec["textures"][slot["index"]]["source"]]
                uv = data(attrs["TEXCOORD_" + str(slot.get("texCoord", 0))])
                h, w = pixels.shape[:2]
                x, y = (uv * [w, h] - 0.5).T
                assert np.all((x >= 0) & (x <= w - 1) & (y >= 0) & (y <= h - 1))
                # The visibility-only image and the MR-only image have identical
                # rows or columns. Row centres must be exact in the other maps.
                if not np.all(y == np.rint(y)):
                    assert np.all(pixels == pixels[0])
                xi, yi = np.floor(x).astype(int), np.floor(y).astype(int)
                u = (x - xi)[:, None]
                return (1 - u) * pixels[yi, xi] + u * pixels[yi, np.minimum(xi + 1, w - 1)]

            ao = sample(material["occlusionTexture"])[:, 0]
            pbr = material["pbrMetallicRoughness"]
            rm = np.full((len(color), 2), 255.0)
            if "metallicRoughnessTexture" in pbr:
                rm = sample(pbr["metallicRoughnessTexture"])[:, 1:]
            rm *= [pbr.get("roughnessFactor", 1), pbr.get("metallicFactor", 1)]
            assert np.allclose(rm, np.rint(rm), atol=1e-7, rtol=0)
            assert np.all(rm[index[:, :1]] == rm[index])
            emit = np.tile(material.get("emissiveFactor", [0, 0, 0]), (len(color), 1))
            # Include winding, visibility and emission. Grouping can reorder triangles.
            values = np.column_stack((positions, normal, color, ao, np.rint(rm), emit)).astype("<f4")
            if source is not None:
                source.setdefault(mesh["name"], []).append((values, index, maps))
                continue
            by_face = np.ascontiguousarray(values[index])
            size = by_face.shape[-1] * 3 * 4
            triangles.append(by_face.reshape(len(index), -1).view(f"V{size}").reshape(-1))
        if source is not None:
            continue
        packed = np.concatenate(triangles)
        packed.sort()
        result[mesh["name"]] = (len(packed), hashlib.sha256(packed).hexdigest())
    return result


if __name__ == "__main__":
    for stem in ("large", "small", "cart"):
        control = audit(STAGE / (stem + "-factors.glb"))
        for extra in ("-split", "", "-separate"):
            assert audit(STAGE / (stem + extra + ".glb")) == control, (stem, extra)
        print(
            stem, sum(x[0] for x in control.values()), "oriented triangles match in all four files"
        )
