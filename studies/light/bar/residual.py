"""Window previews. Combine the full-resolution linear captures, then apply AgX."""

from pathlib import Path
import sys
import json
import bpy
import numpy as np

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from gallery import DEST, SCORES, DATA, linear, reset

NEW = DATA.with_name("bounce")


def run():
    s = reset(1152, 1, "CPU")
    s.view_settings.exposure = -0.83
    s.render.dither_intensity = 0.0
    opt = s.render.image_settings
    opt.file_format = "WEBP"
    opt.color_mode = "RGB"
    opt.quality = 94
    image = bpy.data.images.new("Window", 1152, 648, alpha=False, float_buffer=True)
    for kind in ("sharp", "broad"):

        def get(i, k, root=NEW):
            return linear(root / kind / f"{i:02}" / (k + ".exr"), (1152, 648))

        folder = DEST / kind
        folder.mkdir(parents=True, exist_ok=True)

        def write(pic, i, key):
            rgb = np.maximum(pic, 0.0)
            rgb[3::4] = 1.0
            assert np.isfinite(rgb).all()
            image.pixels.foreach_set(rgb)
            image.update()
            image.save_render(str(folder / f"{i:02}-{key}.webp"), scene=s)

        plates = [get(i, "scene", DATA) for i in range(16)]
        deltas = [p - get(i, "training") for i, p in enumerate(plates)]
        fixed = sum(deltas) / 16
        d = json.loads((SCORES / f"bounce-{kind}.json").read_bytes())
        for row in d["rows"]:
            i = row["id"]
            current = get(i, "current")
            w = row["weights"]

            def blend(values):
                return sum(values[j] * t for j, t in w)

            component = blend(deltas)
            if i >= 25:
                write(get(i, "scene"), i, "target")
                write(blend(plates), i, "angle")
            write(current + component, i, "update")
            write(get(i, "low") + component, i, "cheap")
            write(current, i, "direct")
            write(current + fixed, i, "fixed")
            write(get(i, "full"), i, "full")
        print("RESIDUAL", kind, flush=True)
    bpy.data.images.remove(image)


if __name__ == "__main__":
    run()
