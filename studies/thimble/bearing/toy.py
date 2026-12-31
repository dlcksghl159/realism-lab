"""A narrow reader for the shipped rigid toy. Millimetres in the workshop frame."""

import json
import math
import struct
from hashlib import sha256
from pathlib import Path

HERE = Path(__file__).resolve().parent
FILE = HERE.parents[2] / "docs/thimble/Thimble.glb"
PLATES = HERE.parent / "windows/plates.zip"
POSES = HERE.parent / "studio/poses.json"


def cross(a, b):
    return tuple(
        a[(j + 1) % 3] * b[(j + 2) % 3] - a[(j + 2) % 3] * b[(j + 1) % 3] for j in range(3)
    )


def read(quarters=False):
    data = FILE.read_bytes()
    assert (
        sha256(data).hexdigest()
        == "555db50ba734b669288590604cfdc19bc5ac1b5c43d97c70183f61fd79ea4fcb"
    )
    tag, version, size, length, tag2 = struct.unpack_from("<4sIII4s", data)
    assert (tag, version, size, tag2) == (b"glTF", 2, len(data), b"JSON")
    g = json.loads(data[20 : 20 + length])
    assert g["extras"] == dict(
        forward=[1, 0, 0],
        up=[0, 1, 0],
        sideViewEye=[0, 0, 1],
        metersPerStride=0.054,
        secondsPerStride=0.4,
        rootTravel=False,
    )
    binary = memoryview(data)[28 + length :]
    nodes = g["nodes"]
    parent = {j: i for i, n in enumerate(nodes) for j in n.get("children", [])}
    index = {n["name"]: i for i, n in enumerate(nodes)}
    assert all("matrix" not in n and "scale" not in n for n in nodes)

    def values(key):
        a = g["accessors"][key]
        v = g["bufferViews"][a["bufferView"]]
        assert a["componentType"] == 5126 and "sparse" not in a and "byteStride" not in v
        pattern = struct.Struct("<" + {"SCALAR": "f", "VEC3": "3f", "VEC4": "4f"}[a["type"]])
        start = v.get("byteOffset", 0) + a.get("byteOffset", 0)
        return list(pattern.iter_unpack(binary[start : start + pattern.size * a["count"]]))

    soles = []
    for name in ("Boot Near", "Boot Far"):
        mesh = g["meshes"][nodes[index[name]]["mesh"]]
        lower = []
        for p in mesh["primitives"]:
            points = values(p["attributes"]["POSITION"])
            assert min(y for _, y, _ in points) >= 0
            if g["materials"][p["material"]]["name"] == "Sole":
                lower = [(1000 * x - 3.12, -1000 * z) for x, y, z in points if y == 0]
        assert len(lower) == 104
        soles.append(hull(lower))
    assert len(soles[0]) == 52 and soles[0] == soles[1]

    clip = next(c for c in g["animations"] if c["name"] == "Run")
    curves = {}
    for ch in clip["channels"]:
        a = clip["samplers"][ch["sampler"]]
        times, curve = values(a["input"]), values(a["output"])
        assert a["interpolation"] == "LINEAR" and len(curve) == len(times)
        prop = ch["target"]["path"]
        assert prop in ("rotation", "translation")
        if len(curve) == 2:
            assert curve[0] == curve[1]
            curve = [curve[0]] * (96 if quarters else 24)
        else:
            assert len(curve) == 97 and max(abs(t[0] - i / 240) for i, t in enumerate(times)) < 2e-8
            curve = curve[: 96 : 1 if quarters else 4]
        curves[ch["target"]["node"], prop] = curve

    def marker(i, name, x=0, up=0, depth=0):
        p = (x / 1000, up / 1000, depth / 1000)
        j = index[name]
        while j is not None:

            def prop(field, default):
                k = (j, field)
                return curves[k][i] if k in curves else nodes[j].get(field, default)

            q = prop("rotation", (0, 0, 0, 1))
            t = prop("translation", (0, 0, 0))
            assert abs(math.hypot(*q) - 1) < 1e-6
            u = cross(q, p)
            w = cross(q, u)
            p = tuple(p[k] + t[k] + 2 * (q[3] * u[k] + w[k]) for k in range(3))
            j = parent.get(j)
        return (p[0] * 1000, -p[2] * 1000, p[1] * 1000)

    geometry = {}
    for name in ("Head", "Spindle", "Needle"):
        mesh = g["meshes"][nodes[index[name]]["mesh"]]
        for p in mesh["primitives"]:
            mat = g["materials"][p["material"]]["name"]
            a = g["accessors"][p["indices"]]
            v = g["bufferViews"][a["bufferView"]]
            assert a["componentType"] == 5123 and "byteStride" not in v and a["type"] == "SCALAR"
            start = v.get("byteOffset", 0) + a.get("byteOffset", 0)
            positions = [tuple(1000 * t for t in q) for q in values(p["attributes"]["POSITION"])]
            attr = g["accessors"][p["attributes"]["COLOR_0"]]
            view = g["bufferViews"][attr["bufferView"]]
            assert attr["componentType"] == 5123 and attr["type"] == "VEC4" and attr["normalized"]
            assert "byteStride" not in view
            color = attr.get("byteOffset", 0) + view.get("byteOffset", 0)
            geometry[name + "/" + mat] = (positions, start, a["count"] // 3, color)
    assert max(math.dist(v, (25.04, -4.86, 0)) for v in geometry["Head/Cherry"][0]) < 4

    def triangle(i, key, number, colors=False):
        points, start, count, color = geometry[key]
        assert 0 <= number < count
        face = struct.unpack_from("<3H", binary, start + number * 6)
        vertices = tuple(marker(i, key.split("/")[0], *points[j]) for j in face)
        if colors:
            return vertices, [struct.unpack_from("<3H", binary, color + j * 8) for j in face]
        return vertices

    rows = []
    for i in range(96 if quarters else 24):
        row = dict(
            joint=marker(i, "Hips"), head=marker(i, "Head"), tip=marker(i, "Head", 25.04, -4.86)
        )
        for k in ("Near", "Far"):
            f = k.lower()
            for label, x, up in [
                ("", 3.12, 0),
                ("Toward", 11.31, 0),
                ("Back", -5.07, 0),
                ("Socket", 0, 6.86),
            ]:
                row[f + label] = marker(i, "Boot " + k, x, up)
            row[f + "Shin"] = marker(i, "Knee " + k, 0, -10.84)
            row[f + "Hip"] = marker(i, "Hip " + k)
        rows.append(row)
    return rows, soles[0], triangle


def side(a, b, p):
    return (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])


def hull(points):
    def chain(pts):
        line = []
        for p in pts:
            while len(line) > 1 and side(line[-2], line[-1], p) <= 0:
                line.pop()
            line.append(p)
        return line[:-1]

    order = sorted(set(points))
    return chain(order) + chain(reversed(order))


def pairs(poly):
    return zip(poly, poly[1:] + poly[:1])


def area(poly):
    return sum(a * d - b * c for (a, b), (c, d) in pairs(poly)) / 2


def common(subject, clip):
    """Clip a convex polygon by each left half-plane of a CCW outline."""
    for a, b in pairs(clip):
        part = []
        for c, d in pairs(subject):
            u, v = side(a, b, c), side(a, b, d)
            if u >= 0:
                part.append(c)
            if (u < 0) != (v < 0):
                part.append(tuple(x + u / (u - v) * (y - x) for x, y in zip(c, d)))
        subject = part
    return subject
