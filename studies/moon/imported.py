"""Import each single-action GLB in Blender and examine the evaluated pose every quarter frame."""

from argparse import Namespace
import gzip
from hashlib import sha256
from itertools import product
import json
from pathlib import Path
import sys

import bpy
from mathutils import Vector

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
WORK = ROOT / ".local/moon"
sys.path.insert(0, str(ROOT / "skills/realism-lab/scripts"))
from clearance import checked_pairs, load_scene, run, sample_times  # noqa: E402


def groups():
    pairs = [dict(label="lids", a=["WingR"], b=["WingL"])]
    for tag in "LR":
        for label, parts in [
            ("body", ["Body"]),
            ("clock", ["Minute", "Hour", "Spring", "Idler", "Escape"]),
            ("post", ["Lift"]),
            ("leg", [k + tag + str(i) for k in ("Femur", "Shin", "Foot") for i in (1, 2, 3)]),
        ]:
            pairs.append(dict(label=label + tag, a=["Wing" + tag], b=parts))
    return pairs


def gltf_mm(v):
    return [round(c * 1000, 6) for c in (v.x, v.z, -v.y)]


def trial(name, d):
    file = WORK / f"{name}{d}.glb"
    scene = load_scene(Namespace(asset=file, fps=60))
    names = sorted(o.name for o in bpy.context.view_layer.objects if o.type == "MESH")
    pairs = checked_pairs(groups(), names)
    marks = []

    def observe(i, graph, meshes):
        if i in (0, 240):
            for k in ("WingL", "WingR"):
                obj = meshes[k].evaluated_get(graph)
                m = obj.matrix_world
                marks.append(
                    dict(
                        sample=i,
                        part=k,
                        pivot=gltf_mm(m.translation),
                        beacon=gltf_mm(m @ Vector((0.01, -0.01, 0.005))),
                    )
                )

    samples = run(scene, pairs, sample_times(0, 60, 241), True, observe)
    summary = {p["label"]: sum(p["label"] in s["hits"] for s in samples) for p in pairs}
    print("IMPORT", file.name, marks[0], marks[-1], summary, flush=True)
    return dict(
        clip=name,
        level=d,
        sha256=sha256(file.read_bytes()).hexdigest(),
        fps=scene.render.fps,
        markers=marks,
        samples=samples,
    )


if __name__ == "__main__":
    output = dict(blender=bpy.app.version_string, pairs=groups(), runs=[])
    for d, name in product(range(3), ["Sweep", "Open", "Ease"]):
        output["runs"].append(trial(name, d))
    raw = (json.dumps(output, separators=(",", ":")) + "\n").encode()
    (HERE / "imported.json.gz").write_bytes(gzip.compress(raw, mtime=0))
