"""Compute angular samples twice with a locally built EPFL RGB reference reader."""

import argparse
import csv
import hashlib
import json
import math
from pathlib import Path
import struct
import subprocess

from collect import CACHE, HERE, input_file
from model import ALL
from offaxis import EXTRA


def polar(theta, axis):
    t, p = map(math.radians, (theta, axis))
    return math.sin(t) * math.cos(p), math.sin(t) * math.sin(p), math.cos(t)


def ray(point):
    v, a, t, *p = point
    return polar(v, a), polar(t, a + p[0]) if p else polar(t - v, a)


def evaluate(binary, path, pairs):
    data = "".join(" ".join(str(x) for x in (*v, *l)) + "\n" for v, l in pairs).encode("ascii")

    def launch():
        return subprocess.run(
            [str(binary.resolve()), str(path.resolve())],
            input=data,
            stdout=subprocess.PIPE,
            check=True,
        ).stdout

    first = launch()
    if first != launch():
        raise ValueError(f"Repeated read differs for {path.name}")

    # Recover the exact float32 behind the reader's nine significant digits.
    def scalar(x):
        return struct.unpack("<f", struct.pack("<f", float(x)))[0]

    values = [tuple(map(scalar, row.split())) for row in first.splitlines()]
    if len(values) != len(pairs) or any(
        len(r) != 3 or not all(map(math.isfinite, r)) for r in values
    ):
        raise ValueError("Unexpected reference output")
    return values


def capture(binary, folder):
    keys = json.loads((HERE / "inputs.json").read_bytes())
    folder.mkdir(exist_ok=True, parents=True)
    pairs = [ray(k) for k in (*ALL, *EXTRA)]
    originals = []
    extras = []
    for name, entry in keys.items():
        rgb = evaluate(binary, input_file(name, entry, False), pairs)
        originals.extend([name, *key, *v] for key, v in zip(ALL, rgb[: len(ALL)], strict=True))
        extras.extend([name, *key, *v] for key, v in zip(EXTRA, rgb[len(ALL) :], strict=True))
    for filename, cols, rows in (
        ("samples.csv", ["offset"], originals),
        ("offaxis.csv", ["polar", "relative"], extras),
    ):
        dest = folder / filename
        with dest.open("w", encoding="utf8", newline="") as f:
            out = csv.writer(f, lineterminator="\n")
            out.writerow(["material", "view", "axis", *cols, "red", "green", "blue"])
            out.writerows(rows)
        print(filename, len(rows), hashlib.sha256(dest.read_bytes()).hexdigest())


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument(
        "--binary", type=Path, required=True, help="The reference.cpp executable that you compiled"
    )
    p.add_argument("--out", type=Path, default=CACHE)
    opts = p.parse_args()
    capture(opts.binary, opts.out)
