"""Extract fixed-resolution blocks and probe similarities from a verified MIT HDR test archive."""

import os
import sys
import zipfile
import csv
import numpy as np

from data import OUT, CACHE, RAW, ROOMS, KINDS, DIRECTIONS, ROOT, member, verify

sys.path.insert(0, str(ROOT / "skills" / "realism-lab" / "scripts"))
from light_match import descriptor

BLOCKS = CACHE / "views"


def write(name, rows):
    with (OUT / name).open("w", encoding="utf8", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=list(rows[0]), lineterminator="\n")
        writer.writeheader()
        writer.writerows(rows)


def extract():
    verify()
    # Only decode the archive matched to the recorded size, hash and member inventory.
    os.environ["OPENCV_IO_ENABLE_OPENEXR"] = "1"
    import cv2

    cv2.setNumThreads(1)
    BLOCKS.mkdir(exist_ok=True)
    OUT.mkdir(exist_ok=True)
    audit = []
    pairs = []
    with zipfile.ZipFile(RAW) as z:
        for view, room in ROOMS.items():
            blocks = []
            features = []
            for light in DIRECTIONS:
                info = dict(view=view, room=room, light=light)
                desc = []
                for kind in KINDS:
                    buf = z.read(member(view, light, kind))
                    a = cv2.imdecode(np.frombuffer(buf, np.uint8), cv2.IMREAD_UNCHANGED)
                    dims = (1000, 1500, 3) if kind == "scene" else (256, 256, 3)
                    if a.dtype != np.float32 or a.shape != dims or not np.isfinite(a).all():
                        raise ValueError((view, light, kind, "Unexpected shape or samples"))
                    info[kind + "_negative"] = int(np.count_nonzero(a < 0))
                    np.maximum(a, 0, out=a)
                    if kind == "scene":
                        # Rows 0..575, raw BGR blocks averaged in float64 and reordered to RGB.
                        small = (
                            a[:576]
                            .reshape(96, 6, 250, 6, 3)
                            .mean((1, 3), dtype=np.float64)[..., ::-1]
                        )
                        blocks.append(small)
                    else:
                        desc.append(descriptor(a[..., ::-1]))
                features.append(desc)
                audit.append(info)
            np.save(BLOCKS / (view + ".npy"), np.stack(blocks), allow_pickle=False)
            for i in DIRECTIONS:
                for j in range(i):
                    a, b = (float((x - y) @ (x - y)) for x, y in zip(features[i], features[j]))
                    pairs.append(dict(view=view, i=i, j=j, gray_sq=a, chrome_sq=b))
            print(view, len(blocks), "states", flush=True)
    write("inputs.csv", audit)
    write("probe_pairs.csv", pairs)
    print("Captured", len(audit), "inputs and", len(pairs), "pairs")


if __name__ == "__main__":
    extract()
