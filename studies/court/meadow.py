"""Scatter on the actual boulders. Keep creepers off the walking surface."""

import numpy as np
from embreex.rtcore_scene import EmbreeScene
from embreex.mesh_construction import TriangleMesh
from loom import Loom, Y, unit, tau
from grove import Sprays
from outcrops import outcrops, polar, relief, lookup
from terrace import N, AXIS


def rock_bed():
    stones = Loom()
    outcrops(stones)
    p, _, f, _ = [np.concatenate(a) for a in zip(*stones.layers)]
    p = np.array(p * 0.001, dtype="f")
    f = f.astype(np.int32)
    shape = EmbreeScene()
    mesh = TriangleMesh(shape, p, f)
    tri = p[f]
    normal = unit(np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0]))
    normal[normal[:, 1] < 0] *= -1

    def attach(x, z):
        # Only place plants where there is an actual upward-facing ledge.
        # Include the backing mesh in the closure to keep Embree storage alive.
        assert mesh is not None
        q = np.stack([x, np.full_like(x, 12), z], axis=1).astype("f")
        d = np.tile(-Y, (len(x), 1)).astype("f")
        ids = shape.run(q, d)
        dist = shape.run(q, d, query="DISTANCE")
        valid = (ids >= 0) & (dist < 13.7)
        q = q[valid]
        if len(q) == 0:
            return
        q[:, 1] -= dist[valid]
        soil = lookup(relief(), q[:, 0:1], q[:, 2:3]).reshape(-1)
        n = normal[ids[valid]]
        assert np.isfinite(q).all()
        for j in np.flatnonzero((n[:, 1] > 0.54) & (q[:, 1] > soil - 0.006)):
            yield q[j], n[j]

    return attach


def tuft(s, q, n, height, fern, dry):
    rng = s.rng
    key = 10 if fern else 14 if dry else 12
    a = rng.uniform(0.0, tau)
    leaf = rng.uniform(0.77, 1.0, size=3)
    for j in range(rng.integers(4, 9) if fern else rng.integers(2, 5)):
        a += 2.399 + rng.uniform(-0.381, 0.381)
        outward = polar(a, 1)
        side = rng.uniform(0.39, 1.47) if fern else rng.uniform(0.05, 0.487)
        up = 0.79 * Y + 0.21 * n + side * outward
        facing = n * (0.38 if fern else 0.15) - outward
        length = height * rng.uniform(0.673, 1.15)
        start = q - n * min(0.035, length * 0.082)
        s.add(
            key + int(rng.integers(2)),
            start,
            up,
            facing,
            length,
            rng.uniform(0.736, 1.065),
            leaf,
            rng.uniform(0.75, 1.018),
        )


def meadow():
    rng = np.random.default_rng(82076)
    s = Sprays(rng)
    attach = rock_bed()
    patches = 0
    for i in range(465):
        a = rng.uniform(0.0, tau)
        r = rng.uniform(10.0, 17.91)
        if abs(np.sin(a - AXIS)) < 0.132:
            continue
        p = polar(a, r)
        count = rng.integers(6, 21)
        spread = rng.uniform(0.078, 0.421)
        scat = rng.normal(0, spread, size=(2, count))
        fern = rng.random() < 0.267
        dry = rng.random() < 0.425
        h = rng.uniform(0.243, 0.826)
        for q, n in attach(p[0] + scat[0], p[2] + scat[1]):
            tuft(s, q, n, h * rng.uniform(0.593, 1.182), fern, dry)
            patches += 1
    print(patches, "plants on ledges")
    # Small weeds in the joint between the flagstones and balustrade.
    # Each span is straight. Its inner edge is a chord, not a circle.
    for i in range(N):
        if i % 16 in (0, 15) or rng.random() < 0.216:
            continue
        a = AXIS + (i + 0.5) * tau / N
        for _ in range(rng.integers(2, 6)):
            center = rng.uniform(-0.81, 0.81)
            h = 0.067 + rng.random() ** 2 * 0.175
            for off in rng.normal(0, 0.059, size=rng.integers(2, 7)):
                p = polar(a, 9.016) + polar(a + tau / 4, center + off)
                tuft(s, p, Y, h * rng.uniform(0.582, 1.094), False, rng.random() < 0.395)
    print(len(s.items), "sprays")
    s.mesh().save("meadow", pitch=1.47)


if __name__ == "__main__":
    meadow()
