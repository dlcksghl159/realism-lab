"""Build a 24-view surface bank first, then compare it with held-out dense projections."""

import argparse
from gzip import compress, decompress
from hashlib import sha256
import json
import struct
import sys

import numpy as np
from embreex.rtcore_scene import EmbreeScene
from embreex.mesh_construction import TriangleMesh

from screen import ART, ROOT, HERE, ACTORS, FIT, TEST, axes, closest, code, LEVELS, GRID

LIB = ROOT / "skills/realism-lab/scripts"
sys.path.insert(0, str(LIB))
from sight import samples


def mesh(name):
    """Read just these single-primitive, identity-node assets at their rest vertices."""
    raw = (ART / f"{name}.glb").read_bytes()
    assert raw[:4] == b"glTF" and len(raw) == struct.unpack_from("<I", raw, 8)[0]
    n = struct.unpack_from("<I", raw, 12)[0]
    data = json.loads(raw[20 : 20 + n])
    assert len(data["meshes"]) == 1 and len(data["meshes"][0]["primitives"]) == 1
    item = data["meshes"][0]["primitives"][0]
    assert item.get("mode", 4) == 4

    def block(i, width):
        a = data["accessors"][i]
        view = data["bufferViews"][a["bufferView"]]
        assert "byteStride" not in view and "sparse" not in a
        start = 28 + n + view.get("byteOffset", 0) + a.get("byteOffset", 0)
        dtype = {5126: "<f4", 5123: "<u2", 5125: "<u4"}[a["componentType"]]
        return np.frombuffer(raw, dtype, a["count"] * width, start).reshape(-1, 3)

    return block(item["attributes"]["POSITION"], 3).copy(), block(
        item["indices"], 1
    ).astype(np.int32)


class Target:
    def __init__(self, name):
        vertices, faces = mesh(name)
        self.scene = EmbreeScene()
        self.model = TriangleMesh(self.scene, vertices, faces)
        self.v = vertices.astype(np.float64)
        self.size = np.ptp(self.v, axis=0)
        self.centre = self.v.min(axis=0) + self.size * 0.5
        self.diameter = np.linalg.norm(self.size)
        self.chest = self.centre + [0, 0.18 * self.size[1], 0]
        self.spine = self.centre + np.outer(
            (np.arange(9) - 4) / 9, [0, self.size[1], 0]
        )

    def view(self, yaw, tilt, d):
        self.frame = np.array(axes(yaw, tilt))
        self.eye = self.centre - self.frame[2] * (d * self.diameter)
        projected = self.xy(self.v)
        self.low = projected.min(axis=0)
        self.scale = np.ptp(projected, axis=0)
        return self

    def xy(self, pts):
        camera = (np.atleast_2d(pts) - self.eye) @ self.frame.T
        assert (camera[:, 2] > 0).all()
        return camera[:, :2] / camera[:, 2:]

    def project(self, pts):
        return (self.xy(pts) - self.low) / self.scale

    def shoot(self, n, positions=False):
        t = (np.arange(n) + 0.5) / n
        u, v = np.meshgrid(t, t)
        directions = (
            np.stack(
                (
                    u * self.scale[0] + self.low[0],
                    v * self.scale[1] + self.low[1],
                    np.ones_like(u),
                ),
                axis=-1,
            )
            @ self.frame
        )
        rays = np.ascontiguousarray(directions.reshape(-1, 3), np.float32)
        rays /= np.linalg.norm(rays, axis=1, keepdims=True)
        origins = (
            np.broadcast_to(self.eye, rays.shape).astype(np.float32).copy(order="C")
        )
        depth = self.scene.run(origins, rays, query="DISTANCE")
        hit = depth < 1e20
        assert (depth[hit] > 0).all()
        mask = hit.reshape(n, n)
        xyz = None
        if positions:
            xyz = np.zeros_like(origins)
            xyz[hit] = origins[hit] + depth[hit, None] * rays[hit]
            xyz = xyz.reshape(n, n, 3)
        return mask, xyz


def counts(uv):
    u, v = np.array(uv).T
    rails = (4 * u + 0.137) % 1
    lattice = np.maximum(rails, (3 * v + 0.37) % 1)
    result = []
    for values in [u, v, 0.6 * u + 0.4 * v, abs(2 * u - 1), rails, lattice]:
        first = np.searchsorted(LEVELS, values, side="right")
        bins = np.bincount(first, minlength=len(LEVELS) + 1)
        result.append(np.cumsum(bins)[:-1].tolist())
    return result


def occupied(mask):
    v, u = np.nonzero(mask)
    return np.stack(((u + 0.5) / mask.shape[1], (v + 0.5) / mask.shape[0]), axis=1)


def fit():
    bank = {}
    for name in ACTORS:
        actor = Target(name)
        target = bank[name] = {}
        for yaw, tilt, d in FIT:
            mask, local = actor.view(yaw, tilt, d).shoot(256, True)
            target[code(yaw, tilt)] = [p["point"] for p in samples(mask, local)]
        print("Fit", name, len(target), flush=True)
    return (json.dumps(bank, sort_keys=True, separators=(",", ":")) + "\n").encode()


def render(data):
    bank = json.loads(data)
    capture = {"bank": sha256(data).hexdigest(), "subjects": {}}
    for name in ACTORS:
        actor = Target(name)
        records = capture["subjects"][name] = []
        for yaw, tilt, d in FIT + TEST:
            actor.view(yaw, tilt, d)
            mask, local = actor.shoot(256, True)
            picks = [p["point"] for p in samples(mask, local)]
            uv = occupied(mask)
            key = code(*closest(yaw, tilt))
            tests = [
                actor.project(actor.chest),
                actor.project(actor.spine),
                GRID,
                actor.project(bank[name][code(0, 10)]),
                actor.project(bank[name][key]),
                actor.project(picks),
            ]
            view = {
                "camera": [yaw, tilt, d],
                "key": key,
                "points": [np.array(p).tolist() for p in tests],
                "size": len(uv),
                "reference": counts(uv),
                "predictions": [counts(p) for p in tests],
            }
            if d != 2.5:
                high = occupied(actor.shoot(512)[0])
                view.update(large=len(high), check=counts(high))
            records.append(view)
        print("Cameras", name, len(records), flush=True)
    return (json.dumps(capture, separators=(",", ":"), sort_keys=True) + "\n").encode()


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("stage", choices=["fit", "test"])
    cli.add_argument("--write", action="store_true")
    args = cli.parse_args()
    bank = HERE / "sight-bank.json"
    if args.stage == "fit":
        data = fit()
        if args.write:
            bank.write_bytes(data)
        assert bank.read_bytes() == data
    else:
        data = render(bank.read_bytes())
        path = HERE / "sight-views.json.gz"
        if args.write:
            path.write_bytes(compress(data, mtime=0))
        assert decompress(path.read_bytes()) == data
    print(sha256(data).hexdigest(), len(data))


if __name__ == "__main__":
    main()
