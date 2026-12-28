"""Recompute ridge scores and read the actual 32-bit GLB independently."""

from ast import literal_eval
from hashlib import sha256
import json
from math import atan, atan2, ceil, cos, fsum, isfinite, pi, sin, tau
from pathlib import Path
from statistics import median
from struct import Struct, unpack_from
from zipfile import ZipFile

HERE = Path(__file__).resolve().parent
GLB = HERE.parents[1] / "examples/harbor/art/Basin.glb"
METHODS = ["uniform", "log", "crest"]
BINS = 4096


def load(file=HERE / "ridge.npz"):
    shapes = {"views": (7, 3), "finer": (1, BINS), "reference": (7, BINS)}
    for name in METHODS:
        shapes[name] = (7, BINS)
        shapes[name + "_face"] = (192, 1024)
    result = {}
    with ZipFile(file) as archive:
        assert sorted(archive.namelist()) == sorted(x + ".npy" for x in shapes)
        for name, shape in shapes.items():
            raw = archive.read(name + ".npy")
            assert raw[:8] == b"\x93NUMPY\x01\x00"
            offset = 10 + int.from_bytes(raw[8:10], "little")
            header = literal_eval(raw[10:offset].decode("ascii"))
            assert header == dict(descr="<f8", fortran_order=False, shape=shape)
            rows = tuple(Struct(f"<{shape[1]}d").iter_unpack(raw[offset:]))
            assert len(rows) == shape[0] and all(
                isfinite(v) for row in rows for v in row
            )
            result[name] = rows
    return result


def report(error):
    vals = sorted(map(abs, error))
    n = len(vals)
    return [median(vals), vals[ceil(0.95 * n) - 1], vals[-1], fsum(error) / n]


def compare(a, b):
    return [x - y for x, y in zip(a, b, strict=True)]


def concat(rows):
    return [v for row in rows for v in row]


def measure(data):
    ref = data["reference"]
    base = [abs(v) for v in compare(concat(data["log"][1:]), concat(ref[1:]))]
    out = {}
    for name in METHODS:
        errors = [compare(a, b) for a, b in zip(data[name], ref, strict=True)]
        held = concat(errors[1:])
        differences = compare(list(map(abs, held)), base)
        out[name] = dict(
            centre=report(errors[0]),
            held=report(held),
            view_p95=[report(e)[1] for e in errors[1:]],
            surface=report(concat(data[name + "_face"])),
            wins=sum(v < 0 for v in differences),
            ties=differences.count(0),
            losses=sum(v > 0 for v in differences),
        )
    out["reference_change"] = report(compare(data["finer"][0], ref[0]))
    return out


def check(result, recorded):
    if type(result) is dict:
        assert result.keys() == recorded.keys()
        for k in recorded:
            check(result[k], recorded[k])
    elif type(result) is list:
        for a, b in zip(result, recorded, strict=True):
            check(a, b)
    else:
        assert abs(result - recorded) < 1e-10


def select(values):
    a, b = values["log"], values["crest"]
    if (
        b["held"][1] <= 0.8 * a["held"][1]
        and max(b["view_p95"]) <= max(a["view_p95"])
        and b["surface"][1] <= 1.5 * a["surface"][1]
    ):
        return "crest"
    return min(METHODS[:2], key=lambda k: values[k]["held"][1])


def mesh(file=GLB):
    buf = file.read_bytes()
    assert (
        sha256(buf).hexdigest()
        == "da9265a695181cd2e8160822b3b59d09388f9470e156f59abd528d30e9f3c335"
    )
    magic, ver, n, k, kind = unpack_from("<4sIII4s", buf)
    assert (magic, ver, n, kind) == (b"glTF", 2, len(buf), b"JSON")
    doc = json.loads(buf[20 : 20 + k])
    assert doc["nodes"] == [dict(name="Basin", mesh=0)]
    (prim,) = doc["meshes"][0]["primitives"]
    assert prim["mode"] == 4

    def access(index, code, fmt):
        item = doc["accessors"][index]
        view = doc["bufferViews"][item["bufferView"]]
        pos = 28 + k + view["byteOffset"]
        assert item["componentType"] == code and not item.get("byteOffset", 0)
        assert "byteStride" not in view
        return list(Struct(fmt).iter_unpack(buf[pos : pos + view["byteLength"]]))

    points = access(prim["attributes"]["POSITION"], 5126, "<3f")
    faces = access(prim["indices"], 5123, "<3H")
    assert (len(points), len(faces)) == (65 * 513, 65536)
    for j in range(65):
        assert points[j * 513] == points[j * 513 + 512]
    edges = set()
    for i, (a, b, c) in enumerate(faces):
        j = i // 2 + i // 1024
        assert (a, b, c) == (
            (j, j + 1, j + 513) if i % 2 == 0 else (j + 513, j + 1, j + 514)
        )
        for x, y in ((a, b), (b, c), (c, a)):
            edges.add((min(x, y), max(x, y)))
    return points, edges


def skyline(points, edges, eye):
    """Fit a plane through the eye and each edge and evaluate its radial slope."""
    camera = []
    for px, py, pz in points:
        x, y, z = px - eye[0], py - eye[1], pz - eye[2]
        camera.append((x, y, z, atan2(x, -z) * BINS / tau - 0.371))
    rays = [
        (sin(tau * (i + 0.371) / BINS), -cos(tau * (i + 0.371) / BINS))
        for i in range(BINS)
    ]
    top = [-1e6] * BINS
    for j, k in edges:
        x, y, z, u = camera[j]
        a, b, c, v = camera[k]
        if abs(v - u) > BINS / 2:
            if u < v:
                u += BINS
            else:
                v += BINS
        denom = x * c - z * a
        if not denom:
            continue
        pitch = (y * c - z * b) / denom
        roll = (x * b - y * a) / denom
        for q in range(ceil(min(u, v)), ceil(max(u, v))):
            i = q % BINS
            dx, dz = rays[i]
            slope = dx * pitch + dz * roll
            if slope > top[i]:
                top[i] = slope
    assert min(top) > 0
    return [atan(v) * 3240 / pi for v in top]


def verify(data):
    points, edges = mesh()
    errors = []
    for eye, reference in zip(data["views"], data["crest"], strict=True):
        errors.extend(compare(skyline(points, edges, eye), reference))
    return report(errors)


if __name__ == "__main__":
    data = load()
    values = measure(data)
    check(values, json.loads((HERE / "ridge.json").read_bytes()))
    print("Choice", select(values))
    for name in METHODS:
        print(name, values[name])
    print("GLB difference", verify(data))
