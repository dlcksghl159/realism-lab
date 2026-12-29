"""Render comparable pairs in the release scene. The four passes share one camera."""

from argparse import ArgumentParser
from pathlib import Path
import sys

import bpy

sys.path.insert(0, str(Path(__file__).resolve().parent))
from studio import device


def main():
    p = ArgumentParser(description=__doc__)
    p.add_argument("folder", type=Path)
    p.add_argument("--optix", action="store_true")
    a = p.parse_args(sys.argv[sys.argv.index("--") + 1 :])
    a.folder.mkdir(exist_ok=True, parents=True)
    s = bpy.context.scene
    if a.optix:
        device(s)
        s.cycles.denoising_use_gpu = True
    s.cycles.samples = 48
    s.cycles.use_adaptive_sampling = False
    s.frame_set(0)
    s.render.use_motion_blur = False
    s.render.use_persistent_data = True

    def shoot(kind, seed=216):
        s.cycles.seed = seed
        for key in ("05", "04", "00"):
            s.camera = next(
                x for x in s.objects if x.type == "CAMERA" and x.name.startswith(key)
            )
            out = a.folder / f"{kind}-{key}.png"
            s.render.filepath = str(out.resolve())
            bpy.ops.render.render(write_still=True)

    shoot("full")
    shoot("repeat", 391)
    for name in ("Tarsi", "Bill"):
        mat = bpy.data.materials[name].node_tree
        shader = next(n for n in mat.nodes if n.type == "BSDF_PRINCIPLED")
        mat.links.remove(shader.inputs["Normal"].links[0])
    shoot("tone")
    for name, value in (("Tarsi", 0.51), ("Bill", 0.35)):
        mat = bpy.data.materials[name].node_tree
        shader = next(n for n in mat.nodes if n.type == "BSDF_PRINCIPLED")
        mat.links.remove(shader.inputs["Roughness"].links[0])
        shader.inputs["Roughness"].default_value = value
        if name == "Tarsi":
            base = next(n for n in mat.nodes if n.type == "VERTEX_COLOR")
            mat.links.new(base.outputs["Color"], shader.inputs["Base Color"])
    shoot("plain")


if __name__ == "__main__":
    main()
