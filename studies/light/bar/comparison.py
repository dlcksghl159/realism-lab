"""Transport methods under the same shader and camera, including a characteristic reference."""

import argparse
import hashlib
import json
from pathlib import Path
import sys

import bpy
import numpy as np

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from shoot import compose, view
from core import ROOT, reset
from brew import update
from pottery import write_pixels

CACHE = ROOT / ".local" / "illumination" / "crema"


def run(a):
    s = reset(1536, 160, a.device)
    s.view_settings.exposure = -0.83
    s.render.dither_intensity = 0
    s.render.use_persistent_data = False
    s.cycles.use_animated_seed = False
    m, root, needle, spout = compose()
    update(m, needle, 0.0)
    view("drop")
    receipt = json.loads((HERE.parent / "snapshot" / "crema-check.json").read_bytes())
    receipt["512"]["fields"]["inverse"] = json.loads(
        (HERE.parent / "snapshot" / "inverse-check.json").read_bytes()
    )["display"]
    for key in ("trace", "bilinear", "limited", "bfecc", "inverse"):
        values = np.load(CACHE / (key + ".npy"), allow_pickle=False)
        assert values.shape == (512, 512) and values.dtype == np.uint16
        assert hashlib.sha256(values.tobytes()).hexdigest() == receipt["512"]["fields"][key]
        write_pixels(bpy.data.images["Crema"], values.astype(np.float32) / 65535.0)
        s.render.filepath = str(CACHE / (key + ".png"))
        bpy.ops.render.render(write_still=True)
        print("CUP", key, flush=True)


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--device", default="CPU")
    run(p.parse_args(sys.argv[sys.argv.index("--") + 1 :]))
