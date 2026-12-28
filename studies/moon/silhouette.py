"""Support vertices for each rigid part. Extrema along a plane survive a convex hull."""

import json
import gzip
import sys

import numpy as np
from scipy.spatial import ConvexHull
from bench import HERE, Y, norm
from hero import make
from limbs import knee_at_rest


def hull(p):
    return p[ConvexHull(p).vertices]


def main():
    model = make(2)
    rig = json.loads((HERE / "rig.json").read_bytes())
    assert rig == model.sockets["legs"]
    moved = set()
    leg_data = []
    for leg in rig:
        name = leg["name"]
        start, foot = np.array(leg["hip"]), np.array(leg["foot"])
        knee = knee_at_rest(leg)
        side = norm(np.cross(foot - start, Y))
        parts = {}
        for part, a, b in (("Femur", start, knee), ("Shin", knee, foot), ("Foot", foot, None)):
            key = part + name
            moved.add(key)
            v = model.merge(key)[0][:, :3].astype("d") - a
            if b is None:
                parts[part] = hull(v[:, [0, 2]]).tolist()
            else:
                axis = norm(b - a)
                basis = np.stack((np.cross(axis, side), axis, side), axis=1)
                local = v @ basis
                assert np.max(np.abs(local @ basis.T - v)) < 1e-10
                parts[part] = hull(local).tolist()
        leg_data.append(parts)
    rigid = {}
    for name in model.groups:
        if name not in moved:
            vertices = model.merge(name)[0][:, [0, 2]].astype("d")
            rigid[name] = hull(vertices).tolist()
    out = HERE / "hulls.json.gz"
    records = (
        json.dumps(dict(legs=leg_data, fixed=rigid), separators=(",", ":")) + "\n"
    ).encode()
    if "--write" in sys.argv:
        out.write_bytes(gzip.compress(records, mtime=0))
    assert records == gzip.decompress(out.read_bytes())
    print(
        [len(g) for g in leg_data[0].values()],
        sum(map(len, rigid.values())),
        out.stat().st_size,
    )


if __name__ == "__main__":
    main()
