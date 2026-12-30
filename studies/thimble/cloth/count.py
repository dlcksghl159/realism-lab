"""Paired renders of Thimble. Raw totals support weighting by pixel or by pose.

Use the Python dependencies in the study instructions. The independent check
needs only the standard library and the two smallest sprite records.
"""
import argparse
import csv
from hashlib import sha256
import json
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

import numpy as np
from PIL import Image

INK = {"night": (44, 58, 64), "paper": (223, 209, 180)}
ORDER = ["s13", "w13", "s307", "w307"]
WIDTHS = [768, 384, 192, 96, 48]


def load(path):
    with Image.open(path) as im:
        assert im.mode == "RGBA" and im.size == (768, 768)
        return np.array(im, dtype=np.int32)


def reduce_tiles(rgba, width):
    # Sum premultiplied products in delivered code space. Round just once.
    samples = 768 // width
    assert samples * width == 768
    n = samples * samples
    rgba = rgba.copy()
    rgba[..., :3] *= rgba[..., 3:]
    pixels = rgba.reshape((4, width, samples, width, samples, 4)).sum((2, 4), dtype=np.int32)
    a = pixels[..., 3:4]
    for name, colour in INK.items():
        matte = np.array(colour, dtype=np.int32)
        rgb = (pixels[..., :3] + (255*n-a)*matte + 255*n//2) // (255*n)
        yield name, np.concatenate((rgb, (a+n//2)//n), axis=-1)


def masks(quad):
    # All four samples opaque in the immediate neighbourhood. Use common
    # support for both treatments and both seeds. Outside frame is unknown.
    alphas = quad[..., 3]
    opaque = alphas.min(0) >= 254
    core = np.zeros_like(opaque)
    core[1:-1, 1:-1] = np.lib.stride_tricks.sliding_window_view(opaque, (3, 3)).all((2, 3))
    active = alphas.max(0) > 0
    return core, active & ~core


def changes(values, scale=1):
    a, b, c, d = values
    x, y = b-a, d-c
    p, q = c-a, d-b
    # For a given channel the change has to have the same sign at both seeds.
    weaker = np.maximum(np.minimum(x, y), np.minimum(-x, -y))
    repeat = np.maximum(abs(p), abs(q))
    peak = weaker.max(-1)
    return dict(n=len(peak), change2=int((x*x + y*y).sum(dtype=np.int64)),
                seed2=int((p*p + q*q).sum(dtype=np.int64)),
                hit4=int((peak >= scale*4).sum()), hit8=int((peak >= scale*8).sum()),
                hit16=int((peak >= scale*16).sum()),
                strict=int(np.any((weaker >= scale*8) & (weaker > repeat), axis=-1).sum()),
                repeat8=int((repeat.max(-1) >= scale*8).sum()))


def measure(quad):
    rgb = quad[..., :3]
    core, band = masks(quad)
    yield "body", changes(rgb[:, core])
    yield "edge", changes(rgb[:, band])
    # Residual against the mean of four neighbours, evaluated only in the core.
    lap = (4 * rgb[:, 1:-1, 1:-1] - rgb[:, :-2, 1:-1] - rgb[:, 2:, 1:-1]
           - rgb[:, 1:-1, :-2] - rgb[:, 1:-1, 2:])
    yield "detail", changes(lap[:, core[1:-1, 1:-1]], 4)


def outline(alpha):
    a, b, c, d = alpha >= 128
    cells = int((a | b | c | d).sum())
    stable = ((b & d) & ~(a | c)) | ((a & c) & ~(b | d))
    jitter = (a ^ c) | (b ^ d)
    border = int((b[0].sum() + b[-1].sum() + b[1:-1, 0].sum() + b[1:-1, -1].sum()))
    return dict(active=cells, wool=int(b.sum()), added=int((stable & b).sum()),
                lost=int((stable & a).sum()), jitter=int(jitter.sum()), toNext="", boundary=border)


def save(path, rows):
    with path.open("w", encoding="utf8", newline="") as f:
        out = csv.DictWriter(f, fieldnames=list(rows[0]), delimiter="\t", lineterminator="\n")
        out.writeheader()
        out.writerows(rows)


def picture(model, clip, step, angle):
    return np.stack([load(model / f"{clip}{step:02d}-{angle}-{kind}.png") for kind in ORDER])


def groups():
    for angle, clip, seq in [(0, "run", range(24)), (0, "rest", [0]),
                             (52, "run", [1, 7, 10, 16]), (52, "rest", [0, 7, 13, 18]),
                             (30, "rest", [0])]:
        for i in seq:
            yield angle, clip, i


def compact(pack, name, arr):
    assert arr.min() >= 0 and arr.max() <= 255
    raw = arr.astype(np.uint8).tobytes(order="C")
    pack.writestr(ZipInfo(name, (2020, 1, 1, 0, 0, 0)), raw, compress_type=ZIP_DEFLATED, compresslevel=9)

def build(model, target):
    meta = json.loads((model / "model.json").read_bytes())
    assert meta["size"] == 768 and meta["samples"] == 64
    records = list(csv.DictReader((model / "render.tsv").read_text().splitlines(), delimiter="\t"))
    images = {r["image"] for r in records}
    assert len(images) == len(records) == 159
    target.mkdir(exist_ok=True, parents=True)
    samples, borders, files = [], [], []
    for record in records:
        f = model / record["image"]
        files.append({**record, "bytes": f.stat().st_size, "sha256": sha256(f.read_bytes()).hexdigest()})
    save(target / "renders.tsv", files)
    before, first = {}, {}
    runs = {}
    with ZipFile(target / "small.zip", "w") as pack:
        for angle, clip, step in groups():
            name = f"{clip}{step:02d}-{angle}"
            rgba = picture(model, clip, step, angle)
            for width in WIDTHS:
                for light, quad in reduce_tiles(rgba, width):
                    key = dict(pose=name, px=width)
                    if light == "night":
                        sides = outline(quad[..., 3])
                        if angle != 30:
                            assert not sides["boundary"], (key, sides)
                        if angle == 0 and clip == "run":
                            current = quad[1, ..., 3] >= 128
                            if step == 0:
                                first[width] = current
                            else:
                                runs[width]["toNext"] = int((before[width] ^ current).sum())
                            if step == 23:
                                sides["toNext"] = int((current ^ first[width]).sum())
                            before[width], runs[width] = current, sides
                        sides.update(key)
                        borders.append(sides)
                        if width in [48, 96]:
                            compact(pack, f"{name}-{width}.rgba", quad)
                    for area, row in measure(quad):
                        samples.append(dict(**key, matte=light, area=area, **row))
            print(name, flush=True)
    save(target / "color.tsv", samples)
    save(target / "outline.tsv", borders)
    print(len(samples), "measurements,", len(borders), "outlines")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("model", type=Path, help="Folder written by studio/batch.py")
    parser.add_argument("--out", type=Path, required=True)
    opts = parser.parse_args()
    build(opts.model, opts.out)
