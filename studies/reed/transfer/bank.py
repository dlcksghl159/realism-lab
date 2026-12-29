"""Render the empty, defocused studio for the interactive viewer."""

import argparse
from pathlib import Path
import sys
import bpy

sys.path.insert(0, str(Path(__file__).resolve().parent))
from studio import device


def empty():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("path", type=Path)
    p.add_argument("--optix", action="store_true")
    a = p.parse_args(sys.argv[sys.argv.index("--") + 1 :])
    s = bpy.context.scene
    s.frame_set(0)
    for obj in s.objects:
        if obj.type == "MESH":
            obj.hide_render = obj.name not in ("Far bank", "Out of focus · near bank")
    if a.optix:
        device(s)
        s.cycles.denoising_use_gpu = True
    s.camera.data.animation_data_clear()
    s.camera.data.lens = 69
    s.camera.data.dof.aperture_fstop = 1.36
    s.render.resolution_x = 2688
    s.render.resolution_y = 1680
    s.cycles.samples = 128
    s.render.filepath = str(a.path.resolve())
    bpy.ops.render.render(write_still=True)


if __name__ == "__main__":
    empty()
