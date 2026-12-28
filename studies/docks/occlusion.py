"""Cosine hemisphere visibility with a finite-distance falloff, in metres."""

import numpy as np
from embreex.rtcore_scene import EmbreeScene
from embreex.mesh_construction import TriangleMesh


def hemisphere(axes, phase, count):
    index = np.arange(count, dtype="f")
    radius = np.sqrt((index + 0.5) / count)
    theta = (np.pi * (3 - np.sqrt(5))) * index + phase[:, None]
    plane = np.zeros_like(axes)
    plane[:, 0] = 1
    plane[np.abs(axes[:, 0]) > 0.88] = [0, 0, 1]
    v = np.cross(axes, plane)
    v /= np.linalg.norm(v, axis=1, keepdims=True)
    u = np.cross(v, axes)
    return (
        axes[:, None, :] * np.sqrt(1 - radius * radius)[None, :, None]
        + v[:, None, :] * (radius * np.sin(theta))[:, :, None]
        + u[:, None, :] * (radius * np.cos(theta))[:, :, None]
    ).reshape(-1, 3)


def bake(v, t, samples, reach=0.26, bias=0.0012):
    scene = EmbreeScene()
    source = np.ascontiguousarray(v[:, :3])
    model = TriangleMesh(scene, source, t)
    step = max(16, 524288 // samples)
    values = np.empty(len(v), "f")
    # Coincident shading normals get the same pattern at UV seams.
    angle = np.remainder(
        np.round(source * 630.0) @ np.array([1.837, 2.616, 0.914], "f"), 2 * np.pi
    )
    for i in range(0, len(v), step):
        part = v[i : i + step]
        normal = part[:, 3:6].copy()
        probes = hemisphere(normal, angle[i : i + step], samples)
        assert probes.dtype == np.float32
        origin = np.repeat(part[:, :3] + normal * bias, samples, axis=0)
        d = scene.run(origin, probes, query="DISTANCE").reshape(-1, samples)
        # Near cavities count most. A distant sky blocker has little effect.
        values[i : i + step] = (
            1.0 - 1.0 / (1.0 + np.minimum(d, 1000) / reach) ** 2
        ).mean(axis=1)
    del model
    assert np.isfinite(values).all() and values.min() >= 0 and values.max() <= 1
    return values
