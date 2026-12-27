"""Three close inspections of ink on the panel, side plate and a bottle."""

import argparse
from pathlib import Path
import sys

import bpy
from mathutils import Vector

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from shoot import compose
from core import ROOT, camera, reset, aim
from mount import seat

TARGET = ROOT / "docs" / "media" / "light" / "mount"
TEMP = ROOT / ".local" / "illumination" / "mount"


def test(a):
    s = reset(a.width, a.samples, a.device)
    s.view_settings.exposure = -0.83
    s.render.dither_intensity = 0
    s.render.use_persistent_data = False
    m, root, needle, spout = compose()
    sun = bpy.data.objects["Nine thirty"]
    opt = s.render.image_settings
    opt.file_format = "WEBP"
    opt.quality = 97
    opt.color_mode = "RGB"
    output = TARGET if (a.width, a.samples) == (1152, 128) else TEMP
    output.mkdir(parents=True, exist_ok=True)
    origin = root.matrix_world

    def part(coords):
        return origin @ Vector(coords)

    def axis(coords):
        return origin.to_3x3() @ Vector(coords)

    lighting = Vector((-1.32, -0.214, 0.962)) - Vector((0.0, -0.038, 0.145))
    views = {
        "steam": (part((-0.121, -0.335, 0.369)), part((-0.104, -0.138, 0.325)), 108, 18, lighting),
        "side": (
            part((-0.556, -0.068, 0.35)),
            part((-0.1599, 0.041, 0.293)),
            111,
            25,
            axis((-0.49, -0.37, 1.18)),
        ),
        "bottle": ((0.351, -0.194, 0.092), (0.392, -0.0057, 0.0721), 108, 23, (-0.83, -0.48, 0.97)),
    }
    cams = {
        name: camera(pos, target, lens, stop)
        for name, (pos, target, lens, stop, key) in views.items()
    }
    for state in ("loose", "seated"):
        if state == "seated":
            seat(1, strict=True)
        if a.loose_only and state == "seated":
            continue
        for name, (pos, target, lens, stop, key) in views.items():
            if name not in a.views:
                continue
            s.camera = cams[name]
            aim(sun, Vector(key), Vector((0, 0, 0)))
            s.render.filepath = str(output / (name + "-" + state + ".webp"))
            bpy.ops.render.render(write_still=True)
            print("PRINT", name, state, flush=True)


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--device", default="CPU")
    p.add_argument("--samples", type=int, default=128)
    p.add_argument("--width", type=int, default=1152)
    p.add_argument("--views", nargs="+", default=["steam", "side", "bottle"])
    p.add_argument("--loose-only", action="store_true")
    test(p.parse_args(sys.argv[sys.argv.index("--") + 1 :]))
