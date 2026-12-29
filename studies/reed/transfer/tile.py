"""Project one layer of short feathers onto an existing 128 px atlas slot.
The shared tile changes base color only. Deliberately leave lighting out.
"""

from argparse import ArgumentParser
from copy import deepcopy
from io import BytesIO
from pathlib import Path

import numpy as np
from PIL import Image

from binary import Document, pad
from coverts import scatter, teeth
from plumes import png
from read_glb import GLB


def raster(reader, folder, ss=6):
    ids, tri, color, local = scatter(1)
    lift = ids.height * np.repeat(np.load(folder / "left-guard.npy"), 24)
    tex = teeth()
    # First texel center after padding maps to u=0. Last maps to u=1.
    guide = reader.geometry("Left wing")
    z = np.zeros((128 * ss, 128 * ss))
    j, i = np.mgrid[: len(z), : len(z)]
    uv = ((np.stack([i, j], 2) + 0.5) / ss - 5.5) / 117
    p = (
        ids.interpolate(guide["TEXCOORD_0"][:225] * [1024, 2048] - [896, 1920]) * ss
        - 0.5
    )
    base = guide["COLOR_0"][:225, :3].reshape(9, 25, 3)
    base_y = np.clip(uv[:, :, 1] * 8, 0, 8)
    q = np.minimum(7, base_y.astype(int))
    factor = (base_y - q)[:, :, None]
    buffer = base[q, 0] * (1 - factor) + base[q + 1, 0] * factor
    for vertices in tri:
        a, b, c = p[vertices]
        col, row = np.ceil(np.minimum(np.minimum(a, b), c)).astype(int)
        end, stop = np.floor(np.maximum(np.maximum(a, b), c)).astype(int) + 1
        y, x = np.mgrid[row:stop, col:end]
        if not x.size:
            continue
        bx, by = b - a
        cx, cy = c - a
        det = bx * cy - cx * by
        assert abs(det) > 1e-10
        u = ((x - a[0]) * cy - (y - a[1]) * cx) / det
        v = (bx * (y - a[1]) - by * (x - a[0])) / det
        mask = (u >= 0) & (v >= 0) & (u + v <= 1)
        if not mask.any():
            continue
        y, x = y[mask], x[mask]
        w = np.stack([1 - u[mask] - v[mask], u[mask], v[mask]], 1)
        h = w @ lift[vertices]
        tx, ty = ((w @ local[vertices]) * [512, 768]).astype(int).T
        coating = tex[ty, tx]
        layer = (coating[:, 3] > 0.46) & (h > z[y, x])
        rgb = (w @ color[vertices]) * (0.43 + 0.675 * coating[:, 0, None])
        buffer[y[layer], x[layer]] = rgb[layer]
        z[y[layer], x[layer]] = h[layer]
    linear = buffer.reshape(128, ss, 128, ss, 3).mean((1, 3))
    srgb = np.where(
        linear <= 0.0031308, 12.92 * linear, 1.055 * linear ** (1 / 2.4) - 0.055
    )
    core = np.clip(srgb[5:-5, 5:-5], 0, 1)
    print("Covered", float(np.mean(z[5 * ss : -5 * ss, 5 * ss : -5 * ss] > 0)))
    return np.pad(core, ((5, 5), (5, 5), (0, 0)), mode="edge")


def build(folder, dst, tint=1.0):
    if not 0 < tint <= 1:
        raise ValueError("Choose a linear factor in (0,1]")
    src = folder / "solo.glb"
    asset = GLB(src)
    tile = raster(asset, folder)
    writer = Document()
    writer.g = deepcopy(asset.g)
    writer.g["extras"]["finish"] = "Short coverts, one shared tile"
    data = bytearray(asset.stream)
    for name in ("Left wing", "Right wing"):
        mesh = writer.g["meshes"][asset.nodes[asset.byname[name]]["mesh"]]
        attr = mesh["primitives"][0]["attributes"]
        acc = asset.g["accessors"][attr["COLOR_0"]]
        view = asset.g["bufferViews"][acc["bufferView"]]
        assert acc["type"] == "VEC4" and acc["componentType"] == 5123
        start = view["byteOffset"] + acc.get("byteOffset", 0)
        rgba = np.array([round(65535 * tint)] * 3 + [65535], dtype="<u2")
        data[start : start + 225 * 8] = rgba.tobytes() * 225
    hits = 0
    for mesh in writer.g["meshes"]:
        for prim in mesh["primitives"]:
            if writer.g["materials"][prim["material"]]["name"] != "Plumage":
                continue
            uv = asset.read(prim["attributes"]["TEXCOORD_0"])
            hits += int(((uv[:, 0] >= 7 / 8) & (uv[:, 1] >= 15 / 16)).sum())
    assert hits == 450
    image = next(k for k in writer.g["images"] if k["name"] == "Plumage")
    view = writer.g["bufferViews"][image["bufferView"]]
    offset = view["byteOffset"]
    size = view["byteLength"]
    tex = (
        np.asarray(Image.open(BytesIO(data[offset : offset + size]))).astype(float)
        / 255
    )
    assert np.all(tex[-128:, -128:] == 1)
    tex[-128:, -128:, :3] = tile
    updated = png(tex)
    first = offset + (size + 3) // 4 * 4
    data[offset:first] = pad(updated)
    view["byteLength"] = len(updated)
    for other in writer.g["bufferViews"]:
        if other.get("byteOffset", 0) >= first:
            other["byteOffset"] += len(data) - len(asset.stream)
    writer.binary = data
    writer.write(dst)
    new = GLB(dst)
    for i in range(len(asset.g["accessors"])):
        a, b = asset.read(i), new.read(i)
        if np.array_equal(a, b):
            continue
        assert a.shape == (2995, 4)
        np.testing.assert_array_equal(a[225:], b[225:])
        np.testing.assert_allclose(b[:225], np.tile(rgba / 65535, (225, 1)))
    print("Extra bytes", dst.stat().st_size - src.stat().st_size)
    (folder / "covert-strip.png").write_bytes(png(tile))


if __name__ == "__main__":
    p = ArgumentParser(description=__doc__)
    p.add_argument("folder", type=Path)
    p.add_argument("out", type=Path)
    p.add_argument("--tint", type=float, default=1.0)
    args = p.parse_args()
    build(args.folder, args.out, args.tint)
