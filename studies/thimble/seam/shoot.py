"""Shoot a new sequence or a short proof. Times are zero-based 24 Hz drawings."""
import argparse
import json
import sys
import time
from pathlib import Path

import bpy

sys.dont_write_bytecode = True
HERE = Path(__file__).resolve().parent
sys.path[:0] = [str(HERE), str(HERE.parent / "studio")]

import model
from fluff import dress
from felt import configure, rgb
import cloth
from rig import perform, tuck
import room
from timing import COUNT, TAKES, BRANCH, RETURN, branch, DROP


def options():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out", type=Path, required=True)
    parser.add_argument("--device", default="CPU")
    parser.add_argument("--width", type=int, default=960)
    parser.add_argument("--samples", type=int, default=24)
    parser.add_argument("--density", type=float, default=1)
    parser.add_argument("--aperture", type=float, default=10)
    parser.add_argument("--angle", type=float, default=room.LOOK)
    parser.add_argument("--pitch", type=float, default=9)
    parser.add_argument("--span", type=float, default=room.SPAN)
    parser.add_argument("--ev", type=float, default=0)
    parser.add_argument("--side", action="store_true")
    parser.add_argument("--frames", nargs="+", help="Example A17 B102. Default is the shared cut.")
    return parser.parse_args(sys.argv[sys.argv.index("--")+1:])


def schedule(keys):
    if keys:
        for key in keys:
            t = int(key[1:])
            if key[0] not in TAKES or not 0 <= t < COUNT:
                raise ValueError(key)
            yield key[0], t
    else:
        for k in TAKES:
            for t in range(COUNT):
                if k == 'A' or branch(t, k) == k:
                    yield k, t


def set_up(p):
    scene = configure(13, p.samples, p.device)
    scene.render.use_persistent_data = True
    scene.render.film_transparent = False
    scene.render.image_settings.color_mode = "RGB"
    scene.view_settings.exposure = p.ev
    scene.world.node_tree.nodes.get("Background").inputs["Strength"].default_value = .057
    model.make("full")
    tuck()
    room.palette()
    room.cabinet()
    cloth.pad(drop=DROP)
    fibers = dress(p.density)
    room.lamps()
    if p.side:
        room.lens(scene, p.width, az=0, pitch=0, span=204, focus=(15, 0, 50), side=True)
    else:
        room.lens(scene, p.width, az=p.angle, pitch=p.pitch, span=p.span, aperture=p.aperture)
    return scene, fibers


def main():
    p = options()
    data = dict(blender=bpy.app.version_string, width=p.width, samples=p.samples,
                device=p.device, side=p.side, records=[])
    root = p.out.resolve()
    root.mkdir(parents=True)
    scene, data["fibers"] = set_up(p)
    for k, tick in schedule(p.frames):
        actor = perform(tick, k)
        cloth.update_cloth(tick, actor)
        bpy.context.view_layer.update()
        path = root / f"{k}{tick:03}.png"
        if path.exists():
            raise FileExistsError(path)
        scene.render.filepath = str(path)
        start = time.perf_counter()
        bpy.ops.render.render(write_still=True)
        elapsed = time.perf_counter()-start
        data["records"].append(dict(k=k, t=tick, pose=actor, seconds=elapsed))
        print("Drawing", path.name, round(elapsed, 3), flush=True)
        (root/"timing.json").write_text(json.dumps(data), encoding="utf-8")


if __name__ == "__main__":
    main()
