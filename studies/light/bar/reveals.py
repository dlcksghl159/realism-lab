"""Matched display controls. No compositing or retouching between views."""

from pathlib import Path
import argparse
import sys
import bpy
import numpy as np

here = Path(__file__).resolve().parent
sys.path.insert(0, str(here))
from shoot import compose, view
from core import ROOT, reset
from brew import update
from pottery import change_dye, write_pixels
from core import matte
from foam import SIZE
from advect import grid


def banded(tag=True):
    """Re-create the early concentric motif on the same grid as the transported field."""
    x, y = grid(SIZE)
    x, y = 0.926 * x - 0.378 * y, 0.378 * x + 0.926 * y
    r0 = np.hypot(x, y)
    a = np.arctan2(y, x)
    wave = (
        0.038 * np.sin(4 * a + r0 * 3)
        + 0.018 * np.cos(3 * a + r0 * 12)
        + 0.005 * np.sin(14 * a + 6 * r0)
    )
    r = r0 + wave * np.minimum(r0, 0.7)

    def soft(v, w):
        return 0.5 - 0.5 * np.tanh(v / w)

    v = (
        0.48
        + 0.084 * np.cos(4 * a + 21 * r)
        + 0.051 * np.sin(7 * a + 41 * r)
        + 0.048 * np.sin(2 * a + 112 * r)
    )
    v -= 0.28 * soft(0.914 - r0, 0.029)
    v += 0.06 * np.sin(r * 149 + wave * 4)
    v = 0.62 * v - 0.047 + 0.095 * np.sin(42 * r - 2 * a)
    v -= 0.46 * soft(r0 - 0.148, 0.08)
    v += 0.082 * np.random.default_rng(181).standard_normal(x.shape)
    write_pixels(bpy.data.images["Crema"], np.clip(v, 0, 1), tag)


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--device", default="CPU")
    p.add_argument("--dye-only", action="store_true")
    p.add_argument("--probe", action="store_true")
    p.add_argument("--persist", action="store_true")
    p.add_argument("--no-tag", action="store_true")
    a = p.parse_args(sys.argv[sys.argv.index("--") + 1 :])
    s = reset(1536, 160, a.device)
    s.view_settings.exposure = -0.83
    if not a.probe and (a.persist or a.no_tag):
        p.error("Cache controls require --probe")
    s.render.use_persistent_data = a.persist
    s.render.dither_intensity = 0.0
    opt = s.render.image_settings
    opt.file_format = "WEBP"
    opt.quality = 96
    opt.color_mode = "RGB"
    dest = ROOT / "docs" / "media" / "light" / "reveal"
    if a.probe:
        s.render.resolution_x = 768
        s.render.resolution_y = 432
        s.cycles.samples = 24
        key = ("keep" if a.persist else "new") + ("-plain" if a.no_tag else "-tag")
        dest = ROOT / ".local" / "illumination" / "aba" / key
    dest.mkdir(parents=True, exist_ok=True)
    m, root, needle, spout = compose()
    update(m, needle, 0.0)
    change_dye(240)

    def take(name):
        s.render.filepath = str(dest / (name + ".webp"))
        bpy.ops.render.render(write_still=True)
        print("REVEAL", name, flush=True)

    view("drop")
    take("transport")
    banded(not a.no_tag)
    take("bands")
    change_dye(240, not a.no_tag)

    if a.probe:
        take("restored")
        return
    if a.dye_only:
        return
    cam = view("wide")
    take("morning")
    cam.data.dof.use_dof = False
    take("pinhole")
    cam.data.dof.use_dof = True

    # Clay is a construction view. It is not a low-quality or low-cost competitor.
    clay = matte("Form", (0.57, 0.51, 0.423), 0.57)
    protected = {"Clear glass", "Sun on render", "Umber", "Old bottle"}
    for ob in s.objects:
        if ob.type not in {"MESH", "FONT", "CURVE"}:
            continue
        for slot in ob.material_slots:
            original = slot.material
            if not original or original.name in protected or "leaves" in original.name:
                continue
            slot.material = clay
    take("clay")


if __name__ == "__main__":
    main()
