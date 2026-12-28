"""Pick a nine-point permutation using only each bank view's calibration pixels."""

from functools import lru_cache
from itertools import permutations
from hashlib import sha256
import argparse
import json
import numpy as np

from cast import samples, Target, occupied
from screen import ACTORS, HERE, FIT, code


@lru_cache(maxsize=1)
def choices():
    valid = []
    for p in permutations(range(9)):
        if all(len({i // 3 for i in p[a : a + 3]}) == 3 for a in (0, 3, 6)):
            valid.append(p)
    assert len(valid) == 6**6
    return np.asarray(valid, dtype=np.int32) + np.arange(9)[None, :] * 9


def moments(uv):
    u, v = uv.T
    lines = np.stack([u, v, (u + v) * 0.5, (u - v + 1) * 0.5], axis=1)
    threshold = (np.arange(16) + 0.5) / 16
    cdf = (lines[:, :, None] < threshold[None, None, :]).reshape(len(u), 64)
    angle = uv[:, :, None] * (np.arange(1, 7) * np.pi * 2)
    trig = np.concatenate([np.cos(angle), np.sin(angle)], axis=1).reshape(len(u), 24)
    return np.concatenate((cdf / 8, trig / np.sqrt(12)), axis=1)


def fit_pattern(mask, xyz):
    cells = samples(mask, xyz, 9)
    uv = (np.array([d["pixel"] for d in cells]) + 0.5) / mask.shape[::-1]
    goal = np.mean(moments(occupied(mask)), axis=0)
    error = moments(uv) / 9
    options = choices()

    def losses(block):
        residual = error[block[:, 0]] - goal
        for i in range(1, 9):
            residual += error[block[:, i]]
        return np.square(residual).sum(axis=1)

    scores = np.concatenate(
        [losses(options[a : a + 4096]) for a in range(0, len(options), 4096)]
    )
    best = options[scores.argmin()]
    return [cells[i]["point"] for i in best]


def fit():
    bank = {}
    for name in ACTORS:
        target = Target(name)
        points = bank[name] = {}
        for a, b, d in FIT:
            mask, xyz = target.view(a, b, d).shoot(256, True)
            points[code(a, b)] = fit_pattern(mask, xyz)
        print(name, "complete", flush=True)
    return (json.dumps(bank, sort_keys=True, separators=(",", ":")) + "\n").encode()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--write", action="store_true")
    args = parser.parse_args()
    data = fit()
    dst = HERE / "spread.json"
    if args.write:
        dst.write_bytes(data)
    assert dst.read_bytes() == data
    print(sha256(data).hexdigest())
