"""Orthographic inventory buttons rendered from the original interactive set."""

from pathlib import Path
import sys

import bpy

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from atelier import stage, illuminate, settings
import kiln as k
from kiln import core, m
import setting
from fit import settle
import garden
import botanical


def saucer():
    p = [
        (0, 1.5),
        (17, 1.5),
        (18, 0),
        (20, 0),
        (24, 2),
        (29, 4.31),
        (31, 6.96),
        (32, 8.86),
        (32.03, 9.77),
        (31.86, 10.46),
        (31.13, 10.91),
        (30.69, 10.98),
        (30.13, 10.61),
        (30, 9.58),
        (29, 8.06),
        (27.31, 6.51),
        (24.7, 5.06),
        (20.03, 3.49),
        (18, 3.14),
        (0, 3.11),
    ]
    return k.ring(
        "Ink dish",
        p,
        ["midnight", "gold", "patina"],
        sides=160,
        assign=lambda i: 1 if i in [7, 10, 11, 14] else 2 if i in [8, 9] else 0,
    )


def face(name):
    base = saucer()
    if name == "yuja":
        items = [
            botanical.slice_fruit((-4.8, -4, 3), (-0.14, 0.08, -1.2)),
            botanical.slice_fruit((3.67, 4, 7), (0.024, -0.083, -0.12)),
        ]
    elif name == "mint":
        items = [garden.mint((-2.8, -0.9, 4), 0.264, 43, 0.969)]
    else:
        items = [garden.flower((-0.4, 1, 3), (0.064, 0.074, 0.328), 1.35, 248)]
    settle(base, items)


def render(args):
    args.width = 384
    args.set = True
    args.light = 11
    for name in ["yuja", "bloom", "mint"]:
        s = stage(args)
        s.render.resolution_y = s.render.resolution_x
        setting.materials()
        face(name)
        illuminate(args)
        camera = core.camera(m((0, -53, 371)), m((0, 0, 5.2)), 48)
        camera.data.type = "ORTHO"
        camera.data.ortho_scale = 0.066
        s.render.film_transparent = True
        s.render.image_settings.file_format = "WEBP"
        s.render.image_settings.quality = 94
        s.render.image_settings.color_mode = "RGBA"
        s.render.filepath = str(k.ROOT / ("docs/tea/art/pick-" + name + ".webp"))
        bpy.ops.render.render(write_still=True)


if __name__ == "__main__":
    render(settings())
