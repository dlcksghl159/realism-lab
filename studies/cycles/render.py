"""Run in Blender. Invoke with -- --scene desk --mode mapped."""

import argparse
import json
from pathlib import Path
import sys
import time

import bpy

sys.path.insert(0, str(Path(__file__).resolve().parent))
from core import ROOT, reset
import desk
import grove
import street

SCENES = {
    "street": (street.build, ("dry", "uniform", "damp", "pools", "ripples")),
    "grove": (grove.build, ("raw", "opaque", "thin", "excess")),
    "desk": (desk.build, ("flat", "no-metal", "no-normal", "no-rough", "srgb-data", "mapped")),
}
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--scene", choices=SCENES, required=True)
parser.add_argument("--mode", required=True, nargs="+")
parser.add_argument("--width", type=int, default=1600)
parser.add_argument("--samples", type=int, default=64)
parser.add_argument("--device", default="CPU")
parser.add_argument("--out", type=Path, default=ROOT / ".local" / "renders")
args = parser.parse_args(sys.argv[sys.argv.index("--") + 1 :])
args.out.mkdir(exist_ok=True, parents=True)
build, modes = SCENES[args.scene]
for mode in args.mode:
    if mode not in modes:
        parser.error(f"{args.scene} takes {modes}")
    scene = reset(args.width, args.samples, args.device)
    build(mode)
    name = f"{args.scene}-{mode}"
    scene.render.filepath = str((args.out / (name + ".png")).resolve())
    start = time.perf_counter()
    bpy.ops.render.render(write_still=True)
    cam = scene.camera
    rec = dict(
        scene=args.scene,
        mode=mode,
        width=scene.render.resolution_x,
        height=scene.render.resolution_y,
        samples=scene.cycles.samples,
        seed=scene.cycles.seed,
        view=scene.view_settings.view_transform,
        look=scene.view_settings.look,
        exposure=scene.view_settings.exposure,
        engine=scene.render.engine,
        camera=dict(
            location=list(cam.location),
            rotation=list(cam.rotation_euler),
            lens=cam.data.lens,
            dof=cam.data.dof.use_dof,
            fstop=cam.data.dof.aperture_fstop,
            focus=cam.data.dof.focus_distance,
        ),
        lights=[
            dict(
                name=o.name,
                location=list(o.location),
                rotation=list(o.rotation_euler),
                color=list(o.data.color),
                type=o.data.type,
                energy=o.data.energy,
            )
            for o in scene.objects
            if o.type == "LIGHT"
        ],
        version=bpy.app.version_string,
        device=args.device,
    )
    (args.out / (name + ".json")).write_text(json.dumps(rec, indent=2) + "\n", encoding="utf8")
    print("Rendered", name, round(time.perf_counter() - start, 1), "seconds", flush=True)
