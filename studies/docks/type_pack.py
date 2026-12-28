"""Pack WebGL grayscale crop bytes and exact box-filter sums for offline scoring."""

from argparse import ArgumentParser
import gzip
from hashlib import sha256
import json
from pathlib import Path
import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
FONTS = ROOT / "docs/fonts"
CACHE = ROOT / ".local/docks/type"


def read(source, shape):
    data = np.array(Image.open(source).convert("RGB"))
    assert data.shape == (*shape, 3)
    assert np.array_equal(data, data[..., ::-1]) and np.all(
        data[:, :, 0] == data[:, :, 1]
    )
    return data[:, :, 0]


def ink(src, edge):
    region = src.copy()
    region[edge:] = 255 - region[edge:]
    assert not region[:, :3].any() and not region[:, -3:].any()
    return region


def encode(source):
    packed = bytearray()
    meta = json.loads((source / "capture.json").read_text(encoding="utf8"))
    for sample in meta["samples"]:
        name = sample["name"]
        image = read(source / f"{name}.png", sample["backing"][::-1])
        split = sample["cuts"][2]
        for x, y, w, h in sample["crops"]:
            frame = image[y : y + h, x : x + w]
            packed.extend(ink(frame, split).tobytes())
        for n in (3, 4):
            raw = read(source / f"{name}-{n}x.png", (h * n, w * n))
            box = ink(raw, split * n).reshape(h, n, w, n).sum((1, 3))
            assert box.max() <= 255 * n * n
            packed.extend(box.astype("<u2").tobytes())
    paths = [
        HERE / n
        for n in ("type_build.py", "type_capture.mjs", "type_panel.gd", "type_pack.py")
    ]
    paths += [FONTS / (n + ".woff2") for n in ("instrument", "barlow")]
    meta["sources"] = {
        p.relative_to(ROOT).as_posix(): sha256(p.read_bytes()).hexdigest()
        for p in paths
    }
    meta["sha256"] = sha256(packed).hexdigest()
    meta["bytes"] = len(packed)
    print(len(packed), meta["sha256"])
    return (json.dumps(meta, indent=2, sort_keys=True) + "\n").encode(), gzip.compress(
        packed, mtime=0
    )


if __name__ == "__main__":
    p = ArgumentParser(description=__doc__)
    p.add_argument("--output", type=Path, default=CACHE)
    args = p.parse_args()
    record, data = encode(CACHE / "raw")
    args.output.mkdir(parents=True, exist_ok=True)
    (args.output / "type.json").write_bytes(record)
    (args.output / "type.bin.gz").write_bytes(data)
