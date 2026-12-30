"""Perspective projection, per-pixel polygon intersection and texture transfer."""

from functools import lru_cache
import gzip
from hashlib import sha256
from itertools import product
import json
import math
from pathlib import Path

ROOT = Path(__file__).resolve().parent
W = 64
D = 32
XY = ((0, 0), (0.25, 0.5), (0.5, 0.75), (0.75, 0.25))
ANGLES = (0, 55, 74)
DENSITIES = (1, 2, 3)
ART = ("white", "pair")
MODES = ("raw", "repair", "premul", "twice")
INDEX = json.loads((ROOT / "engines.json").read_bytes())
UNIQUE = sorted(set(INDEX.values()))
CASES = list(product(ART, DENSITIES, ANGLES, range(len(XY)), DENSITIES, MODES))
INK = ((224, 53, 13), (7, 124, 137))
BASE = ((-6.5, 6), (0, -7), (0, 2.5))
LEAVES = (BASE, tuple((-x, y) for x, y in BASE))
FIELDS = ("alphaError", "haloPeak", "haloArea", "rgbError")
HEADER = ("source", "art", "scale", "angle", "phase", "density", "mode", *FIELDS)


@lru_cache(None)
def images(digest):
    data = gzip.decompress((ROOT / (digest[:16] + ".json.gz")).read_bytes())
    if sha256(data).hexdigest() != digest:
        raise ValueError("Raster changed")
    return {k: bytes.fromhex(v) for k, v in json.loads(data).items()}


def polygon(tri, axis, edge, side):
    if not tri:
        return []
    result = []
    a = tri[-1]
    for b in tri:
        i = (a[axis] - edge) * side >= 0
        j = (b[axis] - edge) * side >= 0
        if i != j:
            u = (edge - a[axis]) / (b[axis] - a[axis])
            result.append((a[0] + u * (b[0] - a[0]), a[1] + u * (b[1] - a[1])))
        if j:
            result.append(b)
        a = b
    return result


def area(polygon):
    return (
        abs(
            sum(
                x * polygon[j - 1][1] - y * polygon[j - 1][0]
                for j, (x, y) in enumerate(polygon)
            )
        )
        * 0.5
    )


def ranges(coords, margin=0):
    return range(
        max(0, int(math.floor(min(coords))) - margin),
        min(W, math.ceil(max(coords)) + margin),
    )


@lru_cache(None)
def geometry(scale, angle, phase):
    co, si = math.cos(math.radians(angle)), math.sin(math.radians(angle))
    ox, oy = XY[phase]

    def point(x, y):
        m = scale * D / (D + si * x)
        return (W * 0.5 + ox + m * x * co, W * 0.5 + oy + m * y)

    coverage = {}
    total = 0
    for leaf, tri in enumerate(LEAVES):
        corners = [point(x, y) for x, y in tri]
        total += area(corners)
        for y in ranges([p[1] for p in corners]):
            strip = polygon(polygon(corners, 1, y, 1), 1, y + 1, -1)
            if not strip:
                continue
            for x in ranges([p[0] for p in strip]):
                cell = polygon(polygon(strip, 0, x, 1), 0, x + 1, -1)
                value = area(cell)
                if value:
                    coverage.setdefault((x, y), [0, 0])[leaf] = value
    if abs(sum(map(sum, coverage.values())) - total) > 1e-7:
        raise ValueError("Incomplete coverage")
    if max(map(sum, coverage.values())) > 1.0000001:
        raise ValueError("Overlapping leaves")
    samples = {}
    # Test texel centers only on the projected source rectangle.
    edges = [point(x, y) for x, y in product((-8, 8), repeat=2)]
    for i in ranges([p[0] for p in edges]):
        a = (i + 0.5 - W * 0.5 - ox) / scale
        if D * co - a * si <= 0:
            continue
        u = D * a / (D * co - a * si)
        if abs(u) > 8:
            continue
        for j in ranges([p[1] for p in edges]):
            v = ((j + 0.5 - W * 0.5 - oy) / scale) * (D + u * si) / D
            if abs(v) <= 8:
                samples[i, j] = (u + 8, v + 8)
    return coverage, samples, total


@lru_cache(None)
def taps(scale, angle, phase, density):
    coverage, samples, total = geometry(scale, angle, phase)
    Wsrc = 16 * density

    def offset(x, y):
        i = max(0, min(x, Wsrc - 1))
        j = max(0, min(y, Wsrc - 1))
        return 4 * (Wsrc * j + i)

    lookup = []
    # A subpixel tap can touch a filtered edge beyond both the projected
    # polygon and the center sample. Keep an additional one-pixel ring.
    region = samples.keys() | coverage.keys()
    xys = {
        (x + i, y + j)
        for x, y in region
        for i in (-1, 0, 1)
        for j in (-1, 0, 1)
        if 0 <= x + i < W and 0 <= y + j < W
    }
    for p in sorted(xys):
        x, y = samples.get(p, (0, 0))
        a = x * density - 0.5
        b = y * density - 0.5
        i, j = math.floor(a), math.floor(b)
        dx, dy = a - i, b - j
        indices = (
            offset(i, j),
            offset(i + 1, j),
            offset(i, j + 1),
            offset(i + 1, j + 1),
        )
        k = 4 * (p[1] * W + p[0])
        left, right = coverage.get(p, (0, 0))
        colors = tuple(left * c + right * d for c, d in zip(*INK))
        lookup.append((k, indices, dx, dy, left + right, colors))
    return lookup, total


def render(row, digest):
    art, scale, angle, phase, density, mode = row
    src = images(digest)[f"{art}-{density}-{'premul' if mode == 'twice' else mode}"]
    lookup, total = taps(scale, angle, phase, density)
    white = art == "white"
    base = bytes((255, 255, 255, 0)) if white else bytes(4)
    out = bytearray(base * (W * W))
    for k, (i, j, lo, m), dx, dy, _, __ in lookup:

        def sample(c):
            a = src[i + c] * (1 - dx) + src[j + c] * dx
            b = src[lo + c] * (1 - dx) + src[m + c] * dx
            return a * (1 - dy) + b * dy

        alpha = sample(3)
        weight = 1 if mode == "premul" else alpha / 255
        back = (255 - alpha) if white else 0
        for c in range(3):
            out[k + c] = min(255, round(sample(c) * weight + back))
        out[k + 3] = round(alpha)
    return out


def score(row, img):
    art, scale, angle, phase, density, _ = row
    lookup, total = taps(scale, angle, phase, density)
    alpha = dark = peak = error = 0
    for k, _, __, ___, mask, ink in lookup:
        alpha += abs(img[k + 3] - mask * 255)
        if art == "white":
            delta = 255 - img[k]
            peak = max(peak, delta)
            dark += delta
        else:
            error += sum(abs(img[k + c] - ink[c]) for c in range(3))
    return (
        round(100 * alpha / (255 * total), 5),
        peak,
        round(dark / 255, 5),
        round(100 * error / (255 * total * 3), 5),
    )


def matrix():
    for digest in UNIQUE:
        for case in CASES:
            yield (digest[:8], *case, *score(case, render(case, digest)))


def tab(rows, header=HEADER):
    return (
        "\t".join(header) + "\n" + "".join("\t".join(map(str, r)) + "\n" for r in rows)
    )


if __name__ == "__main__":
    print(tab(matrix()), end="")
