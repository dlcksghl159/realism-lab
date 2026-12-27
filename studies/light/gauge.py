"""Pack or score the dial experiment from lossless RGB crops. Replay uses the standard library."""

import argparse
from functools import lru_cache
import json
import math
from statistics import median
import struct
import zlib

from data import CACHE, SNAPSHOT, ROOT

MEDIA = ROOT / "docs" / "media" / "light" / "dial"
VIEWS = ("left", "center", "right")
LIGHTS = ("broad", "small", "grazing")
MODES = ("solid", "absent", "bypass", "thin", "path", "refa", "refb")
SIZE = 304
W, H = 640, 360
X, Y = (W - SIZE) // 2, (H - SIZE) // 2
PNG = b"\x89PNG\r\n\x1a\n"
REGIONS = ("face", "center", "rim")


def chunk(tag, payload):
    return (
        struct.pack(">I", len(payload))
        + tag
        + payload
        + struct.pack(">I", zlib.crc32(tag + payload))
    )


def settings(view, light, mode, eye):
    ref = mode in ("refa", "refb")
    return dict(
        view=view,
        light=light,
        eye=eye,
        target=[0.0, -0.1489, 0.295],
        lens=83.0,
        sensor=36.0,
        condition=mode,
        samples=1024 if ref else 64,
        denoise=not ref,
        seed={"refa": 2197, "refb": 6793}.get(mode, 411),
        enabled=ref or mode == "path",
        hidden=mode == "absent",
        shadow=mode != "bypass",
        thin=mode == "thin",
    )


def eye(view):
    theta = math.radians({"left": -35, "center": 0, "right": 35}[view])
    return (0.37 * math.sin(theta), -0.1489 - 0.37 * math.cos(theta), 0.327)


def layout(suffix):
    if not suffix:
        return [(name, name, None) for name in MODES]
    assert suffix in ("-a", "-b")
    seq = (718, 1501, 8017) if suffix == "-a" else (3427, 5199, 9539)
    jobs = [(str(name) + "-" + str(seed), name, seed) for seed in seq[:2] for name in MODES[2:5]]
    return jobs + [("deep" + suffix, "ref" + suffix[-1], seq[-1])]


def pack(view, light, suffix=""):
    import numpy as np
    from PIL import Image

    folder = CACHE / "dial" / f"{view}-{light}"
    images = []
    poses = []
    for stem, mode, seed in layout(suffix):
        with Image.open(folder / (stem + ".png")) as im:
            if im.size != (W, H) or im.mode != "RGB":
                raise ValueError("Unexpected source format")
            images.append(np.asarray(im.crop((X, Y, X + SIZE, Y + SIZE))))
        meta = json.loads((folder / (stem + ".json")).read_bytes())
        expected = settings(view, light, mode, meta["eye"])
        if suffix:
            expected.update(seed=seed, samples=16384 if mode.startswith("ref") else 64)
        assert meta == expected
        poses.append(meta["eye"])
    assert all(p == poses[0] for p in poses) and math.dist(poses[0], eye(view)) < 1e-7
    strip = np.concatenate(images, axis=1)
    dest = MEDIA / (folder.name + suffix + ".png")
    save_strip(strip, dest)


def save_strip(strip, dest):
    # Single standard RGB PNG with a Sub predictor, also readable by the small replay below.
    delta = strip.copy()
    delta[:, 1:] = strip[:, 1:] - strip[:, :-1]
    encoded = b"".join(b"\x01" + row.tobytes() for row in delta)
    frame = PNG + chunk(
        b"IHDR", struct.pack(">IIBBBBB", strip.shape[1], strip.shape[0], 8, 2, 0, 0, 0)
    )
    frame += chunk(b"IDAT", zlib.compress(encoded, 9)) + chunk(b"IEND", b"")
    dest.parent.mkdir(exist_ok=True, parents=True)
    dest.write_bytes(frame)
    assert unpack(dest, strip.shape[1], strip.shape[0]) == strip.tobytes()


def unpack(path, width=SIZE * len(MODES), height=SIZE):
    raw = path.read_bytes()
    assert raw[:8] == PNG
    start = 8
    for tag in (b"IHDR", b"IDAT", b"IEND"):
        n = struct.unpack_from(">I", raw, start)[0]
        block = raw[start + 8 : start + 8 + n]
        expected = chunk(tag, block)
        assert raw[start : start + n + 12] == expected
        start += n + 12
        if tag == b"IHDR":
            assert struct.unpack(">IIBBBBB", block) == (width, height, 8, 2, 0, 0, 0)
        if tag == b"IDAT":
            data = zlib.decompress(block)
    assert start == len(raw)
    row = width * 3
    assert len(data) == height * (row + 1)
    rgb = bytearray()
    for j in range(height):
        i = j * (row + 1)
        assert data[i] == 1
        v = bytearray(data[i + 1 : i + 1 + row])
        for k in range(3, row):
            v[k] = (v[k] + v[k - 3]) & 255
        rgb += v
    return bytes(rgb)


@lru_cache(None)
def regions(view):
    """Intersect pinhole rays with the unwarped face plane in front of the dial."""
    ex, ey, ez = eye(view)
    dx, dy, dz = -ex, -0.1489 - ey, 0.295 - ez
    d = math.hypot(dx, dy, dz)
    fx, fy, fz = dx / d, dy / d, dz / d
    right = math.hypot(fx, fy)
    rx, ry = fy / right, -fx / right
    ux, uy, uz = ry * fz, -rx * fz, rx * fy - ry * fx
    step = 36.0 / (83 * W)
    indices = [[], []]
    for j in range(SIZE):
        v = (SIZE * 0.5 - 0.5 - j) * step
        for i in range(SIZE):
            u = (i + 0.5 - SIZE * 0.5) * step
            t = dy / (fy + u * ry + v * uy)
            distance = math.hypot(ex + t * (fx + u * rx + v * ux), ez + t * (fz + v * uz) - 0.295)
            if distance <= 0.029:
                assert i and j and i < SIZE - 1 and j < SIZE - 1
                a = 3 * (j * SIZE * len(MODES) + i)
                indices[int(distance > 0.024)].extend([a, a + 1, a + 2])
    return indices


def evaluate(path, view):
    rgb = unpack(path)
    center, rim = regions(view)
    areas = (len(center) + len(rim), len(center), len(rim))
    result = {"pixels": dict(zip(REGIONS, (k // 3 for k in areas)))}

    def score(j):
        offset = SIZE * 3
        a, b = offset * 5, offset * 6
        m = j * offset

        def err(indices):
            if j == 5:
                return sum(abs(rgb[k + a] - rgb[k + b]) for k in indices)
            return 0.5 * sum(abs(2 * rgb[k + m] - rgb[k + a] - rgb[k + b]) for k in indices)

        total, outer = err(center), err(rim)
        return {
            k: round(x / n, 8) for k, x, n in zip(REGIONS, (total + outer, total, outer), areas)
        }

    for j, name in enumerate((*MODES[:5], "noise")):
        result[name] = score(j)
    return result


def study(build=False):
    cells = {}
    for v in VIEWS:
        for light in LIGHTS:
            name = v + "-" + light
            if build:
                pack(v, light)
            cells[name] = evaluate(MEDIA / (name + ".png"), v)
    totals = {
        k: {r: median(row[k][r] for row in cells.values()) for r in REGIONS}
        for k in (*MODES[:5], "noise")
    }
    count = {
        k: sum(row["thin"]["face"] < row[k]["face"] for row in cells.values())
        for k in MODES[:5]
        if k != "thin"
    }
    best = totals["thin"]["face"]
    ok = (
        count["solid"] >= 7
        and best <= 0.5 * totals["solid"]["face"]
        and best < totals["absent"]["face"]
    )
    return dict(
        meets_threshold=ok,
        thin_wins=count,
        median=totals,
        worst_thin=max(cells, key=lambda k: cells[k]["thin"]["face"]),
        cells=cells,
    )


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--pack", action="store_true")
    a = p.parse_args()
    results = study(a.pack)
    file = SNAPSHOT / "dial.json"
    if a.pack:
        file.write_bytes((json.dumps(results, indent=2) + "\n").encode())
    assert results == json.loads(file.read_bytes())
    print(
        "Threshold",
        results["meets_threshold"],
        "thin wins",
        results["thin_wins"],
        "worst",
        results["worst_thin"],
    )
    print(results["median"])
