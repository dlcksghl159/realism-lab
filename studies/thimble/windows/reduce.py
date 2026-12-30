"""Build the small RGB plus opacity records from the original 48 run plates."""

import argparse
import csv
from hashlib import sha256
from io import BytesIO
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
SEEDS = (13, 307)
W = 768


def decode(v):
    v = np.array(v, np.float64) / 255
    return np.where(v <= 0.04045, v / 12.92, ((v + 0.055) / 1.055) ** 2.4)


LINEAR = decode(np.arange(256))
SLATE = decode((44, 58, 64))


def encode(linear):
    low = 12.92 * linear
    high = 1.055 * linear ** (1 / 2.4) - 0.055
    return np.floor(255 * np.where(linear <= 0.0031308, low, high) + 0.5)


def source(path, rows, tick, seed):
    filename = f"run{tick:02d}-0-w{seed}.png"
    data = (path / filename).read_bytes()
    row = rows[filename]
    assert [row[key] for key in ("clip", "index", "azimuth", "fibers", "seed")] == [
        "run",
        str(tick),
        "0",
        "1",
        str(seed),
    ]
    assert (
        len(data) == int(row["bytes"]) and sha256(data).hexdigest() == row["sha256"]
    ), filename
    with Image.open(BytesIO(data)) as im:
        assert im.size == (W, W) and im.mode == "RGBA"
        src = np.asarray(im)
    # Allow a quarter-cell shift without clipping any visible sample.
    assert not src[:, -8:, 3].any()
    out = np.empty(src.shape, dtype=np.float64)
    out[..., 3] = src[..., 3]
    out[..., :3] = LINEAR[src[..., :3]] * out[..., 3:]
    return out, row["sha256"]


def reduce_plate(src, size, quarter):
    block = W // size
    # The displaced strip is fully transparent. Its premultiplied RGB is zero.
    tile = np.roll(src, quarter * block // 4, axis=1) if quarter else src
    total = tile.reshape(size, block, size, block, 4).sum(axis=(1, 3))
    a = total[..., 3:4]
    den = 255 * block**2
    rgb = (total[..., :3] + (den - a) * SLATE) / den
    frame = np.concatenate((encode(rgb), np.floor(a / block**2 + 0.5)), axis=2)
    assert 0 <= frame.min() <= frame.max() <= 255
    return frame.astype(np.uint8).tobytes()


def main():
    if not __debug__:
        raise RuntimeError("Keep validation enabled")
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("render_directory", type=Path)
    parser.add_argument("--out", type=Path, required=True)
    parser.add_argument(
        "--manifest",
        type=Path,
        default=HERE.parent / "cloth" / "renders.tsv",
        help="Reference render log, or your own renders.tsv for a new comparison",
    )
    opts = parser.parse_args()
    with opts.manifest.open(encoding="utf8") as f:
        rows = {r["image"]: r for r in csv.DictReader(f, delimiter="\t")}
    records = {}
    for seed in SEEDS:
        for tick in range(24):
            pixels, digest = source(opts.render_directory, rows, tick, seed)
            for size in (24, 48):
                for q in (0, 1):
                    name = f"{size}-{q}-{seed}-{tick:02d}.rgba"
                    small = reduce_plate(pixels, size, q)
                    records[name] = small, digest
    # All inputs are checked before touching a previous output.
    opts.out.mkdir(exist_ok=True, parents=True)
    with ZipFile(opts.out / "plates.zip", "w") as archive:
        for name, (data, digest) in sorted(records.items()):
            info = ZipInfo(name, (2020, 1, 1, 0, 0, 0))
            info.create_system = 3
            info.comment = digest.encode("ascii")
            archive.writestr(info, data, compress_type=ZIP_DEFLATED, compresslevel=9)
    print(f"Verified {len(SEEDS) * 24} originals. Wrote {len(records)} small images.")


if __name__ == "__main__":
    main()
