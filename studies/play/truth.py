"""Static Cycles references. Run in Blender after building the source scene and dye."""

from pathlib import Path
import argparse
import struct
import sys
from math import radians

sys.path.insert(0, str(Path(__file__).resolve().parent))
from angles import poses, OUT
from source import assemble, AXES
import bpy
from core import reset, camera
from mathutils import Vector
from pottery import change_dye


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--part", choices=("dev", "test", "glint"), required=True)
    ap.add_argument("--device", default="CPU")
    ap.add_argument("--resume", action="store_true")
    ap.add_argument("--only", nargs="+")
    args = ap.parse_args(sys.argv[sys.argv.index("--") + 1 :])
    scene = reset(1280, 160, args.device)
    scene.view_settings.exposure = -0.83
    scene.render.use_persistent_data = True
    _, base, _ = assemble()
    bpy.data.objects["Manometer pivot"].rotation_euler.y = radians(-131)
    change_dye(240)
    bpy.context.view_layer.update()
    world = base.matrix_world @ AXES.inverted()
    folder = OUT / args.part / "cycles"
    folder.mkdir(parents=True, exist_ok=True)
    shots = poses(args.part)
    if args.only and not set(args.only).issubset({x["id"] for x in shots}):
        raise ValueError(args.only)
    for seed in [113] if args.part == "dev" else [113, 239]:
        scene.cycles.seed = seed
        for v in shots:
            label = v["id"]
            if args.only and label not in args.only:
                continue
            if seed == 239 and not (label.endswith("-a") or label.startswith("grate-")):
                continue
            left, top, right, bottom = v.get("crop", (0, 0, 1280, 720))
            if "crop" in v:
                r = scene.render
                r.use_border = True
                r.use_crop_to_border = True
                r.border_min_x = (left + 0.01) / 1280
                r.border_max_x = min(1.0, (right + 0.01) / 1280)
                r.border_min_y = (720 - bottom + 0.01) / 720
                r.border_max_y = min(1.0, (720 - top + 0.01) / 720)
            path = folder / f"{label}-{seed}.png"
            if args.resume and path.is_file():
                continue
            eye, aim, focus = [world @ Vector(v[k]) for k in ("eye", "aim", "focus")]
            camera(eye, aim, v["mm"], v["stop"], focus)
            scene.render.filepath = str(folder / f".render-{label}-{seed}.png")
            print("REFERENCE", label, seed, tuple(eye), flush=True)
            bpy.ops.render.render(write_still=True)
            with open(scene.render.filepath, "rb") as stream:
                dims = struct.unpack_from(">II", stream.read(24), 16)
            if dims != (right - left, bottom - top):
                raise ValueError((label, dims, right - left, bottom - top))
            Path(scene.render.filepath).replace(path)


if __name__ == "__main__":
    main()
