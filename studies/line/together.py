"""The same rays, first within a static asset, then across the assembled valley.

Encode both results on receivers with an unused UV stream. No moving wheel,
points blade or vehicle contributes to the stationary scene.
"""

import argparse
import json
import struct
import subprocess

import numpy as np
from embreex.rtcore_scene import EmbreeScene
from embreex.mesh_construction import TriangleMesh
from parts import WORK, HERE, unit
from vehicle import read
from scatter import RECORD
from occlusion import hemisphere

# Model millimetres. The ground sees the broadest context. A small rail
# section uses a shorter radius to retain some of the bounce under a lip.
RECEIVERS = {
    "earth": (22.0, 0.168),
    "rail": (4.31, 0.066),
    "sleepers": (8.7, 0.072),
    "bridges": (12.62, 0.084),
    "tower": (14.0, 0.091),
    "depot": (12.0, 0.085),
    "mill": (12.0, 0.084),
    "market": (9.0, 0.068),
    "fence": (6.0, 0.078),
}


def records(key):
    raw = (WORK / "site/gear" / (key + ".bin")).read_bytes()
    start = 4 + struct.unpack_from("<I", raw)[0]
    sizes = json.loads(raw[4:start])
    for asset, n in sizes.items():
        chunk = np.frombuffer(raw, RECORD, n, start)
        start += n * RECORD.itemsize
        yield asset, chunk
    assert start == len(raw)


def transforms(chunk):
    # The browser decodes instance rotations in YXZ order.
    t = chunk["tilt"] * 0.01
    from scipy.spatial.transform import Rotation

    a = np.column_stack((chunk["theta"] * (2 * np.pi / 65536), t))
    b = Rotation.from_euler("YXZ", a).as_matrix()
    return chunk["p"] * 0.02, b * (chunk["scale"] / 64.0)[:, None, :]


def proxies(key):
    for name, data in records(key):
        if name in {"tuft", "sedge", "grit", "blooms"}:
            continue
        mesh = read(name)
        origins, bases = transforms(data)
        # Use the closed crown cores. A solid rectangle for every cut leaf
        # would remove light in areas that should remain transparent.
        t = mesh.t[mesh.v["albedo"][mesh.t[:, 0], 3] != 17]
        mask, remap = np.unique(t, return_inverse=True)
        p = mesh.p[mask]
        q = (p @ bases.swapaxes(1, 2) + origins[:, None]).reshape(-1, 3)
        faces = remap.reshape(1, -1, 3) + np.arange(len(origins))[:, None, None] * len(p)
        yield q, faces.reshape(-1, 3)


class Assembly:
    def __init__(self, shapes):
        self.scene = EmbreeScene()
        self.models = []
        self.triangles = 0
        for p, t in shapes:
            m = TriangleMesh(self.scene, np.ascontiguousarray(p, "f"), np.ascontiguousarray(t, "i"))
            self.triangles += len(t)
            self.models.append(m)

    def light(self, origin, dirs, reach):
        d = self.scene.run(origin, dirs, query="DISTANCE")
        return 1.0 - 1.0 / (1.0 + np.minimum(d, 100000) / reach) ** 2


def measure(mesh, all_scene, n, reach, bias):
    single = Assembly([(mesh.p, mesh.t)])
    size = len(mesh.p)
    output = np.zeros((size, 2), dtype="f")
    batch = 393216 // n
    for i in range(0, size, batch):
        points = np.ascontiguousarray(mesh.p[i : i + batch], "f")
        normals = unit(mesh.v["n"][i : i + batch].astype("f"))
        assert np.min(np.linalg.norm(normals, axis=1)) > 0.9
        phase = np.remainder(
            np.round(points * 0.693) @ np.array([1.837, 2.616, 0.914], "f"), 2 * np.pi
        )
        dirs = hemisphere(normals, phase, n)
        pos = np.repeat(points + normals * bias, n, axis=0)
        for j, g in enumerate([single, all_scene]):
            pts = g.light(pos, dirs, reach).reshape(-1, n).mean(axis=1)
            output[i : i + batch, j] = pts
    assert np.isfinite(output).all() and output.min() >= 0 and output.max() <= 1
    return output


def save(mesh, key, layers):
    assert not mesh.spec["joints"]
    v = mesh.v.copy()
    mesh.spec["assembled"] = True
    v["uv"][:, 0] = np.rint(layers[:, 0] * 255)
    v["props"][:, 1] = np.rint(layers[:, 1] * 255)
    data = json.dumps(mesh.spec, separators=(",", ":")).encode()
    dst = WORK / (key + ".raw")
    dst.write_bytes(struct.pack("<I", len(data)) + data + v.tobytes() + mesh.t.tobytes())


def bake(suffix, quick=False, subset=()):
    all_parts = {key: read(key + suffix) for key in RECEIVERS}
    shapes = [(m.p, m.t) for m in all_parts.values()]
    case = read("case")
    shapes.append((case.p, case.t))
    for group in ("seeds", "grove"):
        shapes.extend(proxies(group + suffix))
    scene = Assembly(shapes)
    assert set(subset) <= set(RECEIVERS)
    rows = {}
    for name in subset or RECEIVERS:
        key = name + suffix
        mesh = all_parts[name]
        reach, bias = RECEIVERS[name]
        n = (24 if quick else 128 if not suffix else 64) * (2 if name == "earth" else 1)
        a = measure(mesh, scene, n, reach, bias)
        delta = a[:, 0] - a[:, 1]
        row = dict(
            samples=n,
            vertices=len(a),
            local=round(float(a[:, 0].mean()), 6),
            shared=round(float(a[:, 1].mean()), 6),
            loss10=int((delta > 0.1).sum()),
            increase10=int((delta < -0.1).sum()),
        )
        print(key, row, flush=True)
        rows[key] = row
        if not quick:
            save(mesh, key, a)
    if not quick:
        subprocess.run(
            ["node", str(HERE.parent / "court" / "press.mjs"), "--line", *rows], check=True
        )
    return dict(triangles=scene.triangles, assets=rows)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("assets", nargs="*")
    parser.add_argument("--quick", action="store_true", help="Read-only test with fewer samples")
    parser.add_argument("--small", action="store_true")
    parser.add_argument(
        "--write", action="store_true", help="Update report as well as staged models"
    )
    a = parser.parse_args()
    result = bake("-s" if a.small else "", a.quick, a.assets)
    if a.write and not a.assets and not a.quick:
        (HERE / ("together-s.json" if a.small else "together.json")).write_bytes(
            (json.dumps(result, indent=2) + "\n").encode()
        )
