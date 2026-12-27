"""Additional passes for a current shadow and a cached residual. Requires Blender."""

import argparse
import json
from math import cos, sin
from pathlib import Path
import sys

import bpy
from mathutils import Vector

HERE = Path(__file__).resolve().parent
sys.path[:0] = [str(HERE), str(HERE.parent)]
from shoot import compose, view
from core import reset, ROOT, aim, rad
from brew import update
from pottery import change_dye
from lighting_grid import SIZES, REGIONS, SETTINGS, record

FOLDER = ROOT / ".local" / "illumination" / "bounce"


def run(args):
    scene = reset(1152, 96, args.device)
    scene.view_settings.exposure = -0.83
    scene.render.use_persistent_data = True
    opt = scene.render.image_settings
    opt.file_format = "OPEN_EXR"
    opt.color_mode = "RGB"
    opt.color_depth = "32"
    opt.exr_codec = "ZIP"
    c = scene.cycles
    c.use_animated_seed = False
    c.sample_clamp_indirect = 0.0
    c.use_denoising = True
    m, root, needle, spout = compose()
    update(m, needle, 0.0)
    change_dye(240)
    scene.camera = view("wide")
    sun = bpy.data.objects["Nine thirty"]
    for kind in args.sizes:
        sun.data.angle = rad(SIZES[kind])
        for group in REGIONS.values():
            for mode, indices in group.items():
                if mode not in args.passes:
                    continue
                for i in indices:
                    if i not in args.indices:
                        continue
                    rec = record(kind, i, mode)
                    c.samples, c.max_bounces, c.seed = SETTINGS[mode]
                    assert (c.samples, c.max_bounces, c.seed) == SETTINGS[mode]
                    a, e = rad(rec["azimuth"]), rad(rec["elevation"])
                    aim(sun, Vector((-cos(a) * cos(e), sin(a) * cos(e), sin(e))), (0.0, 0.0, 0.0))
                    folder = FOLDER / kind / f"{i:02}"
                    folder.mkdir(parents=True, exist_ok=True)
                    image = folder / (mode + ".exr")
                    side = image.with_suffix(".json")
                    data = (json.dumps(rec, indent=2) + "\n").encode()
                    if (
                        args.resume
                        and image.exists()
                        and side.exists()
                        and side.read_bytes() == data
                    ):
                        continue
                    scene.render.filepath = str(image)
                    bpy.ops.render.render(write_still=True)
                    side.write_bytes(data)
                    print("BOUNCE", kind, i, mode, flush=True)


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--device", default="CPU")
    p.add_argument("--sizes", nargs="+", choices=list(SIZES), default=list(SIZES))
    p.add_argument("--passes", nargs="+", choices=list(SETTINGS), default=list(SETTINGS))
    p.add_argument("--indices", nargs="+", choices=range(43), type=int, default=range(43))
    p.add_argument("--resume", action="store_true")
    run(p.parse_args(sys.argv[sys.argv.index("--") + 1 :]))
