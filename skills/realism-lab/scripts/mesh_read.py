"""Read the active scene's initial uncompressed, indexed rigid triangle positions. Local data only."""

from __future__ import annotations

import base64
from dataclasses import dataclass
from pathlib import Path
import re
import struct
from urllib.parse import unquote, urlsplit

from gltf_audit import read_document

MAX_BYTES = 256 * 1024**2
MAX_POINTS = 4_000_000
MAX_INDICES = 18_000_000


def positive(value, minimum=1):
    if type(value) is not int or value < minimum:
        raise ValueError("Invalid count, index or byte offset")
    return value


def item(seq, key):
    if not isinstance(seq, list) or positive(key, 0) >= len(seq):
        raise ValueError("Index outside glTF array")
    return seq[key]


def vector(values, count):
    import numpy as np

    if (
        not isinstance(values, (list, tuple))
        or len(values) != count
        or any(type(x) not in (float, int) for x in values)
    ):
        raise ValueError(f"Expected {count} numbers")
    a = np.array(values, dtype=np.float64)
    if not np.isfinite(a).all():
        raise ValueError("Nonfinite geometry or parameter")
    return a


def local_matrix(node):
    import numpy as np

    if "matrix" in node:
        if any(k in node for k in ("translation", "rotation", "scale")):
            raise ValueError("Node has both matrix and TRS")
        matrix = vector(node["matrix"], 16).reshape(4, 4).T
        if not np.array_equal(matrix[3], [0, 0, 0, 1]):
            raise ValueError("Expected an affine transform")
        return matrix
    q = vector(node.get("rotation", [0, 0, 0, 1]), 4)
    norm = np.linalg.norm(q)
    if abs(norm - 1) > 1e-4:
        raise ValueError("Expected a unit quaternion")
    x, y, z, w = q / norm
    rotation = np.array(
        [
            [1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)],
            [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)],
            [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)],
        ]
    )
    result = np.eye(4)
    result[:3, :3] = rotation * vector(node.get("scale", [1, 1, 1]), 3)
    result[:3, 3] = vector(node.get("translation", [0, 0, 0]), 3)
    return result


def sidecar(folder, uri, size):
    if not isinstance(uri, str):
        raise ValueError("Expected a buffer URI")
    if uri.startswith(
        ("data:application/octet-stream;base64,", "data:application/gltf-buffer;base64,")
    ):
        data = base64.b64decode(uri.split(",", 1)[1], validate=True)
        if len(data) != size:
            raise ValueError("Embedded buffer size mismatch")
        return data
    ref = urlsplit(uri)
    name = unquote(ref.path, errors="strict")
    if ref.scheme or ref.netloc or ref.query or ref.fragment or not name.lower().endswith(".bin"):
        raise ValueError("Use a relative .bin file or a self-contained GLB")
    parts = name.split("/")
    if any(
        not re.fullmatch(r"[\w .-]+", part)
        or part in (".", "..")
        or part.endswith((".", " "))
        or Path(part).is_reserved()
        for part in parts
    ):
        raise ValueError("Unexpected local buffer path")
    path = folder.joinpath(*parts)
    if not path.resolve().is_relative_to(folder.resolve()) or not path.is_file():
        raise ValueError("Buffer missing or outside the asset directory")
    if path.stat().st_size != size:
        raise ValueError("External buffer size mismatch")
    return path.read_bytes()


def binary_chunk(path):
    with path.open("rb") as f:
        if f.read(4) != b"glTF":
            raise ValueError("Missing a GLB buffer")
        version, total, n, key = struct.unpack("<III4s", f.read(16))
        if key != b"JSON" or version != 2 or total != path.stat().st_size:
            raise ValueError("Unexpected GLB header")
        f.seek(n, 1)
        size, kind = struct.unpack("<I4s", f.read(8))
        if kind != b"BIN\0" or size > MAX_BYTES or size % 4 or size + f.tell() != total:
            raise ValueError("Expected one complete aligned GLB binary chunk")
        return f.read(size)


def buffers(path, doc):
    out = []
    total = 0
    for i, b in enumerate(doc["buffers"]):
        size = positive(b["byteLength"])
        total += size
        if total > MAX_BYTES:
            raise ValueError("Buffer budget exceeded. Export a smaller inspection model")
        if "uri" in b:
            data = sidecar(path.parent, b["uri"], size)
        elif i == 0:
            data = binary_chunk(path)
            if not 0 <= len(data) - size <= 3:
                raise ValueError("GLB buffer length mismatch")
        else:
            raise ValueError("Only the first buffer can use the binary chunk")
        out.append(memoryview(data)[:size])
    return out


def array(doc, raw, key, position):
    import numpy as np

    a = item(doc["accessors"], key)
    if "sparse" in a or a.get("normalized") or "bufferView" not in a:
        raise ValueError("Export dense, unnormalized geometry")
    view = item(doc["bufferViews"], a["bufferView"])
    if "EXT_meshopt_compression" in view.get("extensions", {}):
        raise ValueError("Decode meshopt geometry before measuring")
    count = positive(a["count"])
    if count > (MAX_POINTS if position else MAX_INDICES):
        raise ValueError("Geometry exceeds the inspection limit")
    if position:
        if a["componentType"] != 5126 or a["type"] != "VEC3":
            raise ValueError("Expected float32 VEC3 positions")
        width, dtype = 3, np.dtype("<f4")
    else:
        if a["componentType"] not in (5121, 5123, 5125) or a["type"] != "SCALAR":
            raise ValueError("Expected unsigned integer indices")
        width = 1
        dtype = np.dtype({5121: "u1", 5123: "<u2", 5125: "<u4"}[a["componentType"]])
    data = item(raw, view["buffer"])
    base = positive(view.get("byteOffset", 0), 0)
    size = positive(view["byteLength"])
    offset = positive(a.get("byteOffset", 0), 0)
    step = positive(view.get("byteStride", width * dtype.itemsize))
    if (
        step < width * dtype.itemsize
        or step > 252
        or (base + offset) % dtype.itemsize
        or step % dtype.itemsize
        or base + size > len(data)
        or offset + (count - 1) * step + width * dtype.itemsize > size
        or ("byteStride" in view and (not position or step % 4))
    ):
        raise ValueError("Accessor exceeds its view or has invalid stride or offset")
    return np.ndarray(
        (count, width),
        dtype=dtype,
        buffer=data,
        offset=base + offset,
        strides=(step, dtype.itemsize),
    )


@dataclass
class Part:
    node: int
    mesh: int
    primitive: int
    ancestors: tuple
    points: object


def load(path, rest=False, *, triangles=False):
    """Return the JSON document and one world-coordinate point array per active primitive."""
    import numpy as np

    path = Path(path)
    doc = read_document(path)
    if doc["asset"]["version"] != "2.0":
        raise ValueError("Expected glTF 2.0")
    if doc.get("animations") and not rest:
        raise ValueError(
            "Animated file. Use --rest-pose to inspect only the initial node transforms"
        )
    if (
        doc.get("skins")
        or doc.get("extensionsRequired")
        and any(
            not k.startswith(("KHR_materials_", "KHR_texture_")) for k in doc["extensionsRequired"]
        )
    ):
        raise ValueError(
            "Use an uncompressed rigid export with no skin or required geometry extension"
        )
    scene = item(doc["scenes"], doc.get("scene", 0))
    if "scene" not in doc and len(doc["scenes"]) != 1:
        raise ValueError("Choose a default scene first")
    raw = buffers(path, doc)
    pending = [(k, np.eye(4), ()) for k in reversed(scene.get("nodes", []))]
    seen = set()
    parts = []
    count = 0
    while pending:
        node_id, parent, trail = pending.pop()
        node = item(doc["nodes"], node_id)
        if node_id in seen or len(trail) >= 256:
            raise ValueError("Scene is cyclic, multiply parented or too deep")
        seen.add(node_id)
        if (
            "skin" in node
            or "weights" in node
            or "EXT_mesh_gpu_instancing" in node.get("extensions", {})
        ):
            raise ValueError("Bake skin, morph targets or instancing into rigid triangles")
        transform = parent @ local_matrix(node)
        trail = (*trail, node_id)
        pending.extend((k, transform, trail) for k in reversed(node.get("children", [])))
        if "mesh" not in node:
            continue
        mesh = item(doc["meshes"], node["mesh"])
        if mesh.get("weights"):
            raise ValueError("Morphing mesh")
        for j, p in enumerate(mesh["primitives"]):
            if (
                p.get("mode", 4) != 4
                or p.get("targets")
                or "KHR_draco_mesh_compression" in p.get("extensions", {})
            ):
                raise ValueError("Use ordinary, uncompressed TRIANGLES without morph targets")
            points = array(doc, raw, p["attributes"]["POSITION"], True)
            if "indices" in p:
                indices = array(doc, raw, p["indices"], False).ravel()
                if indices.size % 3 or indices.max() >= len(points):
                    raise ValueError("Invalid triangle index list")
                if triangles and count + len(indices) > MAX_POINTS:
                    raise ValueError("Too many expanded corners")
                points = points[indices if triangles else np.unique(indices)]
            elif len(points) % 3:
                raise ValueError("Incomplete last triangle")
            count += len(points)
            if count > MAX_POINTS:
                raise ValueError("Too many referenced positions")
            if not np.isfinite(points).all():
                raise ValueError("Nonfinite positions")
            with np.errstate(invalid="ignore", over="ignore"):
                world = points @ transform[:3, :3].T + transform[:3, 3]
            if not np.isfinite(world).all():
                raise ValueError("Nonfinite positions")
            parts.append(Part(node_id, node["mesh"], j, trail, world))
    if not parts:
        raise ValueError("No triangle geometry in the active scene")
    return doc, parts
