"""Read the exported quarter-drawing samples directly, without a mixer."""

from hashlib import sha256
import json
from math import dist, hypot
import struct

from observations import HERE, MARKS


def cross(a, b):
    x, y, z = a[:3]
    u, v, w = b
    return y * w - z * v, z * u - x * w, x * v - y * u


def check_keys(keys):
    data = (HERE.parents[2] / "docs/thimble/Thimble.glb").read_bytes()
    assert (
        sha256(data).hexdigest()
        == "555db50ba734b669288590604cfdc19bc5ac1b5c43d97c70183f61fd79ea4fcb"
    )
    length = struct.unpack_from("<I", data, 12)[0]
    g = json.loads(data[20 : 20 + length])
    binary = memoryview(data)[28 + length :]
    assert g["extras"]["metersPerStride"] == 0.054 and g["extras"]["rootTravel"] is False
    nodes = g["nodes"]
    parent = {child: i for i, n in enumerate(nodes) for child in n.get("children", [])}
    index = {n["name"]: i for i, n in enumerate(nodes)}
    assert all("scale" not in n and "matrix" not in n for n in nodes)

    def read(k):
        a = g["accessors"][k]
        view = g["bufferViews"][a["bufferView"]]
        assert a["componentType"] == 5126 and "sparse" not in a and "byteStride" not in view
        spec = struct.Struct({"SCALAR": "<f", "VEC3": "<3f", "VEC4": "<4f"}[a["type"]])
        start = view.get("byteOffset", 0) + a.get("byteOffset", 0)
        return list(spec.iter_unpack(binary[start : start + a["count"] * spec.size]))

    def point(name, q, curves, mark=None):
        j = index[name]
        p = nodes[j]["extras"]["landmarks"][mark] if mark else (0, 0, 0)
        while j is not None:
            r = curves[j, "rotation"][q] if (j, "rotation") in curves else nodes[j]["rotation"]
            t = (
                curves[j, "translation"][q]
                if (j, "translation") in curves
                else nodes[j]["translation"]
            )
            assert abs(hypot(*r) - 1) < 1e-6
            a = cross(r, p)
            b = cross(r, a)
            p = tuple(v + t[i] + 2 * (r[3] * a[i] + b[i]) for i, v in enumerate(p))
            j = parent.get(j)
        return tuple(1000 * v for v in p)

    source = json.loads((HERE.parent / "studio/poses.json").read_bytes())
    studio = {(row["action"].title(), row["step"]): row for row in source}
    assert len(studio) == len(source) == 48
    assert {a["name"] for a in g["animations"]} == set(keys)
    engine = original = 0
    for clip in g["animations"]:
        name = clip["name"]
        duration = {"Rest": 1.6, "Run": 0.4}[name]
        frames = keys[name]
        curves = {}
        for ch in clip["channels"]:
            sam = clip["samplers"][ch["sampler"]]
            ts, xs = read(sam["input"]), read(sam["output"])
            assert len(ts) == len(xs) and len(xs) in (2, 97)
            assert sam["interpolation"] == "LINEAR"
            assert all(abs(t[0] - duration * i / (len(ts) - 1)) < 1e-7 for i, t in enumerate(ts))
            assert xs[-1] == xs[0]
            target = ch["target"]
            assert target["node"] != index["Motion"]
            curves[target["node"], target["path"]] = xs if len(xs) > 2 else [xs[0]] * 97
        assert len(curves) == 25
        for q in range(97):
            sample = dict(
                origin=point("Motion", q, curves),
                joint=point("Hips", q, curves),
                head=point("Head", q, curves),
                tip=point("Head", q, curves, "nose"),
            )
            for side in ("Near", "Far"):
                for postfix, label in [("", "sole"), ("Toward", "front"), ("Back", "back")]:
                    sample[side.lower() + postfix] = point("Boot " + side, q, curves, label)
            assert sample["origin"] == (0, 0, 0)
            for key in MARKS:
                engine = max(engine, dist(frames[q][key], sample[key]))
                if q % 4 == 0 and key != "origin":
                    x, y, z = studio[name, q // 4 % 24][key]
                    original = max(original, dist(frames[q][key], (x, z, -y)))
        for key in MARKS:
            assert dist(frames[-1][key], frames[0][key]) < 1e-6
            assert frames[96][key] == frames[0][key]
    assert max(engine, original) < 0.0001
    print(f"Room peak marker error in mm    GLB {engine:.8f}    drawings {original:.8f}")
