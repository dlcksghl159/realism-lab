"""Bake a world-space distance and occlusion field around the lake's static geometry."""

from hashlib import sha256
import json
from struct import unpack_from
import cv2
import numpy as np
from scipy.ndimage import gaussian_filter, distance_transform_edt
from embreex.rtcore_scene import EmbreeScene
from embreex.mesh_construction import TriangleMesh

from kit import ART, Y, rot
from banks import SHED, ALIGN
from basin import SUN

LEVEL = -1.10
SPAN = 232.0
N = 1536
PITCH = SPAN / N


def mesh(name):
    buf = (ART / (name + ".glb")).read_bytes()
    (length,) = unpack_from("<I", buf, 12)
    scene = json.loads(buf[20 : 20 + length])

    def values(i):
        acc = scene["accessors"][i]
        view = scene["bufferViews"][acc["bufferView"]]
        start = 28 + length + view.get("byteOffset", 0)
        end = start + view["byteLength"]
        assert "byteStride" not in view and not acc.get("byteOffset")
        dtype = {5123: "<u2", 5125: "<u4", 5126: "<f4"}[acc["componentType"]]
        return np.frombuffer(buf[start:end], dtype).reshape(-1, 3)

    for node in scene["nodes"]:
        assert not (set(node) & {"matrix", "translation", "rotation", "scale"})
        (m,) = scene["meshes"][node["mesh"]]["primitives"]
        yield node["name"], values(m["attributes"]["POSITION"]), values(m["indices"])


def shapes():
    for k in ("Islands", "Basin", "Launch", "Beacon", "Station", "Lifeboat"):
        name, p, f = next(mesh(k))
        if k == "Basin":
            f = f[p[f, 1].max(axis=1) > -0.85]
        if k == "Launch":
            p = p + [0, 0, 6]
        if k == "Beacon":
            p = p + [-0.5, 0, -18.0]
        if k in ("Station", "Lifeboat"):
            offset = np.array([0.0, LEVEL, 20.0]) if k == "Lifeboat" else np.zeros(3)
            p = (p + offset) @ ALIGN.T + SHED
        yield k, p, f
    rocks = json.loads((ART / "boulders.json").read_bytes())
    for name, p, f in mesh("Stones"):
        for position in rocks[name]:
            x, y, z, a, b, c, u, v, w = position
            frame = rot(y=b) @ rot(x=a) @ rot(z=c)
            yield name, (p * [u, v, w]) @ frame.T + [x, y, z], f


def cut(edges, verts, ids):
    # Sample exact triangle/water intersections. A pier deck above the water
    # should cast shade without producing a line of foam underneath the roof.
    xyz = verts[ids]
    wet = xyz[:, :, 1] < LEVEL
    selected = wet.any(axis=1) & ~wet.all(axis=1)
    a = xyz[selected]
    if not len(a):
        return
    b = np.roll(a, 1, axis=1)
    k = (a[:, :, 1] < LEVEL) != (b[:, :, 1] < LEVEL)
    a, b = a[k], b[k]
    xz = (a + (b - a) * ((LEVEL - a[:, 1]) / (b[:, 1] - a[:, 1]))[:, None])[:, [0, 2]]
    for x, y in (xz / PITCH + N * 0.5).reshape(-1, 2, 2):
        if np.any(np.maximum(x, y) < 0) or np.any(np.minimum(x, y) >= N):
            continue
        q = np.linspace(x, y, int(np.ceil(np.linalg.norm(y - x) * 2)) + 2)
        q = q[((q >= 0) & (q < N)).all(axis=1)].astype(int)
        edges[q[:, 1], q[:, 0]] = True


def field():
    scene = EmbreeScene()
    keep = []
    xy = np.zeros((N, N), bool)
    for name, p, f in shapes():
        v = np.ascontiguousarray(p, dtype="f")
        t = np.ascontiguousarray(f, dtype="i")
        keep.append((TriangleMesh(scene, v, t), v, t))
        if name != "Basin":
            cut(xy, p, f)
    rim = distance_transform_edt(~xy) * PITCH
    assert xy.sum() > 1000

    # Project sun occlusion onto the water. Blur softly with distance to
    # blockers. The moving decks have a separate analytic term in the shader.
    def trace(origin, vector):
        rays = np.tile(vector.astype("f"), (len(origin), 1))
        return scene.run(origin, rays, query="DISTANCE")

    shadow = np.empty((N, N), "f")
    above = np.empty_like(shadow)
    for start in range(0, N, 48):
        y, x = np.mgrid[start : start + 48, 0:N]
        grid = (
            np.stack(
                [
                    (x + 0.5 - N * 0.5) * PITCH,
                    np.full(x.shape, LEVEL + 0.019),
                    (y + 0.5 - N * 0.5) * PITCH,
                ],
                axis=-1,
            )
            .reshape(-1, 3)
            .astype("f")
        )
        length = trace(grid, SUN)
        shadow[start : start + 48] = np.clip(1.0 - length / 145.0, 0.0, 1.0).reshape(
            48, N
        )
        headroom = trace(grid, Y)
        above[start : start + 48] = np.exp(-np.minimum(headroom, 25.0) * 0.64).reshape(
            48, N
        )
    soft = gaussian_filter(shadow, 1.34)
    wide = gaussian_filter(shadow, 3.61)
    shade = np.maximum(0.92 * soft + 0.08 * wide, gaussian_filter(above, 2.14))
    shade = np.maximum(shade, gaussian_filter(above, 6.2) * 0.62)
    packed = np.stack(
        [np.minimum(1.0, rim / 4.0), shade, gaussian_filter(above, 2.3)], axis=-1
    )
    assert np.isfinite(packed).all()
    return np.rint(np.clip(packed, 0, 1) * 255).astype("u1")


if __name__ == "__main__":
    data = field()
    print(data.shape, data.mean(axis=(0, 1)), sha256(data.tobytes()).hexdigest())
    assert cv2.imwrite(
        str(ART / "tide.png"), data[:, :, ::-1], [cv2.IMWRITE_PNG_COMPRESSION, 9]
    )
