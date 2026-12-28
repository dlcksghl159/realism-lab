"""A local light-loss atlas for stationary pivots on the board."""

from argparse import ArgumentParser
from gzip import compress, decompress
from hashlib import sha256
from pathlib import Path
import json
import numpy as np
from PIL import Image
import cv2

from table import build
from vault import BOARD, BAKE, WORK, meshes, flatten
from foundry import rot, T
from roomlight import visibility, EmbreeScene, TriangleMesh

HERE = Path(__file__).resolve().parent
TILE = 128


def grid(n, width):
    v = ((np.arange(n) + 0.5) / n - 0.5) * width
    return np.column_stack([q.ravel() for q in np.meshgrid(v, v)])


def place(points, center):
    a = np.zeros((len(points), 6), "f")
    a[:, [0, 2]] = points + center[[0, 2]]
    a[:, 4] = 1
    return a


def probes(center):
    g = grid(72, 36)
    a = place(g, center)
    x, z = a[:, 0], a[:, 2]
    good = (abs(x) < 48) & (abs(z) < 34)
    walls = list(BOARD["covers"].values())
    for guard in BOARD["eyes"]:
        r = guard["side"] / 2
        walls.append([guard["x"] - r, guard["z"] - r, guard["x"] + r, guard["z"] + r])
    for l, t, r, b in walls:
        good &= ~((l <= x) & (x <= r) & (t <= z) & (z <= b))
    return a[good]


def sample(table, rotor, center):
    def trace(loc, n, angle=None):
        scene = EmbreeScene()
        fixed = TriangleMesh(scene, *table)
        if angle is not None:
            p, t = rotor
            moved = (p - center) @ rot(y=-angle).T + center
            moving = TriangleMesh(scene, np.ascontiguousarray(moved, "f"), t)
        data = visibility(scene, loc, n, True)[:, [0, 2, 3]].copy()
        del fixed
        if angle is not None:
            del moving
        return data

    points = place(grid(TILE, 32.0), center)
    base = trace(points, 64)
    tiles = []
    for i in range(16):
        loss = base - trace(points, 64, i * T / 16)
        smooth = cv2.GaussianBlur(loss.reshape(TILE, TILE, 3), (5, 5), 0.64)
        tiles.append(np.rint(np.clip(smooth, 0.0, 1.0) * 255).astype("B"))
    print("tiles at", center, flush=True)
    a = probes(center)
    still = trace(a, 128)
    reference = []
    for j in range(32):
        v = still - trace(a, 128, (j + 0.5) * T / 32)
        reference.append(np.rint(np.clip(v, 0.0, 1.0) * 65535).astype("<u2"))
    print("probes at", center, len(a), flush=True)
    return np.stack(tiles), np.stack(reference)


def render():
    obj = build()
    model = meshes(obj)

    def raw(v, t):
        return np.ascontiguousarray(v[:, :3], "f"), np.ascontiguousarray(t, "i")

    movers = [raw(*model.pop("Warden" + str(i))) for i in range(2)]
    v, t, _ = flatten(model)
    static = raw(v, t)
    tiles = []
    refs = []
    for i, m in enumerate(movers):
        pivot = np.asarray(obj.pivots["Warden" + str(i)])
        stack, result = sample(static, m, pivot)
        tiles.append(stack)
        refs.append(result)
    return np.stack(tiles), refs


def encode(tiles, n):
    a = tiles[:, :: 16 // n].reshape(2, n // 8, 8, TILE, TILE, 3)
    pixels = a.transpose(0, 1, 3, 2, 4, 5).reshape(-1, 8 * TILE, 3)
    path = BAKE / ("turn" + str(n) + ".webp")
    Image.fromarray(pixels).save(path, lossless=True, method=6)
    assert np.array_equal(np.array(Image.open(path)), pixels)
    return path


def run():
    BAKE.mkdir(exist_ok=True, parents=True)
    tiles, refs = render()
    a = encode(tiles, 8)
    b = encode(tiles, 16)
    meta = dict(
        sizes=[x.stat().st_size for x in (a, b)],
        digests=[sha256(x.read_bytes()).hexdigest() for x in (a, b)],
        lengths=[len(x[0]) for x in refs],
    )
    head = json.dumps(meta, separators=(",", ":")).encode()
    print(meta)
    return (
        len(head).to_bytes(4, "little") + head + tiles.tobytes() + b"".join(r.tobytes() for r in refs)
    )


if __name__ == "__main__":
    args = ArgumentParser()
    args.add_argument("--write", action="store_true")
    cfg = args.parse_args()
    record = run()
    path = HERE / "turn-runs.bin.gz"
    if cfg.write:
        path.write_bytes(compress(record, compresslevel=8, mtime=0))
    assert record == decompress(path.read_bytes())
