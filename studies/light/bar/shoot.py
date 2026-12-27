"""Render the morning counter or one of the detail views."""

from pathlib import Path
import argparse
import sys

here = Path(__file__).resolve().parent
sys.path[:0] = [str(here), str(here.parents[1] / "cycles"), str(here.parents[1] / "motion")]

import bpy
from core import ROOT, camera, reset, rad
from finish import block, palette, thin_shadow
from chassis import machine
from pottery import service
from counter import breakfast


def compose(*, thin=True):
    m = palette()
    if thin:
        thin_shadow(m.glass)
    block("Counter", (0, 62, -26), (2600, 934, 52), m.wood, 4)
    root, needle, spout = machine(m, (126, 95, 0), rad(-16))
    service(m, root)
    breakfast(m)
    from room import morning, walls, items, street

    walls(m)
    items(m)
    street(m)
    morning()
    from brew import pour

    pour(m, root, spout)
    return m, root, needle, spout


def view(label):
    if label == "wide":
        return camera((-0.053, -1.5, 0.555), (-0.041, 0.019, 0.165), 52, 2.63, (0.06, -0.09, 0.16))
    if label == "plate":
        return camera(
            (-0.103, -0.525, 0.719), (-0.181, -0.161, 0.04), 47, 8.55, (-0.072, -0.181, 0.061)
        )
    if label == "brew":
        return camera(
            (-0.041, -0.477, 0.281), (0.101, -0.018, 0.116), 87, 8.5, (0.099, 0.002, 0.112)
        )
    if label == "drop":
        return camera(
            (-0.012, -0.186, 0.212), (0.099, -0.004, 0.106), 92, 9.3, (0.099, 0.002, 0.104)
        )
    if label == "latte":
        return camera(
            (-0.014, -0.338, 0.369), (-0.076, -0.184, 0.051), 65, 6.4, (-0.06, -0.19, 0.064)
        )
    if label == "dial":
        return camera(
            (-0.097, -0.424, 0.339), (0.09, -0.044, 0.295), 88, 5.6, (0.086, -0.053, 0.295)
        )
    raise ValueError(label)


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--device", default="CPU")
    p.add_argument("--width", type=int, default=1280)
    p.add_argument("--samples", type=int, default=32)
    p.add_argument("--views", nargs="+", default=["wide"])
    p.add_argument("--prefix", default="")
    p.add_argument("--vapor", action="store_true")
    p.add_argument("--dye", type=int, default=264)
    args = p.parse_args(sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else [])
    scene = reset(args.width, args.samples, args.device)
    scene.view_settings.exposure = -0.83
    scene.render.use_persistent_data = True
    m, root, needle, spout = compose()
    from brew import update
    from pottery import change_dye

    update(m, needle, -8 + args.dye / 30)
    change_dye(args.dye)
    if args.vapor:
        from vapor import warm, shift

        warm(m, root)
        shift(m, -8 + args.dye / 30)
    for label in args.views:
        view(label)
        scene.render.filepath = str(
            ROOT / ".local" / "illumination" / "bar" / (args.prefix + label + ".png")
        )
        print("BAR", label, len(scene.objects), flush=True)
        bpy.ops.render.render(write_still=True)


if __name__ == "__main__":
    main()
