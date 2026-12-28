"""Cross-sections through the widest part of the game wheels, in mm."""

from pathlib import Path
from gzip import compress, decompress
import json
import sys

import numpy as np
from shapely import polygons, intersection, area, distance, is_valid
from bench import Bench, BRASS, Y, Z, T

HERE = Path(__file__).resolve().parent
DEPTH = 0.411
M = 0.14
PAIRS = [(48, 33), (33, 20), (12, 29), (17, 21), (42, 57)]
OFFSETS = [0, 0.02, 0.05, 0.10, 0.20, 0.40]


def outline(v, n, center=None, tolerance=1e-5):
    points = v[:, :3].astype("d")
    if center is not None:
        points -= center
    z = DEPTH * 0.5 - min(DEPTH * 0.17, M * 0.122)
    rim = points[np.abs(points[:, 2] - z) < tolerance, :2]
    # All root and flank samples on this plane. Merge the 0 and 360 degree seam.
    ordered = np.unique(np.rint(rim * 1.0e8).astype(np.int64), axis=0) / 1.0e8
    u = np.arctan2(ordered[:, 1], ordered[:, 0])
    q = ordered[np.argsort(u)]
    assert len(q) % n == 0, (n, len(q))
    assert np.linalg.norm(q, axis=1).min() >= M * (n * 0.5 - 1.20) - tolerance * 2
    return q * 10.0


def profile(n, tier, phase):
    gear = Bench("cog", tier)
    gear.cog(
        Y * 0, n, M, DEPTH, min(0.362, n * M * 0.127), BRASS, n * M * 0.326, 6, phase=phase, axis=Z
    )
    v, t = gear.merge("cog")
    return outline(v, n), len(t)


def copies(points, theta, shift):
    a = theta[:, None]
    x, y = points.T
    q = np.stack((x * np.cos(a) - y * np.sin(a) + shift, y * np.cos(a) + x * np.sin(a)), axis=2)
    result = polygons(q)
    assert is_valid(result).all()
    return result


def sample(left, right):
    areas = area(intersection(left, right))
    gaps = distance(left, right)
    return np.round(np.column_stack([areas, gaps]), 10).tolist()


def check():
    phase = np.linspace(0, T, 121)
    for a, b in PAIRS:
        for detail in [0, 1]:
            p, n = profile(a, detail, 0)
            left = copies(p, phase / a, 0.0)
            for off in (True, False):
                q, m = profile(b, detail, ((1 if b % 2 == 0 else 0) + int(off)) * np.pi / b)
                tests = []
                for extra in [0] if off else OFFSETS:
                    right = copies(q, -phase / b, (a + b) * M * 5 + extra)
                    tests.append(dict(extra=extra, samples=sample(left, right)))
                yield dict(
                    teeth=[a, b],
                    tier=detail,
                    wrong=off,
                    tri=[n, m],
                    rims=[p.tolist(), q.tolist()],
                    cases=tests,
                )


if __name__ == "__main__":
    path = HERE / "mesh-runs.json.gz"
    raw = json.dumps(list(check()), separators=(",", ":")).encode()
    if "--write" in sys.argv:
        path.write_bytes(compress(raw, compresslevel=9, mtime=0))
    assert decompress(path.read_bytes()) == raw
    print(len(raw), "bytes before compression")
