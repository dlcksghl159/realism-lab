"""Attach diffuse and visibility samples without changing selected triangle positions."""

from collections import defaultdict
import numpy as np
from geometry import CACHE, read, streams, unit
from gltf import File, MESHES
from pack_light import encode
from planes import uvw


def receiver_uv(mesh, tri, light, atlas, planes):
    data = np.column_stack((mesh, light, np.zeros((len(mesh), 2), dtype="f"))).astype(
        "f"
    )
    if not planes:
        return data, tri
    # Where one mesh spans several projections, split UV edges by triangle.
    span = mesh[tri, :3].astype(float)
    center = span.mean(axis=1)
    face = unit(np.cross(span[:, 1] - span[:, 0], span[:, 2] - span[:, 0]))
    marked = np.full(len(tri), -1, dtype=int)
    for j, p in enumerate(planes):
        q = uvw(center, p)
        if p.get("draped"):
            ok = (face @ p["n"] > 0.16) & (np.abs(q[:, :2] - 0.5).max(axis=1) < 0.506)
        else:
            ok = (
                (face @ p["n"] > 0.982)
                & (np.abs(q[:, 2]) < 0.00023)
                & (np.abs(q[:, :2] - 0.5).max(axis=1) < 0.506)
            )
        assert np.all(marked[ok] == -1)
        marked[ok] = j
    verts = []
    tris = []
    for i in sorted(np.unique(marked)):
        t = tri[marked == i]
        orig, indices = np.unique(t, return_inverse=True)
        v = data[orig].copy()
        if i >= 0:
            patch = planes[i]
            uv = np.clip(uvw(v[:, :3].astype(float), patch)[:, :2], 0, 1)
            v[:, 12] = (patch["x"] + uv[:, 0] * patch["w"]) / atlas["width"]
            v[:, 13] = (patch["y"] + uv[:, 1] * patch["h"]) / atlas["height"]
        verts.append(v)
        tris.append(
            indices.reshape(-1, 3).astype("i") + sum(len(a) for a in verts[:-1])
        )
    assert sum(len(z) for z in tris) == len(tri)
    return np.vstack(verts), np.vstack(tris)


def board_coordinates(item, rec, objects):
    """Use the dominant signed object face of each selected triangle for BOX mapping.

    UV streams used by the mesh selectors stay frozen. Re-split only UV seams here.
    No axis blend is attempted on bevels or smoothly turned surfaces.
    """
    name = rec["material"]
    if name not in objects["boards"]:
        return item
    vertices, tri = item
    frame = np.asarray(objects["objects"][rec["object"]])
    pos = vertices[:, :3] @ frame[:3, :3].T + frame[:3, 3]
    unit_uv = pos / objects["boards"][name] + [0.384, 0.277, 0.729]
    a, b, c = pos[tri].transpose(1, 0, 2)
    normal = np.cross(b - a, c - a)
    axis = np.argmax(abs(normal), axis=1)
    positive = normal[np.arange(len(axis)), axis] > 0
    selector = np.broadcast_to((axis * 2 + positive)[:, None], tri.shape)
    both, inverse = np.unique(
        np.column_stack((tri.ravel(), selector.ravel())), return_inverse=True, axis=0
    )
    keep, side = both.T
    x, y, z = unit_uv[keep].T
    out = vertices[keep].copy()
    out[:, 6] = np.choose(side, [1 - y, y, x, 1 - x, y, 1 - y])
    out[:, 7] = 1 - np.where(side < 4, z, x)
    faces = inverse.reshape(-1, 3)
    assert np.array_equal(out[faces, :6], vertices[tri, :6])
    return out, faces


def arrange():
    objects = read("objects.json")
    raw = np.load(CACHE / "vertex-fill.npy", allow_pickle=False)
    occlusion = np.load(CACHE / "cavity.npy", allow_pickle=False)
    samples = np.column_stack([encode(raw), np.uint8(np.rint(occlusion * 255))])
    atlas = read("contacts.json")
    flat = defaultdict(list)
    for p in atlas["rects"]:
        flat[p["name"]].append(p)
    groups = defaultdict(lambda: defaultdict(list))
    # Merging objects into draws erases their texture frames. Keep a single
    # float index per vertex and a shared transform table for procedural paint.
    frames = {}
    tables = []
    offset = 0
    for rec, v, t in streams("count"):
        keep, ii = np.unique(t, return_inverse=True)
        item = receiver_uv(
            v[keep],
            ii.reshape(-1, 3),
            samples[offset : offset + len(keep)],
            atlas,
            flat[rec["object"]],
        )
        offset += len(keep)
        vertex, tri = board_coordinates(item, rec, objects)
        x = np.array(objects["objects"][rec["object"]])[:3]
        _, origin = MESHES[rec["part"]]
        if origin is not None:
            x[:, 3] += x[:, :3] @ origin
        matrix = x.astype("<f").tobytes()
        if matrix not in frames:
            frames[matrix] = len(tables)
            tables.append(matrix)
        v = np.column_stack([vertex, np.full(len(vertex), frames[matrix], dtype="f")])
        groups[rec["part"]][rec["material"]].append((v, tri))
    assert offset == len(samples) and 0 < len(tables) <= 2048
    gradient = (CACHE / "pigment.bin").read_bytes()
    assert len(gradient) == 36 + 64**3 // 2
    (CACHE / "bake").mkdir(exist_ok=True)
    (CACHE / "bake" / "pigment.bin").write_bytes(gradient + b"".join(tables))
    output = {}
    for role, materials in groups.items():
        reduced = {}
        for key, sets in materials.items():
            vs, ts = [], []
            first = 0
            for v, t in sets:
                ts.append(t + first)
                vs.append(v)
                first += len(v)
            vertices = np.vstack(vs)
            vertices[:, 3:6] = unit(vertices[:, 3:6])
            reduced[key] = (vertices, np.vstack(ts))
        output[role] = reduced
    return output


def main():
    groups = arrange()
    model = File("Bar 05")
    studio = File("Bar 05")
    room = File("Morning Counter")
    for role, data in groups.items():
        if role in ("room", "table", "worktop"):
            room.node(role, data, True)
        else:
            model.node(role, data, True)
            studio.node(role, data, False)
    assert studio.tris == model.tris and model.tris + room.tris == 365257
    model.write(CACHE / "machine.raw.glb")
    room.write(CACHE / "kitchen.raw.glb")
    studio.write(CACHE / "bar-05.raw.glb")


if __name__ == "__main__":
    main()
