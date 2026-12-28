"""Sweep the vertex data extracted by closure.mjs, in millimetres."""

from gzip import compress, decompress
from math import lcm
import json
import sys

from tooth import HERE, np, outline, copies, sample

PITCH = 120


def sweep(g, h, sign):
    a, b = g["teeth"], h["teeth"]
    p, q = g["rim"], h["rim"]
    x, y = g["pivot"], h["pivot"]
    assert x[1:] == y[1:]
    d = 10 * (y[0] - x[0])
    total = lcm(a, b) * PITCH
    rows = []
    for start in range(0, total + 1, 640):
        phase = sign * np.arange(start, min(start + 640, total + 1)) * (2 * np.pi / PITCH)
        rows.extend(sample(copies(p, phase / a, 0), copies(q, -phase / b, d)))
    return dict(teeth=[a, b], sign=sign, distance=d, samples=rows)


def record():
    item = json.loads((HERE.parents[1] / ".local/moon/wheel.json").read_bytes())
    for gear in item["gears"]:
        mesh = np.array(gear.pop("xyz")).reshape(-1, 3)
        gear["rim"] = outline(mesh, gear["teeth"], tolerance=0.0002)
    wheel = item["gears"]
    item["pairs"] = [sweep(wheel[i], wheel[i + 1], 1 - 2 * i) for i in [0, 1]]
    for gear in wheel:
        gear["rim"] = gear["rim"].tolist()
    return json.dumps(item, separators=(",", ":")).encode()


if __name__ == "__main__":
    path = HERE / "closure-runs.json.gz"
    raw = record()
    if "--write" in sys.argv:
        path.write_bytes(compress(raw, compresslevel=9, mtime=0))
    assert decompress(path.read_bytes()) == raw
    print(len(raw), "bytes before compression")
