"""Produce display previews from the linear-light window captures. Blender with AgX."""

import json
from pathlib import Path
import sys

import bpy
import numpy as np

here = Path(__file__).resolve().parent
sys.path.insert(0, str(here))
from shoot import ROOT, reset

DATA = ROOT / ".local" / "illumination" / "window"
DEST = ROOT / "docs" / "media" / "light" / "window"
SCORES = here.parent / "snapshot"


def linear(path, side):
    im = bpy.data.images.load(str(path), check_existing=False)
    assert im.colorspace_settings.name == "Linear Rec.709" and tuple(im.size) == side
    pixels = np.empty(side[1] * side[0] * 4, dtype=np.float32)
    im.pixels.foreach_get(pixels)
    bpy.data.images.remove(im)
    assert np.isfinite(pixels).all() and (pixels[3::4] == 1).all()
    return np.maximum(pixels, 0.0)


def main():
    s = reset(1152, 1, "CPU")
    s.view_settings.exposure = -0.83
    s.render.dither_intensity = 0.0
    opt = s.render.image_settings
    opt.file_format = "WEBP"
    opt.color_mode = "RGB"
    opt.quality = 94
    DEST.mkdir(parents=True, exist_ok=True)
    for kind in ("sharp", "broad"):
        scores = json.loads((SCORES / f"window-{kind}.json").read_bytes())
        folder = DATA / kind
        asset = DEST / kind
        asset.mkdir(exist_ok=True)
        full = bpy.data.images.new("Display", 1152, 648, alpha=False, float_buffer=True)
        probe = bpy.data.images.new("Meter", 192, 192, alpha=False, float_buffer=True)

        def write(image, data, name):
            image.pixels.foreach_set(data)
            image.update()
            image.save_render(str(asset / (name + ".webp")), scene=s)

        plates = []
        for i in range(25):
            name = f"{i:02}"
            rgb = linear(folder / name / "scene.exr", (1152, 648))
            write(full, rgb, name)
            if i < 16:
                plates.append(rgb)
            for m in ("gray", "chrome"):
                write(probe, linear(folder / name / (m + ".exr"), (192, 192)), name + "-meter-" + m)
        for example in scores["cases"]:
            i = example["id"]
            for method in ("blend", "angle", "gray", "chrome"):
                result = np.zeros_like(plates[0])
                for j, w in example["methods"][method]["weights"]:
                    result += plates[j] * w
                result[3::4] = 1.0
                write(full, result, f"{i:02}-{method}")
        bpy.data.images.remove(full)
        bpy.data.images.remove(probe)
        print("GALLERY", kind, flush=True)


if __name__ == "__main__":
    main()
