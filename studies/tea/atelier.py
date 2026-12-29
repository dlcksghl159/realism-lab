"""Build and inspect the original tea room. Run from Blender 4.5 LTS."""

from pathlib import Path
import argparse
import math
import sys

import bpy

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import kiln as k
import potter
import botanical
import garden
import setting
from kiln import core, m, M, TEMP


def settings():
    parser = argparse.ArgumentParser()
    parser.add_argument("--device", default="OPTIX", choices=["CPU", "CUDA", "OPTIX"])
    parser.add_argument("--label", default="glaze")
    parser.add_argument("--width", type=int, default=1000)
    parser.add_argument("--samples", type=int, default=24)
    parser.add_argument("--light", type=float, default=0)
    parser.add_argument("--view", default="glaze")
    parser.add_argument("--garnish", default="yuja")
    parser.add_argument("--window", action="store_true")
    parser.add_argument("--test", action="store_true")
    parser.add_argument("--repeat", action="store_true")
    parser.add_argument("--pack", action="store_true")
    parser.add_argument("--fit", action="store_true")
    parser.add_argument("--set", action="store_true")
    parser.add_argument("--flat", action="store_true")
    parser.add_argument("--live", action="store_true")
    parser.add_argument("--save", action="store_true")
    parser.add_argument("--skip", action="store_true")
    parser.add_argument("--stop", type=float, default=0)
    return parser.parse_args(
        sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    )


def stage(args):
    k.LIVE = args.live
    k.OMIT = getattr(args, "omit", "none")
    k.SIMPLE = args.flat
    k.GROUP = None
    scene = core.reset(args.width, args.samples, args.device)
    scene.cycles.max_bounces = 10
    scene.cycles.transmission_bounces = 8
    scene.cycles.sample_clamp_indirect = 15
    scene.render.film_transparent = False
    core.sky("artist_workshop", 0.186, 2.18)
    k.setup_materials()
    botanical.citrus_materials()
    if args.set or args.garnish in ("mint", "bloom"):
        garden.materials()
    return scene


def subject(args):
    if args.set:
        return setting.setting(args)
    core.plane("Tea table", (0, 0, 0), 1.2, M["table"], -0.17)
    k.pedestal()
    k.GROUP = k.group("Set", (0, 0, 28.9), -0.02)
    k.cup()
    k.liquor(args.garnish)
    botanical.in_cup(args.garnish)
    garden.infusion(args.garnish)
    k.GROUP = None
    if args.view in ("room", "service", "pot"):
        potter.kettle()


def illuminate(args):
    a = math.radians(args.light)
    x, y = -0.38, 0.19
    core.area(
        "Window",
        (x * math.cos(a) - y * math.sin(a), x * math.sin(a) + y * math.cos(a), 0.35),
        (0, 0, 0.049),
        0.238,
        7.3,
        (1, 0.851, 0.684),
        0.43,
    )
    core.area(
        "Silk", (0.4, -0.25, 0.32), (0, 0, 0.06), 0.35, 1.95, (0.76, 0.86, 1.0), 0.19
    )
    if args.window:
        for i, x0 in enumerate([-0.15, -0.04, 0.055, 0.152]):
            core.area(
                "Paper pane " + str(i),
                (x0, 0.72, 0.405),
                (0, 0, 0.078),
                0.072,
                0.77,
                (1, 0.86, 0.62),
                0.282,
            )


def camera(args):
    eye, target, focal, stop, focus = {
        "spoon": ((186, -288, 300), (147, -24, 4), 58, 14, (139, -31, 6)),
        "bowl": ((-92, -272, 265), (-163, -54, 13), 85, 10, (-164, -52, 13)),
        "counter": ((46, -594, 466), (-44, 14, 52), 52, 10, (0, -14, 76)),
        "still": ((12, -506, 389), (24, 5, 51), 56, 10, (0, -16, 76)),
        "eye": ((-48, -553, 301), (-31, 31, 74), 50, 7.1, (0, -20, 69)),
        "order": ((0, -394, 428), (18, 0, 33), 52, 8.7, (0, -15, 84)),
        "glaze": ((0, -391, 242), (0, 0, 40), 65, 14, (0, -32, 57)),
        "macro": ((100, -164, 293), (0, 0, 68.7), 87, 11, (0, -10, 74)),
        "pot": ((-83, -306, 192), (-131, 88, 83), 49, 14, (-119, 38, 70)),
        "service": ((0, -590, 367), (-51, 19, 66), 56, 9, (0, -26, 68)),
        "room": ((0, -538, 360), (29, 0, 58), 59, 8.0, (0, -21, 79)),
        "edge": ((102, -205, 227), (0, 0, 68), 105, 11, (0, -30, 76)),
        "top": ((38, -100, 427), (0, 0, 41), 75, 10.5, (0, -29, 62)),
        "rim": ((0, -275, 115), (-6, -26, 67), 117, 6.3, (0, -41, 60)),
    }[args.view]
    core.camera(m(eye), m(target), focal, args.stop or stop, m(focus))


def main(args):
    if args.pack:
        args.set = args.live = args.skip = True
        args.garnish, args.flat, args.light = "yuja", False, 19
    scene = stage(args)
    subject(args)
    illuminate(args)
    camera(args)
    folder = TEMP / "render"
    folder.mkdir(parents=True, exist_ok=True)
    scene.render.filepath = str(folder / (args.label + ".png"))
    objects = [o for o in scene.objects if o.type == "MESH"]
    print("ROOM", len(objects), sum(len(o.data.vertices) for o in objects), args)
    if args.fit:
        import fit

        fit.report()
    if args.pack:
        import transfer

        transfer.write()
    if args.save:
        bpy.ops.wm.save_as_mainfile(filepath=str(folder / (args.label + ".blend")))
    if not args.skip:
        bpy.ops.render.render(write_still=True)


if __name__ == "__main__":
    args = settings()
    if args.test or args.repeat:
        import controls

        controls.capture(args, stage, subject, illuminate, camera)
    else:
        main(args)
