"""Freeze a 120 Hz stream of exact foreground counts and nine point tests."""

from gzip import compress, decompress
from hashlib import sha256
import argparse
import math
import json

import numpy as np
from cast import Target, occupied
from screen import HERE, ROOT, ACTORS, code, closest


def test(kind, t, n, u, v):
    if kind == "Split" and t >= n // 2 + 18:
        t -= 18
    elif kind == "Split" and t >= n // 2:
        return np.zeros(len(u), bool)
    if not 0 <= t < n:
        return np.zeros(len(u), bool)
    p = (t + 0.5) / n
    if kind in ("Full", "Split"):
        return np.ones(len(u), bool)
    if kind == "Slide":
        return u < 1 - abs(2 * p - 1)
    if kind == "Low":
        return v > 0.33
    if kind == "Passing":
        return u < 0.64 + 0.32 * math.sin(2 * math.pi * p)
    if kind == "Railing":
        return (4.75 * u + 2 * p) % 1 < 0.61
    raise KeyError(kind)


def capture():
    bank = json.loads((HERE / "spread.json").read_bytes())
    records = []
    bits = 1 << np.arange(9)
    for name in ACTORS:
        actor = Target(name)
        for k in range(8):
            a, b = 13 + 45 * k, (3 if k % 2 == 0 else 26)
            actor.view(a, b, 2.2)
            mask, _ = actor.shoot(256)
            cells = occupied(mask)
            probes = actor.project(bank[name][code(*closest(a, b))])
            projected = np.concatenate((probes, cells))
            for n in (12, 24, 34, 35, 36, 37, 48, 72, 96, 144):
                for kind in ("Full", "Split", "Slide", "Low", "Passing", "Railing"):
                    frames = []
                    for tick in range(n + (18 if kind == "Split" else 0)):
                        shown = test(kind, tick, n, *projected.T)
                        frames.append([int(shown[9:].sum()), int(bits @ shown[:9])])
                    records.append([name, a, b, n, kind, len(cells), frames])
        print(name, len(records), flush=True)
    return (json.dumps(records, separators=(",", ":")) + "\n").encode()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--write", action="store_true")
    args = parser.parse_args()
    data = capture()
    dst = HERE / "shutter.json.gz"
    if args.write:
        dst.write_bytes(compress(data, mtime=0))
    if data != decompress(dst.read_bytes()):
        raise ValueError("Capture changed")
    print(len(data), sha256(data).hexdigest())
