"""One uncut take of the studio turn. Render frames 804..1343 and show at 60 Hz."""

import argparse
from pathlib import Path
import sys
import bpy

sys.path.insert(0, str(Path(__file__).resolve().parent))
from studio import device


def flight():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("folder", type=Path)
    p.add_argument("--optix", action="store_true")
    p.add_argument("--from-frame", type=int, default=804)
    p.add_argument("--to-frame", type=int, default=1343)
    p.add_argument("--step", type=int, default=1)
    a = p.parse_args(sys.argv[sys.argv.index("--") + 1 :])
    if a.step < 1 or not 804 <= a.from_frame <= a.to_frame <= 1343:
        p.error("Require 804 <= first <= last <= 1343 and a positive step.")
    a.folder.mkdir(parents=True, exist_ok=True)
    s = bpy.context.scene
    assert s.camera.name == "00   Return"
    if a.optix:
        device(s)
        s.cycles.denoising_use_gpu = True
    s.render.use_motion_blur = True
    s.render.motion_blur_shutter = 0.32
    s.render.use_persistent_data = True
    s.render.resolution_percentage = 100
    s.cycles.samples = 80
    s.cycles.use_adaptive_sampling = True
    s.cycles.adaptive_threshold = 0.011
    s.cycles.adaptive_min_samples = 24
    s.render.image_settings.compression = 21
    for i in range(a.from_frame, a.to_frame + 1, a.step):
        out = a.folder / f"{i:04d}.png"
        if out.exists():
            continue
        temp = out.with_suffix(".part.png")
        s.frame_set(i)
        s.render.filepath = str(temp.resolve())
        bpy.ops.render.render(write_still=True)
        temp.rename(out)
        print(f"exposed frame {i}", flush=True)


if __name__ == "__main__":
    flight()
