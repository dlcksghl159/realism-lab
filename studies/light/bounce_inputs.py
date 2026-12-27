"""Store the six new passes in bounded-size archives indexed by kind and role."""

import hashlib
import json
import zipfile
import numpy as np
import OpenEXR

from data import CACHE, SNAPSHOT
from lighting_grid import SIZES, REGIONS, record
from window_inputs import add


def pool(a):
    assert a.shape == (648, 1152, 3) and a.dtype == np.float32 and np.isfinite(a).all()
    b = np.maximum(a.astype("f8"), 0.0).reshape(162, 4, 288, 4, 3).mean(axis=(1, 3))
    out = b.astype("<f2")
    assert np.isfinite(out).all() and out.max() > 0.0
    return out


def pack(kind, name, group):
    target = SNAPSHOT / f"bounce-{kind}-{name}.zip"
    with zipfile.ZipFile(target, "w") as z:
        for mode, indices in group.items():
            for i in indices:
                path = CACHE / "bounce" / kind / f"{i:02}" / (mode + ".exr")
                assert json.loads(path.with_suffix(".json").read_bytes()) == record(kind, i, mode)
                with OpenEXR.File(str(path)) as exr:
                    rgb = exr.channels()["RGB"].pixels.copy()
                add(z, f"{i:02}/{mode}.npy", pool(rgb))
    print(target.name, target.stat().st_size, hashlib.sha256(target.read_bytes()).hexdigest())


if __name__ == "__main__":
    for k in SIZES:
        for name, group in REGIONS.items():
            pack(k, name, group)
