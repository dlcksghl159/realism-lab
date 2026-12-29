"""Filter Yuja House's generated artwork and four pinned CC0 materials for runtime."""

from pathlib import Path

import cv2
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
BASE = ROOT / ".local/assets"
MAPS = ROOT / ".local/tea/maps"
KIT = ROOT / ".local/tea/play/images"
SITE = ROOT / "docs/tea/art"
TABLE = "wood_table_worn"
TRAY = "american_walnut_veneer"
SILK = "waffle_pique_cotton"


def source(tag):
    return (BASE / tag).with_suffix(".jpg") if "/" in tag else MAPS / (tag + ".png")


def read(tag, shape):
    with Image.open(source(tag)) as img:
        return img.convert("RGB").resize(shape, Image.Resampling.LANCZOS)


def send(name, pixels, q=88, web=True, glb=True):
    if glb:
        # PNG color roles are defined by glTF. The source walnut albedo is sRGB.
        pixels.save(KIT / (name + ".png"), icc_profile=None)
    if web:
        if q:
            pixels.save(SITE / (name + ".webp"), quality=q, method=6)
        else:
            pixels.save(SITE / (name + ".png"), optimize=True)


def surface(name, shape, color, normal, rough, metal=None, quality=92):
    if color:
        send(name, read(color, shape), quality)
    if rough:
        r = read(rough, shape).getchannel("R")
        b = read(metal, shape).getchannel("R") if metal else Image.new("L", shape, 0)
        send(
            name + "-mr",
            Image.merge("RGB", (Image.new("L", shape, 255), r, b)),
            web=False,
        )
    else:
        r = Image.new("L", shape, 172)
    if normal:
        v = read(normal, shape)
        send(name + "-normal", v, web=False)
        x, y, _ = v.split()
    else:
        x = y = Image.new("L", shape, 128)
    if metal:
        # Preserve the shallow normal detail and keep the metallic mask out of chroma subsampling.
        d = (np.asarray(x, dtype="f") - 127.5) * 7.0 + 127.5
        e = (np.asarray(y, dtype="f") - 127.5) * 7.0 + 127.5
        aux = np.stack(
            [d, e, np.array(r), 255 - np.asarray(b, dtype="f") * 0.4961], axis=2
        )
        send(
            name + "-grain",
            Image.fromarray(np.clip(aux, 0, 255).astype("u1")),
            0,
            glb=False,
        )
    elif not normal:
        send(name + "-grain", r, 85, glb=False)
    else:
        packed = Image.merge("RGB", (x, y, r))
        send(name + "-grain", packed, 95 if name != "oak" else 89, glb=False)


def room():
    sky = cv2.imread(str(BASE / "artist_workshop/sky.hdr"), cv2.IMREAD_UNCHANGED)
    small = cv2.resize(sky, (1024, 512), interpolation=cv2.INTER_AREA)[:, :, ::-1]
    # Linear radiance compressed with log2 for a compact, filterable reflection source.
    encoded = np.clip(
        (np.log2(np.maximum(small, 0.00048828125)) + 11.0) * (255 / 17), 0, 255
    )
    send("room", Image.fromarray(np.rint(encoded).astype("u1")), 93, glb=False)


if __name__ == "__main__":
    for folder in (SITE, KIT):
        folder.mkdir(parents=True, exist_ok=True)
    room()
    surface(
        "oak",
        (1792, 1792),
        TABLE + "/base",
        TABLE + "/normal",
        TABLE + "/rough",
        quality=90,
    )
    surface("walnut", (1152, 1152), TRAY + "/base", None, TRAY + "/rough", quality=87)
    surface("cloth", (768, 768), None, SILK + "/normal", None)
    surface("peel", (768, 768), "juice", "juice_slope", "juice_skin")
    surface("mint", (384, 614), "mint", "mint_slope", "mint_shine")
    send("celadon", read("plain", (1280, 320)), 91)
    surface("plum", (2048, 512), "bloom", "slopes", "frost", "gold", quality=94)
    for path in sorted(SITE.glob("*.*")):
        print(path.name, path.stat().st_size)
