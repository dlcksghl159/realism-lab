"""Check line-of-sight with signed tetrahedron volumes on one exact integer lattice."""

import csv
import json
import struct
import subprocess
from fractions import Fraction
from itertools import product
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
SCENES = json.loads((HERE / "../presets/sky.json").read_bytes())


def sub(a, b):
    return (a[0] - b[0], a[1] - b[1], a[2] - b[2])


def orient(a, b, c, p):
    ax, ay, az = sub(a, p)
    bx, by, bz = sub(b, p)
    cx, cy, cz = sub(c, p)
    return ax * (by * cz - bz * cy) + ay * (bz * cx - bx * cz) + az * (bx * cy - by * cx)


def intersects(a, b, c, eye, target):
    e = orient(a, b, c, eye)
    t = orient(a, b, c, target)
    if e * t >= 0:
        if e == t == 0:
            # A degenerate face contributes no area. A genuine in-plane
            # segment would require a separate 2D overlap calculation.
            if any(orient(a, b, c, p) for p in [(0, 0, 0), (1, 0, 0), (0, 1, 0), (0, 0, 1)]):
                raise ValueError("Coplanar segment, inspect explicitly")
        return None
    signs = (orient(eye, target, a, b), orient(eye, target, b, c), orient(eye, target, c, a))
    if min(signs) >= 0 or max(signs) <= 0:
        return Fraction(e, e - t)
    return None


def scene_points(flight, height, tick, i):
    scene = SCENES[flight]
    time = tick / 60
    eye = (0, height, time * scene["v"])
    x, y, z, a, b, c = scene["kites"][i]
    return eye, (x + time * a, y + time * b, z + time * c)


def faces(full):
    program = """
    import {coastline} from './web/sky/hills.mjs'
    import {endianness} from 'node:os'
    const a=coastline(process.argv[1]==='long')
    const bytes=Buffer.from(a.buffer,a.byteOffset,a.byteLength)
    process.stdout.write(endianness()==='LE'?bytes:bytes.swap32())
    """
    data = subprocess.check_output(
        ["node", "--input-type=module", "-e", program, "long" if full else "short"], cwd=ROOT
    )
    return struct.iter_unpack("<3f12x3f12x3f12x", data)


def main():
    if not __debug__:
        raise SystemExit("Run without -O")
    for a, b in [((-2, -1, 1), (1, -1, 1)), ((1, -1, 1), (-2, -1, 1))]:
        abc = a, b, (0, 2, 1)
        for p, q, answer in [
            ((0, 0, 0), (0, 0, 2), Fraction(1, 2)),
            ((0, 0, 3), (0, 0, 0), Fraction(2, 3)),
            ((0, 0, 0), (0, 0, 1), None),
            ((0, 0, 1), (0, 0, 3), None),
            ((0, 0, 2), (0, 0, 4), None),
            ((3, 0, 0), (3, 0, 2), None),
        ]:
            assert intersects(*abc, p, q) == answer

    keys = list(product(range(3), [2, 10], range(22), range(4)))
    with (HERE / "rays.tsv").open(encoding="utf8") as f:
        rays = list(csv.DictReader(f, delimiter="\t"))
    assert len(keys) == len(rays) == 528
    points = [scene_points(*key) for key in keys]
    all_pos = [p for pair in points for p in pair]
    low = tuple(map(min, zip(*all_pos)))
    high = tuple(map(max, zip(*all_pos)))

    # Scale input by a power of two sufficient for every finite binary32.
    # Confirm exact representability of each endpoint as well.
    def grid(p):
        exact = []
        for x in p:
            n, d = x.as_integer_ratio()
            scaled, rem = divmod(n << 149, d)
            assert not rem
            exact.append(scaled)
        return tuple(exact)

    for full in [True, False]:
        polys = []
        for i, face in enumerate(faces(full)):
            coords = list(zip(face[:3], face[3:6], face[6:]))
            lo, hi = tuple(map(min, coords)), tuple(map(max, coords))
            if any(hi[k] < low[k] or lo[k] > high[k] for k in range(3)):
                continue
            polys.append((i, lo, hi, grid(face[:3]), grid(face[3:6]), grid(face[6:])))
        assert i + 1 == (76248 if full else 75400)
        column = "longFace" if full else "shortFace"
        total = 0
        for key, row, (p, q) in zip(keys, rays, points):
            assert tuple(map(int, list(row.values())[:4])) == key
            lowx, highx = sorted((p[0], q[0]))
            lowy, highy = sorted((p[1], q[1]))
            lowz, highz = sorted((p[2], q[2]))
            e, t = grid(p), grid(q)
            hits = []
            for ix, lo, hi, a, b, c in polys:
                if (
                    lo[0] > highx
                    or hi[0] < lowx
                    or lo[1] > highy
                    or hi[1] < lowy
                    or lo[2] > highz
                    or hi[2] < lowz
                ):
                    continue
                fraction = intersects(a, b, c, e, t)
                if fraction is not None:
                    hits.append((fraction, ix))
            found = min(hits)[1] if hits else -1
            total += found >= 0
            assert found == int(row[column]), (column, key, found, row[column])
        print(column, len(polys), "candidate faces,", total, "blocked out of", len(keys))


if __name__ == "__main__":
    main()
