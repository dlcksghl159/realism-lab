"""Finite-reach ambient visibility and two independent extended sources, in centimetres."""

import numpy as np
import cv2
from PIL import Image
from embreex.rtcore_scene import EmbreeScene
from embreex.mesh_construction import TriangleMesh

from vault import flatten, BAKE
from bench import X, Y, Z, norm
from occlusion import hemisphere

KEY = np.array([-17.0, 28.0, 10.0], "f")
SUN = norm(np.array([0.49, 0.87, -0.82], "f"))
SOFT = 4.8
DUSK = 0.115


def visibility(scene, values, n, plane=False):
    out = []
    offsets = np.arange(n, dtype="f")
    radius = np.sqrt((offsets + 0.5) / n)
    t = offsets * np.pi * (3 - np.sqrt(5))
    dirs = np.stack([radius * np.cos(t), radius * np.sin(t)], 1).astype("f")
    for i in range(0, len(values), max(256, 262144 // n)):
        v = values[i : i + max(256, 262144 // n)]
        normal = v[:, 3:6].copy()
        start = v[:, :3] + normal * (0.018 if plane else 0.0075)
        pt = np.repeat(start, n, axis=0)

        def trace(rays):
            rays = np.ascontiguousarray(rays, dtype="f").reshape(-1, 3)
            return scene.run(pt, rays, query="DISTANCE").reshape(-1, n)

        phase = np.remainder(np.round(start * 71.0) @ np.array([0.293, 1.919, 1.381], "f"), 2 * np.pi)
        hit = trace(hemisphere(normal, phase, n))
        reach = 3.7 if plane else 1.42
        ao = (1.0 - (1.0 + np.minimum(hit, 200.0) / reach) ** -1.69).mean(axis=1)
        if plane:
            ao = 0.024 + 0.976 * ao**2.8
        else:
            ao = 0.06 + 0.94 * ao**1.29
        to = KEY[None, :] - start
        axis = norm(to)
        u = norm(np.cross(axis, Z.astype("f")))
        w = norm(np.cross(u, axis))
        target = to[:, None, :] + SOFT * (
            u[:, None, :] * dirs[None, :, 0:1] + w[:, None, :] * dirs[None, :, 1:2]
        )
        dist = np.linalg.norm(target, axis=2)
        key = (trace(target / dist[:, :, None]) >= dist).mean(axis=1)
        a = norm(np.cross(SUN, Y))
        b = np.cross(a, SUN)
        spread = norm(SUN[None, :] + DUSK * (a * dirs[:, 0:1] + b * dirs[:, 1:2]))
        sun = (trace(np.broadcast_to(spread, (len(v), n, 3))) > 175.0).mean(axis=1)
        out.append(np.column_stack([ao, np.ones(len(v)), key, sun]).astype("f"))
    return np.concatenate(out)


def field(scene, w, samples):
    h = w * 17 // 24
    x = ((np.arange(w) + 0.5) / w - 0.5) * 96
    z = ((np.arange(h) + 0.5) / h - 0.5) * 68
    a, b = np.meshgrid(x, z)
    probes = np.zeros((a.size, 6), "f")
    probes[:, 0] = a.ravel()
    probes[:, 2] = b.ravel()
    probes[:, 4] = 1
    q = visibility(scene, probes, samples, True).reshape(h, w, 4)
    color = q[:, :, [0, 2, 3]].copy()
    # Smooth sampling noise, but never across a multi-centimetre radius.
    img = cv2.GaussianBlur(color, (5, 5), w * 0.00126 + 0.18)
    save = Image.fromarray(np.rint(img.clip(0.0, 1.0) * 255.0).astype("B"))
    save.save(BAKE / "occlusion.webp", lossless=True, method=4)
    print("Baked floor", w, h, (BAKE / "occlusion.webp").stat().st_size, flush=True)


def shade(model, n, floor=True):
    v, t, ranges = flatten(model)
    scene = EmbreeScene()
    mesh = TriangleMesh(scene, np.ascontiguousarray(v[:, :3]), t)
    data = visibility(scene, v, n)
    if floor:
        # The floor is shaded without the rotating bodies. The GPU supplies
        # only the missing light from turn.py after sampling the static field.
        static = {k: b for k, b in model.items() if not k.startswith("Warden")}
        p, ids, _ = flatten(static)
        fixed = EmbreeScene()
        stationary = TriangleMesh(fixed, np.ascontiguousarray(p[:, :3]), ids)
        BAKE.mkdir(exist_ok=True, parents=True)
        field(fixed, 384 if n < 10 else 768 if n < 40 else 1536, n)
        del stationary
    del mesh
    return {k: data[r] for k, r in ranges.items()}
