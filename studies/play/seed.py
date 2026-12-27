"""Include one scalar starting field, background and static grain for a GPU pour."""

import sys
import numpy as np
from geometry import CACHE, ROOT

sys.path.insert(0, str(ROOT / "studies" / "light" / "bar"))
from foam import Foam, field


def main():
    f = Foam()
    ref = np.load(field(240), allow_pickle=False).astype("f") / 65535
    # Recover a matching start under the film curve. Clipped concentrations
    # cannot be uniquely inverted, but do have a matching stored display value.
    dye = ref / (0.327 + 0.673 * f.film) - 0.035 - f.grain
    pack = np.stack((dye, f.bed, f.grain * 4 + 0.5, f.film), axis=-1)
    encoded = np.uint8(np.rint(255 * np.clip(pack, 0, 1)))
    a, b, c, d = np.moveaxis(encoded.astype("f") / 255, -1, 0)
    check = np.clip((a + 0.035 + (c - 0.5) / 4) * (0.327 + 0.673 * d), 0, 1)
    print(
        "DYE",
        float(dye.min()),
        float(dye.max()),
        float(np.abs(check - ref).mean()),
        flush=True,
    )
    (CACHE / "bake").mkdir(exist_ok=True)
    (CACHE / "bake" / "foam.rgba").write_bytes(encoded.tobytes())


if __name__ == "__main__":
    main()
