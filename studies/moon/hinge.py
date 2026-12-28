"""Finite edge witnesses for the two rigid parts of a moving joint."""

import json
from itertools import product
import numpy as np
from embreex.rtcore_scene import EmbreeScene
from embreex.mesh_construction import TriangleMesh

from bench import HERE, Y, Bench, norm, rot
from casework import covers
from limbs import build_legs

EPS = 1e-5


class Shape:
    def __init__(self, s, names):
        self.scene = EmbreeScene()
        self.meshes = []
        edges = []
        for part in names:
            v, t = s.merge(part)
            p = np.ascontiguousarray(v[:, :3])
            self.meshes.append(TriangleMesh(self.scene, p, t))
            pairs = np.concatenate((t[:, [0, 1]], t[:, [1, 2]], t[:, [2, 0]]))
            edges.append(p[np.unique(np.sort(pairs, axis=1), axis=0)])
        points = np.concatenate(edges)
        self.start = points[:, 0].copy()
        span = points[:, 1] - self.start
        self.length = np.linalg.norm(span, axis=1)
        self.unit = norm(span)
        self.lower = points.min(axis=(0, 1))
        self.upper = points.max(axis=(0, 1))

    def cast(self, other, R, t):
        p = np.float32(self.start @ R.T + t)
        unit = np.float32(self.unit @ R.T)
        # Cheap broad phase. Preserve all segments whose bounds touch the target box.
        end = p + unit * self.length[:, None]
        keep = (np.minimum(p, end) <= other.upper + EPS).all(axis=1) & (
            np.maximum(p, end) >= other.lower - EPS
        ).all(axis=1)
        if not keep.any():
            return 0
        start, heading = p[keep], unit[keep]
        dist = other.scene.run(start + EPS * heading, heading, query="DISTANCE")
        return int(((dist > 0) & (dist < self.length[keep] - 2 * EPS)).sum())


def hinge(side, pivot, f, lift):
    angle = f if not lift else max(0.0, (f - 0.36) / 0.64)
    R = rot(y=np.deg2rad(side * 48 * angle)) @ rot(z=np.deg2rad(side * 32 * angle))
    return R, pivot - R @ pivot + Y * lift * min(1.0, f / 0.36)


def counts(s, wide):
    hits = []
    for sign, tag in [(-1, "L"), (1, "R")]:
        name = "Wing" + tag
        wing = Shape(s, [name])
        legs = [
            Shape(s, [k + tag + str(i + 1) for k in ["Femur", "Shin", "Foot"]])
            for i in range(3)
        ]
        for lift in [0, 0.72, 1.15]:
            out = []
            for j in range(61):
                r, t = hinge(sign, np.array(s.pivots[name]), j / 60, lift)
                out.append(
                    [[leg.cast(wing, r.T, -r.T @ t), wing.cast(leg, r, t)] for leg in legs]
                )
            hits.append(dict(level=s.detail, wide=wide, lift=lift, side=tag, hits=out))
            print(
                s.detail,
                wide,
                tag,
                lift,
                [int(x) for x in np.sum(np.any(out, axis=2), axis=0)],
                flush=True,
            )
    return hits


def main():
    bag = []
    for d, wide in product(range(3), (False, True)):
        s = Bench("Body", d)
        covers(s)
        build_legs(s, wide)
        bag += counts(s, wide)
    (HERE / "hinge-runs.json").write_bytes(
        (json.dumps(bag, separators=(",", ":")) + "\n").encode()
    )


if __name__ == "__main__":
    main()
