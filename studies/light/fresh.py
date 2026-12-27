"""Secondary check on dial treatments after a generated-texture update failed in the film."""

import argparse
import json
from statistics import median

from gauge import (
    CACHE,
    SNAPSHOT,
    VIEWS,
    LIGHTS,
    MODES,
    MEDIA,
    regions,
    settings,
    unpack,
    W,
    H,
    X,
    Y,
    SIZE,
)


def read(view, light):
    import numpy as np
    from PIL import Image

    cell = view + "-" + light
    center, rim = regions(view)
    channel = np.asarray(center + rim)
    # Use the published sensor masks. The two 1,024-sample references stay unchanged.
    strip = np.frombuffer(unpack(MEDIA / (cell + ".png")), dtype="u1").astype("f8")
    reference = (strip[channel + 5 * 3 * SIZE] + strip[channel + 6 * 3 * SIZE]) * 0.5

    def mae(a, b):
        return round(float(np.mean(np.abs(a - b))), 8)

    held = strip.reshape(SIZE, -1, 3)
    r = {}
    for j, mode in enumerate(MODES[:5]):
        folder = CACHE / "verify-dial" / cell
        meta = json.loads((folder / (mode + ".json")).read_bytes())
        pair = json.loads((CACHE / "dial" / cell / (mode + ".json")).read_bytes())
        assert meta == pair == settings(view, light, mode, meta["eye"])
        with Image.open(folder / (mode + ".png")) as im:
            assert im.size == (W, H) and im.mode == "RGB"
            fresh = np.asarray(im.crop((X, Y, X + SIZE, Y + SIZE)), dtype="f8")
        before = strip[channel + 3 * j * SIZE]
        ij = channel // (3 * SIZE * len(MODES)) * 3 * SIZE + channel % (3 * SIZE * len(MODES))
        new = fresh.ravel()[ij]
        assert np.array_equal(before, held[:, j * SIZE : (j + 1) * SIZE].ravel()[ij])
        r[mode] = dict(
            difference=mae(before, new), retained=mae(before, reference), fresh=mae(new, reference)
        )
    return r


def check(write=False):
    file = SNAPSHOT / "fresh.json"
    if write:
        rows = {v + "-" + l: read(v, l) for v in VIEWS for l in LIGHTS}
        file.write_bytes((json.dumps(rows, indent=2) + "\n").encode())
    rows = json.loads(file.read_bytes())
    main = json.loads((SNAPSHOT / "dial.json").read_bytes())
    assert set(rows) == set(main["cells"])
    for cell in rows:
        assert set(rows[cell]) == set(MODES[:5])
        for method, stats in rows[cell].items():
            a, b, d = stats["retained"], stats["fresh"], stats["difference"]
            assert abs(a - main["cells"][cell][method]["face"]) <= 2e-8
            assert 0 <= b <= 255 and 0 <= d <= 255 and abs(b - a) <= d + 2e-8
    for m in MODES[:5]:
        diff = [cell[m]["difference"] for cell in rows.values()]
        print(
            m,
            "median and maximum difference",
            median(diff),
            max(diff),
            "fresh median",
            median(cell[m]["fresh"] for cell in rows.values()),
        )


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--write", action="store_true")
    a = p.parse_args()
    check(a.write)
