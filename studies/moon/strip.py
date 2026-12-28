"""Emit a family of GLBs from the same original motion with synchronized leg tracks."""

import json
import sys
from bench import WORK
from hero import make
from interchange import export, meshes
from bake import samples


def sparse(clip, grid):
    visits = {prefix + k: v for k, v in grid.items() for prefix in ["Femur", "Shin", "Foot"]}
    out = dict(clip, tracks=[])
    for channel in clip["tracks"]:
        k = channel["name"]
        if k not in visits:
            out["tracks"].append(channel)
            continue
        timeline = visits[k]
        track = {"name": k, "seconds": [clip["seconds"][i] for i in timeline]}
        for tag in ("translation", "rotation"):
            track[tag] = [channel[tag][i] for i in timeline]
        out["tracks"].append(track)
    return out


if __name__ == "__main__":
    s = make(0)
    models = meshes(s)
    variable = "--limit" in sys.argv
    dest = WORK / ("limit" if variable else "keys")
    dest.mkdir(exist_ok=True, parents=True)
    samples(s, "strip.mjs", [str(dest)] + (["--limit"] if variable else []))
    for seed in [0, *range(961, 985 if variable else 973)]:
        d = json.loads((dest / f"Set{seed}.json").read_bytes())
        opts = dict(parents=d["parents"], model=models)
        if not seed:
            export(s, WORK / "StaticChain.glb", **opts)
            export(s, WORK / "StaticRoot.glb", model=models)
        for name, grid in {"Full": None, **d["grids"]}.items():
            clip = d["clip"] if not grid else sparse(d["clip"], grid)
            export(s, dest / f"{name}-{seed}.glb", animation=[clip], **opts)
