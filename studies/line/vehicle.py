"""Read the same quantized surfaces and joint transforms as the browser."""

import json
import struct
import subprocess
from dataclasses import dataclass

import numpy as np
from parts import WORK, HERE
from loom import DTYPE


@dataclass
class Mesh:
    spec: dict
    p: np.ndarray
    t: np.ndarray
    v: np.ndarray

    def pass_through_rig(self, poses, kind="engine"):
        data = dict(poses=poses, spec=self.spec, kind=kind)
        run = subprocess.run(
            ["node", str(HERE / "rig.mjs"), "--pipe"],
            input=json.dumps(data),
            encoding="utf-8",
            capture_output=True,
            check=True,
        )
        return np.asarray(json.loads(run.stdout)).reshape(len(poses), -1, 4, 4).swapaxes(-1, -2)

    def pose(self, transforms):
        if len(transforms) == 1:
            p = self.p.copy()
        else:
            p = np.zeros_like(self.p)
            for i, m in enumerate(transforms[1:]):
                mask = self.v["skin"][:, 0] == i
                p[mask] = self.p[mask] @ m[:3, :3].T + m[:3, 3]
        m = transforms[0]
        return p @ m[:3, :3].T + m[:3, 3]


def read(name):
    raw = (WORK / (name + ".raw")).read_bytes()
    n = struct.unpack_from("<I", raw)[0]
    spec = json.loads(raw[4 : n + 4])
    count = spec["vertexCount"]
    v = np.frombuffer(raw, DTYPE, count, 4 + n)
    assert not np.any(v["skin"][:, 2])
    t = np.frombuffer(raw, "<i4", spec["indexCount"], 4 + n + 24 * count).reshape(-1, 3)
    p = v["p"].astype(float) / spec["pitch"]
    return Mesh(spec, p, t, v)


def straight(x, phase=0):
    return dict(x=x, z=0, station=-462 - phase * 10.5, angle=0)
