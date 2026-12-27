"""One inexpensive non-parallax reflection probe from the intake hall."""

import cv2
import numpy as np
from transit import (
    WORK,
    OUT,
    SKY,
    SUN,
    SUN_POWER,
    geometry,
    EmbreeScene,
    TriangleMesh,
    Image,
)


def render(size=768):
    meta, v, t = geometry()
    gi = np.fromfile(WORK / "gi.bin", "f").reshape(-1, 4)[: len(v), :3]
    mask = np.zeros(len(t), "?")
    rho = v[:, 8:11].copy()
    for r in meta["records"]:
        if r["tex"] == "print" or r["mutable"]:
            continue
        mask[r["index"] : r["index"] + r["m"]] = True
        if r["tex"] == "plain":
            continue
        with Image.open(OUT / (r["tex"] + "-c.webp")) as im:
            gain = np.mean(
                (np.asarray(im, dtype="f") / 255) ** 2.2, axis=(0, 1), dtype="d"
            )
        rho[r["offset"] : r["offset"] + r["n"]] *= gain
    tri = np.ascontiguousarray(t[mask])
    world = np.ascontiguousarray(v[:, :3])
    scene = EmbreeScene()
    _model = TriangleMesh(scene, world, tri)
    row, col = np.indices((size // 2, size), dtype="f")
    a = 2 * np.pi * ((col.ravel() + 0.5) / size - 0.5)
    b = np.pi * (0.5 - (row.ravel() + 0.5) / (size // 2))
    d = np.stack((np.cos(a) * np.cos(b), np.sin(b), np.sin(a) * np.cos(b)), axis=1)
    p = np.array([0.36, 1.736, 8.436], "f")
    hit = scene.run(np.tile(p, (len(d), 1)), d, output=1)
    idx = hit["primID"]
    valid = idx >= 0
    h = tri[idx[valid]]
    u, w = hit["u"][valid], hit["v"][valid]
    weights = np.stack([1 - u - w, u, w], axis=1)
    light = np.einsum("ij,ijk->ik", weights, gi[h])
    pos = p + d[valid] * hit["tfar"][valid, None]
    normal = np.einsum("ij,ijk->ik", weights, v[h, 3:6])
    cos = np.maximum(0, normal @ SUN)
    lit = scene.run(pos + 0.0034 * normal, np.tile(SUN, (len(pos), 1))) < 0
    direct = (cos * lit)[:, None] * SUN_POWER
    colors = rho[h[:, 0]]
    emission = v[h[:, 0], 13:14]
    result = SKY[None, :] * (0.65 + 0.5 * np.maximum(d[:, 1:2], 0))
    result[valid] = colors * (light + direct + emission)
    assert np.isfinite(result).all()
    assert cv2.imwrite(
        str(OUT / "window.hdr"), result.reshape(size // 2, size, 3)[:, :, ::-1]
    )


if __name__ == "__main__":
    render()
