"""Pose the original geometry using the matrices read back from the consumer."""

import json

import numpy as np
from bench import WORK
from hero import make
from interchange import meshes, export


for layout in ("World", "Chain"):
    pose = json.loads((WORK / f"{layout}Pose.json").read_bytes())
    s = make(0)
    m = meshes(s)
    for k, (v, t) in m.items():
        init = np.array(s.pivots[k])
        q = np.array(pose[k]).reshape((4, 4)).T
        rot = q[:3, :3]
        moved = q[:3, 3] * 100
        v[:, :3] = (v[:, :3] - init) @ rot.T + moved
        v[:, 3:6] = v[:, 3:6] @ np.linalg.inv(rot)
        s.pivots[k] = moved
    export(s, WORK / f"{layout}Pose.glb", m)
