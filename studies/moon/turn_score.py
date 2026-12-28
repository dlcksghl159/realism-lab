"""Reconstruct texture filtering and measure recovered light loss with no dependencies."""

import array
from gzip import decompress
from hashlib import sha256
from math import ceil, floor
from pathlib import Path
import json
import sys

HERE = Path(__file__).resolve().parent
BOARD = json.loads((HERE.parents[1] / "web/moon/bench.json").read_bytes())
TILE = 128
SIDE = TILE * TILE * 3


def samples(index):
    e = BOARD["eyes"][index]
    rects = list(BOARD["covers"].values())
    for bird in BOARD["eyes"]:
        x, z = bird["x"], bird["z"]
        h = bird["side"] / 2
        rects.append([x - h, z - h, x + h, z + h])
    for j in range(72):
        z = (j + 0.5) * 0.5 - 18
        for i in range(72):
            x = (i + 0.5) * 0.5 - 18
            px, pz = x + e["x"], z + e["z"]
            if abs(px) >= 48 or abs(pz) >= 34:
                continue
            if any(l <= px <= r and a <= pz <= b for l, a, r, b in rects):
                continue
            yield x, z


def filters(x, z):
    edge = max(abs(x), abs(z))
    t = min(1, max(0, (16 - edge) / 1.25))
    if not t:
        return []
    ix, iz = floor(63.5 + x * 4), floor(63.5 + z * 4)
    assert 0 <= ix <= 126 and 0 <= iz <= 126
    # At a quarter-centimetre lattice offset all probes lie on the same
    # half-texel phase. Keep the exact 2x2 average for these locations.
    return [((iz + j) * 128 + ix + i) * 3 for j in (0, 1) for i in (0, 1)], t * t * (3 - 2 * t) / 1020


def at(tiles, probe):
    if not probe:
        return [[0.0] * 16] * 3
    (a, b, c, d), scale = probe
    return [
        [
            (tiles[k + a] + tiles[k + b] + tiles[k + c] + tiles[k + d]) * scale
            for k in range(i, SIDE * 16, SIDE)
        ]
        for i in range(3)
    ]


def recipes(j):
    yield 0, 0, 0
    for n in (8, 16):
        step = 16 // n
        k = (j + 0.5) * n / 32
        left, right = int(k) * step, (int(k) + 1) % n * step
        yield (left if k - int(k) < 0.5 else right), 0, 0
        yield left, right, k - int(k)


class Errors:
    def __init__(self):
        self.over = self.samples = self.selected = self.total = self.high = self.peak = 0
        self.hist = [0] * 10001

    def add(self, err, hit):
        self.samples += 1
        self.total += err
        self.hist[round(err * 10000)] += 1
        if hit:
            self.selected += 1
            self.high += err
        if err > 0.1:
            self.over += 1
        self.peak = max(self.peak, err)

    def finish(self):
        remain = ceil(0.95 * self.samples)
        for k, n in enumerate(self.hist):
            remain -= n
            if remain <= 0:
                break
        return dict(
            mae=round(self.total / self.samples, 8),
            p95=k / 10000,
            above=self.over,
            peak=round(self.peak, 8),
            affected=round(self.high / self.selected, 8),
        )


def station(points, tiles, refs):
    names = ["fixed", "near8", "blend8", "near16", "blend16"]
    output = {key: [Errors() for _ in range(3)] for key in names}
    rules = [list(recipes(j)) for j in range(32)]
    affected = outside = 0
    peak = 0
    for i, (x, z) in enumerate(points):
        uv = filters(x, z)
        atlas = at(tiles, uv)
        for j in range(32):
            p = (j * len(points) + i) * 3
            target = refs[p : p + 3]
            loss = max(target) / 65535
            hit = loss >= 0.10
            affected += hit
            if not uv:
                outside += hit
                peak = max(peak, loss)
            for c in range(3):
                ref = target[c] / 65535
                al = atlas[c]
                for item, (a, b, t) in zip(output.values(), rules[j]):
                    item[c].add(abs(al[a] * (1 - t) + al[b] * t - ref), hit)
    return dict(
        points=len(points),
        probes=len(points) * 32,
        affected=affected,
        outside=outside,
        outsidePeak=round(peak, 7),
        methods={
            k: {ch: e.finish() for ch, e in zip(["ambient", "key", "sun"], r)}
            for k, r in output.items()
        },
    )


def score(raw):
    start = 4 + int.from_bytes(raw[:4], "little")
    info = json.loads(raw[4:start])
    data = []
    p = start + SIDE * 32
    for i in range(2):
        points = list(samples(i))
        assert len(points) == info["lengths"][i]
        v = array.array("H")
        n = len(points) * 32 * 3 * 2
        assert v.itemsize == 2
        v.frombytes(raw[p : p + n])
        if sys.byteorder != "little":
            v.byteswap()
        p += n
        data.append(station(points, raw[start + i * 16 * SIDE : start + (i + 1) * 16 * SIDE], v))
    assert p == len(raw)
    count = sum(s["probes"] for s in data)

    def mean(key, ch):
        return sum(s["probes"] * s["methods"][key][ch]["mae"] for s in data) / count

    def direct(k):
        return sum(mean(k, ch) for ch in ["key", "sun"])

    choice = None
    for j, k in enumerate(["8", "16"]):
        method = "blend" + k
        if (
            info["sizes"][j] <= 524288
            and direct(method) < direct("near" + k)
            and all(2 * mean(method, c) <= mean("fixed", c) for c in ["key", "sun"])
        ):
            choice = int(k)
            if "--atlas" in sys.argv:
                assert (
                    sha256((HERE.parents[1] / "docs/moon/workshop/twist.webp").read_bytes()).hexdigest()
                    == info["digests"][j]
                )
            break
    return dict(info=info, probes=count, choice=choice, stations=data)


if __name__ == "__main__":
    table = score(decompress((HERE / "turn-runs.bin.gz").read_bytes()))
    raw = (json.dumps(table, indent=2) + "\n").encode()
    path = HERE / "turn.json"
    if "--write" in sys.argv:
        path.write_bytes(raw)
    assert raw == path.read_bytes()
    print(table["choice"], "angles for", table["probes"], "probes")
