"""Bake cosine-weighted diffuse transport into depot vertices and six-sided courier probes.

Units are relative to a Lambertian white card. A value of 1 in the cache
equals one unit of outgoing diffuse radiance from an ideal white surface.
The sun's first hit stays in the game. This cache stores all other paths.
"""

from pathlib import Path
import argparse
import json
import time
import numpy as np
from embreex.rtcore_scene import EmbreeScene
from embreex.mesh_construction import TriangleMesh
from numba import njit
from PIL import Image

WORK = Path(__file__).resolve().parents[2] / ".local" / "route"
OUT = WORK / "bake"
SUN = np.array([-0.969, 0.695, -0.398], "f")
SUN /= np.linalg.norm(SUN)
SUN_POWER = np.array([4.1, 3.119, 2.114], "f")
SKY = np.array([0.64, 0.868, 1.279], "f")
CENTERS = [[-7.75, 0.275, -18.75], [0.5, 0.535, 0.5], [32, 5, 68]]
DIRECTIONS = np.concatenate((np.eye(3), -np.eye(3))).astype("f")
START = time.monotonic()
CHUNK = 512 * 1024


def log(*args):
    print(f"{time.monotonic() - START:6.1f}s", *args, flush=True)


def geometry():
    meta = json.loads((WORK / "geometry.json").read_bytes())
    data = (WORK / "geometry.bin").read_bytes()
    v = np.empty((meta["vertices"], meta["stride"]), "f")
    t = np.empty((meta["triangles"], 3), "i")
    k = 0
    for r in meta["records"]:
        for key, src, data_type in [("offset", v, "f"), ("index", t, "i")]:
            start = r[key]
            n = r["n"] if key == "offset" else r["m"]
            dest = src[start : start + n]
            dest[:] = np.frombuffer(data, data_type, dest.size, k).reshape(dest.shape)
            k += dest.nbytes
        t[r["index"] : r["index"] + r["m"]] += r["offset"]
    assert k == len(data) and t.min() >= 0 and t.max() < len(v) and np.isfinite(v).all()
    return meta, v, t


def probes():
    origin, spacing, counts = CENTERS
    points = np.indices(tuple(counts), dtype="f").reshape(3, -1).T
    points = points * np.array(spacing, "f") + np.array(origin, "f")
    return np.repeat(points, 6, axis=0), np.tile(DIRECTIONS, (len(points), 1))


def cosine(normals, angles, samples):
    # Equal radial mass, golden-angle rotation with one independent phase per receiver.
    j = np.arange(samples, dtype="f")
    u = np.sqrt((j + 0.5) / samples)
    phi = (np.pi * (3 - np.sqrt(5))) * j + angles[:, None]
    x = normals[:, [2, 1, 0]].copy()
    x[:, 1] = 0
    x[:, 0] *= -1
    x[np.abs(normals[:, 1]) > 0.999] = [1, 0, 0]
    y = np.cross(normals, x)
    y /= np.linalg.norm(y, axis=1, keepdims=True)
    x = np.cross(y, normals)
    return (
        np.sqrt(1 - u * u)[None, :, None] * normals[:, None, :]
        + (np.cos(phi) * u)[:, :, None] * x[:, None, :]
        + (np.sin(phi) * u)[:, :, None] * y[:, None, :]
    ).reshape(-1, 3)


def illuminance(scene, pts, normals, lights):
    lamp = np.zeros((len(pts), 3), "f")
    for x, y, z, radius, power, r, g, b in lights:
        delta = np.array([x, y, z], "f") - pts
        d2 = np.einsum("ij,ij->i", delta, delta)
        co = np.einsum("ij,ij->i", normals, delta)
        use = (co > 0) & (d2 < 180)
        ds = np.sqrt(d2[use])
        direction = delta[use] / np.maximum(ds, 0.001)[:, None]
        # Shadow ray ends at the centre. Radius regularises only the intensity.
        vis = scene.run(pts[use], direction, query="DISTANCE") > ds - 0.025
        lum = (
            co[use]
            * vis
            * (power / np.pi)
            / (np.maximum(ds, 0.01) * (radius * radius + d2[use]))
        )
        lamp[use] += lum[:, None] * np.array([r, g, b], "f")
    return lamp


@njit(cache=True)
def apply(dst, light, tri, idx, weights):
    # Sparse Jacobi matrix with three contributions per hit and none on a miss.
    n, samples = idx.shape
    for i in range(n):
        a = 0.0
        b = 0.0
        c = 0.0
        for j in range(samples):
            f = idx[i, j]
            if f < 0:
                continue
            u = weights[i, j, 0] / 65535.0
            v = weights[i, j, 1] / 65535.0
            t = tri[f]
            for q in range(3):
                w = 1 - u - v if q == 0 else u if q == 1 else v
                vertex = t[q]
                a += w * light[vertex, 0]
                b += w * light[vertex, 1]
                c += w * light[vertex, 2]
        dst[i, 0] = a / samples
        dst[i, 1] = b / samples
        dst[i, 2] = c / samples


def bake(samples, bounces, seed=72661, *, direction=SUN, name="gi"):
    direction = np.asarray(direction, dtype="f")
    direction = direction / np.linalg.norm(direction)
    meta, v, t = geometry()
    mask = np.zeros(len(t), "?")
    rho = v[:, 8:11].copy()
    static = np.ones(len(v), "?")
    texture_gain = {}
    # Printed alpha cutouts receive light but do not occlude their backing panels.
    for rec in meta["records"]:
        sl = slice(rec["offset"], rec["offset"] + rec["n"])
        if rec["mutable"]:
            static[sl] = False
            continue
        tex = rec["tex"]
        if tex == "print":
            continue
        mask[rec["index"] : rec["index"] + rec["m"]] = True
        if tex != "plain":
            if tex not in texture_gain:
                with Image.open(OUT / (tex + "-c.webp")) as im:
                    data = np.asarray(im, dtype="f") / 255
                    texture_gain[tex] = np.mean(
                        np.power(data, 2.2), axis=(0, 1), dtype="d"
                    ).astype("f")
            rho[sl] *= texture_gain[tex]
    # Approximate diffuse component plus a weak, desaturated metal return.
    rho *= 1 - 0.81 * v[:, 12:13]
    rho = np.minimum(rho, 0.92)
    emission = v[:, 8:11] * v[:, 13:14]
    tris = np.ascontiguousarray(t[mask])
    src = np.ascontiguousarray(v[:, :3])
    scene = EmbreeScene()
    _model = TriangleMesh(scene, src, tris)  # Keep Embree buffers alive through all bounces.
    probe, norm = probes()
    receivers = np.concatenate([np.flatnonzero(static), len(v) + np.arange(len(probe))])
    normal = np.concatenate([v[static, 3:6], norm])
    pts = np.concatenate([v[static, :3] + 0.0034 * v[static, 3:6], probe])
    n = len(pts)
    log("receivers", n, "triangles", len(tris), "samples", samples)
    assert (
        np.isfinite(pts).all()
        and np.max(np.abs(np.linalg.norm(normal, axis=1) - 1)) < 0.0001
    )
    local = illuminance(scene, pts, normal, meta["emitters"])
    log("fixture mean", local.mean(axis=0))
    hit_ids = np.empty((n, samples), dtype="i")
    weights = np.empty((n, samples, 2), dtype=np.uint16)
    ao = np.empty(n, "f")
    phase = np.random.default_rng(seed).uniform(-np.pi, np.pi, n).astype("f")
    size = max(4, CHUNK // samples)
    for k in range(0, n, size):
        sl = slice(k, k + size)
        ray = cosine(normal[sl], phase[sl], samples)
        assert np.isfinite(ray).all()
        eye = np.repeat(pts[sl], samples, axis=0)
        hit = scene.run(eye, ray, output=1)
        idx = hit["primID"]
        dist = hit["tfar"]
        hit_ids[sl] = idx.reshape(-1, samples)
        for i, field in enumerate(["u", "v"]):
            weights[sl, :, i] = np.rint(np.clip(hit[field], 0, 1) * 65535).reshape(
                -1, samples
            )
        ao[sl] = np.clip(dist * 1.85, 0, 1).reshape(-1, samples).mean(axis=1)
        sky = (idx < 0) * (0.66 + 0.42 * np.maximum(ray[:, 1], 0))
        local[sl] += sky.reshape(-1, samples).mean(axis=1)[:, None] * SKY
        if k % (size * 12) == 0:
            log("visibility", k, "/", n)
    # First bounce finds the actual sunlit point, even on long polygonal faces.
    col = rho[tris].mean(axis=1)
    out = local.copy()
    log("daylight")
    for k in range(0, n, size):
        sl = slice(k, k + size)
        ray = cosine(normal[sl], phase[sl], samples)
        assert np.isfinite(ray).all()
        eye = np.repeat(pts[sl], samples, axis=0)
        hit = scene.run(eye, ray, output=1)
        idx = hit["primID"]
        ng = hit["Ng"]
        ng /= np.maximum(1e-15, np.linalg.norm(ng, axis=1, keepdims=True))
        cos = np.einsum("ij,j->i", ng, direction)
        use = (idx >= 0) & (cos > 0) & (np.einsum("ij,ij->i", ray, ng) < 0)
        xyz = eye[use] + ray[use] * hit["tfar"][use, None] + 0.0026 * ng[use]
        if not np.any(use):
            continue
        lit = scene.run(xyz, np.tile(direction, (len(xyz), 1))) < 0
        energy = np.zeros_like(ray)
        energy[use] = col[idx[use]] * (cos[use] * lit)[:, None] * SUN_POWER
        out[sl] += energy.reshape(-1, samples, 3).mean(axis=1)
        if k % (size * 12) == 0:
            log("sun", k, "/", n)
    # Propagate skylight, all later sunlight, and visible luminous geometry.
    delta = out.copy()
    rad = np.zeros_like(rho)
    for i in range(bounces):
        rad[static] = rho[static] * delta[: static.sum()]
        if i == 0:
            rad += emission
        apply(delta, rad, tris, hit_ids, weights)
        out += delta
        log("bounce", i + 1, delta.mean(axis=0), out.mean(axis=0))
    assert np.isfinite(out).all() and out.min() >= -1e-5
    data = np.zeros((len(v) + len(probe), 4), "f")
    data[receivers, :3] = out
    data[receivers, 3] = ao
    data[: len(v)][~static, 3] = 1.0
    log("static p5/50/95", np.percentile(out[: static.sum()], [5, 50, 95], axis=0))
    data.tofile(WORK / f"{name}.bin")
    info = dict(
        sun=direction.tolist(),
        key=SUN_POWER.tolist(),
        sky=SKY.tolist(),
        probes=CENTERS,
        samples=samples,
        bounces=bounces,
        seed=seed,
        count=len(v),
    )
    (WORK / f"{name}.json").write_text(json.dumps(info, indent=2), encoding="utf8")
    log("done")


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("--samples", type=int, default=128)
    p.add_argument("--bounces", type=int, default=4)
    p.add_argument("--seed", type=int, default=72661)
    p.add_argument(
        "--name", choices=["gi", "standard", "gi32", "gi128", "gi512"], default="gi"
    )
    args = p.parse_args()
    bake(args.samples, args.bounces, args.seed, name=args.name)
