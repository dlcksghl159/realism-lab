"""Place identical splats at full, zero or quantized depth. Store exact masks."""

from argparse import ArgumentParser
import csv
import gzip
from hashlib import sha256
from io import StringIO
from math import cos, sin, radians
from pathlib import Path

import numpy as np

from kit import CACHE
from needles import W, H, SCALE, Y, grow, render

HERE = Path(__file__).resolve().parent
PARAMS = [
    (0.163, 0.162, 28, 0.51, 0.019),
    (0.258, 0.185, 29, 0.38, -0.018),
    (0.082, 0.143, 23, 0.66, -0.028),
    (0.316, 0.164, 32, 0.48, 0.013),
    (0.09, 0.192, 32, 0.55, -0.002),
    (0.39, 0.144, 35, 0.23, -0.039),
]
ANGLES = [0, 1, 2, 4, 8, 12, 16, 20, 30, 45]
POSES = ANGLES + [-i for i in ANGLES[1:]]


def variants(index):
    cloud = grow(10871 + index, *PARAMS[index])
    flat = cloud.copy()
    flat[:, 2] = 0.0
    slices = cloud.copy()
    z = cloud[:, 2]
    slices[:, 2] = np.where(z < -0.036, -0.073, np.where(z >= 0.036, 0.073, 0.0))
    return cloud, flat, slices


def masks(density, out):
    for i in range(6):
        profiles = variants(i)
        print(density, i, len(profiles[0]), flush=True)
        for angle in POSES:
            q = radians(angle)
            across = np.array([cos(q), 0.0, -sin(q)])
            front = np.array([sin(q), 0.0, cos(q)])
            result = np.stack(
                [
                    render(
                        branch,
                        across,
                        Y,
                        front,
                        SCALE * density,
                        W * density,
                        H * density,
                        -1.0,
                        1.0,
                    )[0]
                    >= 0
                    for branch in profiles
                ]
            )
            out.extend(np.packbits(result).tobytes())
            yield i, angle, result


def read(density, base):
    buf = gzip.decompress((base / f"canopy-{density}.bin.gz").read_bytes())
    sample = 3 * W * H * density**2
    assert len(buf) * 8 == len(PARAMS) * len(POSES) * sample
    offset = 0
    for i in range(len(PARAMS)):
        for angle in POSES:
            v = np.frombuffer(buf, dtype="u1", count=sample // 8, offset=offset)
            yield i, angle, np.unpackbits(v).reshape(3, H * density, W * density)
            offset += sample // 8


def score(sequence, density):
    previous = {}
    for i, angle, frame in sequence:
        edge = (
            frame[:, 0].sum()
            + frame[:, -1].sum()
            + frame[:, :, 0].sum()
            + frame[:, :, -1].sum()
        )
        sizes = [88] if density == 4 else [352, 176, 88, 44]
        for size in sizes:
            k = 352 * density // size
            summed = frame.reshape(3, H * density // k, k, W * density // k, k).sum(
                (2, 4), dtype="i4"
            )
            ref, a, b = summed
            e = summed[1:] - ref
            if not angle:
                assert not np.any(e)
            key = (i, size, np.sign(angle))
            da = db = -1
            before = 0
            prior = 0
            if key in previous:
                prior, before, last = previous[key]
                da, db = np.abs(e - last).sum((1, 2))
            previous[key] = angle, ref.sum(), e
            yield dict(
                density=density,
                tree=i,
                size=size,
                angle=angle,
                outer=edge,
                reference=ref.sum(),
                flat=a.sum(),
                layers=b.sum(),
                flat_loss=np.abs(e[0]).sum(),
                layers_loss=np.abs(e[1]).sum(),
                last_angle=prior,
                previous=before,
                flat_change=da,
                layers_change=db,
            )


def table(write, base):
    out = StringIO()
    roster = []
    for density in [2, 4]:
        raw = bytearray()
        sequence = masks(density, raw) if write else read(density, base)
        roster.extend(score(sequence, density))
        if write:
            (base / f"canopy-{density}.bin.gz").write_bytes(gzip.compress(raw, mtime=0))
            print(len(raw), sha256(raw).hexdigest())
    cols = csv.DictWriter(out, list(roster[0]), lineterminator="\n")
    cols.writeheader()
    cols.writerows(roster)
    target = base / "canopy.csv"
    if write:
        target.write_bytes(out.getvalue().encode())
    else:
        assert target.read_bytes() == out.getvalue().encode()
    print(len(roster), "rows")


if __name__ == "__main__":
    p = ArgumentParser(description=__doc__)
    p.add_argument("--capture", action="store_true")
    args = p.parse_args()
    if args.capture:
        CACHE.mkdir(exist_ok=True, parents=True)
    table(args.capture, CACHE if args.capture else HERE)
