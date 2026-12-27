"""Author a single mip-safe sign sheet and pack the depot's PBR textures."""

from io import BytesIO
from pathlib import Path
from random import Random
import json
import math
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parents[2]
WORK = ROOT / ".local" / "route"
OUT = WORK / "bake"
OUT.mkdir(parents=True, exist_ok=True)
# Local file ID, source, target resolution, transmittance-neutral channel gains.
SURFACES = {
    "slab": ("concrete_floor_worn_001", 2048, (1.31, 1.29, 1.24)),
    "cement": ("concrete_floor_worn_02_route", 1024, (1.25, 1.39, 1.55)),
    "masonry": ("concrete_block_wall_03", 1024, (1.85, 2.01, 2.12)),
    "siding": ("worn_corrugated_iron_route", 1024, (1.43, 1.42, 1.42)),
    "rib": ("corrugated_iron_04_route", 768, (1.37, 1.28, 1.56)),
    "diamond": ("metal_plate_route", 512, (2, 2.25, 2.79)),
    "timber": ("old_planks_02", 512, (1.4, 1.36, 1.29)),
}


def texture(key, source, n, gain):
    folder = ROOT / ".local" / "assets" / source

    def read(what):
        with Image.open(folder / (what + ".jpg")) as im:
            return np.asarray(
                im.convert("RGB").resize((n, n), Image.Resampling.LANCZOS), dtype="f"
            )

    base = read("base")
    normal = read("normal")
    if source.endswith("_route"):
        ao, rough, _ = read("arm").transpose(2, 0, 1)
    else:
        ao = read("ao")[:, :, 0]
        rough = read("rough")[:, :, 0]
    base = base * np.array(gain, dtype="f") * (0.82 + 0.18 * ao / 255)[:, :, None]
    normal[:, :, 2] = rough
    means = []
    for what, data, q in [("c", base, 85), ("n", normal, 90)]:
        im = Image.fromarray(np.clip(np.rint(data), 0, 255).astype("u1"))
        path = OUT / f"{key}-{what}.webp"
        im.save(path, quality=q, method=6)
        means.append(
            [round(float(v), 4) for v in (data / 255).mean(axis=(0, 1), dtype="d")]
        )
    print(key, n, means[0], flush=True)


def lettering():
    rng = Random(1712)
    font = TTFont(ROOT / "docs" / "fonts" / "barlow.woff2")
    font.flavor = None
    blob = BytesIO()
    font.save(blob)
    font = ImageFont.truetype(BytesIO(blob.getvalue()), 310)
    size = 2048
    sheet = Image.new("RGBA", (size, size))
    meta = {}

    # Coordinates are top-left, size in multiples of 64. Leave a blank gutter.
    def put(key, pos, span, source):
        x, y = (64 * t + 6 for t in pos)
        w, h = (64 * t - 12 for t in span)
        assert x + w < size and y + h < size
        assert sheet.crop((x - 6, y - 6, x + w + 6, y + h + 6)).getbbox() is None, key
        im = source.convert("RGBA").resize((w, h), Image.Resampling.LANCZOS)
        sheet.paste(im, (x, y))
        meta[key] = [round(v / size, 8) for v in (x, size - y - h, x + w, size - y)]

    def text(key, pos, span, s=None):
        s = s or key
        a, b, c, d = font.getbbox(s)
        im = Image.new("RGBA", (c - a + 4, d - b + 4))
        ImageDraw.Draw(im).text((2 - a, 2 - b), s, fill="white", font=font)
        put(key, pos, span, im)

    for i, k in enumerate(("01", "02", "A", "B")):
        text(k, (i * 6, 0), (6, 7))
    text("07", (24, 0), (8, 6))
    text("DISPATCH", (0, 7), (14, 4))
    text("COLLECT", (14, 7), (13, 4))
    text("C", (27, 7), (5, 5))
    text("BRIDGE", (0, 11), (11, 4))
    text("JUMP", (11, 11), (8, 4))
    text("EXPRESS", (19, 11), (8, 2))
    text("KEEP CLEAR", (19, 13), (10, 2))
    text("DEPOT  04", (0, 15), (12, 3))
    text("SORTING", (12, 15), (10, 3))
    text("CAUTION", (22, 15), (8, 2))
    text("ARRIVALS", (0, 18), (11, 3))
    text("FREIGHT", (11, 18), (9, 3))
    text("R-07", (20, 18), (6, 3))
    text("LIFT", (26, 18), (6, 3))
    text("SOUTH HALL", (0, 30), (10, 2))
    text("W  900  KG", (10, 30), (8, 2))
    text("2.35 m", (18, 30), (6, 2))
    text("2.38 m", (24, 30), (6, 2))

    def draw(key, pos, span, func):
        im = Image.new("RGBA", (640, 640))
        func(ImageDraw.Draw(im))
        put(key, pos, span, im)

    def chevron(d):
        d.polygon(
            [(0, 396), (320, 12), (640, 396), (640, 630), (320, 262), (0, 630)],
            fill="white",
        )

    def arrow(d):
        d.polygon(
            [
                (0, 292),
                (320, 8),
                (640, 292),
                (514, 368),
                (407, 256),
                (407, 628),
                (233, 628),
                (233, 256),
                (126, 368),
            ],
            fill="white",
        )

    def mark(d):
        d.polygon([(36, 401), (340, 45), (605, 45), (300, 401)], fill="white")
        d.polygon(
            [(78, 594), (78, 452), (325, 452), (570, 167), (570, 381), (387, 594)],
            fill="white",
        )

    def caution(d):
        d.polygon([(12, 600), (628, 600), (320, 24)], fill="white")
        d.polygon([(94, 552), (546, 552), (320, 124)], fill=(0, 0, 0, 0))
        d.rounded_rectangle((290, 232, 350, 429), radius=12, fill="white")
        d.ellipse((290, 458, 350, 518), fill="white")

    def dial(d):
        for i in range(60):
            a = i * math.pi / 30

            def pt(r):
                return (320 + math.sin(a) * r, 320 - math.cos(a) * r)

            d.line(
                [pt(304), pt(234 if i % 5 == 0 else 271)],
                fill="white",
                width=22 if i % 5 == 0 else 10,
            )

    def barcode(d):
        d.rectangle((0, 0, 640, 640), fill="#f5efd7")
        d.rectangle((34, 38, 606, 150), fill="#313234")
        for i in range(16):
            w = rng.randrange(4, 24)
            d.rectangle(
                (43 + 34 * i, 48, 43 + 34 * i + w, rng.randrange(86, 144)),
                fill="#f6efdd",
            )
        for x in (38, 240):
            for j in range(6):
                d.rectangle(
                    (x, 184 + j * 27, x + rng.randrange(92, 186), 196 + j * 27),
                    fill="#524c39",
                )
        for j in range(12):
            for i in range(12):
                if rng.random() < 0.5:
                    d.rectangle(
                        (459 + i * 12, 179 + j * 14, 471 + i * 12, 193 + j * 14),
                        fill="#2a2623",
                    )
        x = 39
        while x < 594:
            w = rng.randrange(2, 11)
            d.rectangle((x, 396, x + w, 555), fill="#161717")
            x += w + rng.randrange(3, 10)
        d.line((40, 592, 598, 592), fill="#201e1b", width=7)

    draw("chevron", (0, 21), (5, 4), chevron)
    draw("arrow", (5, 21), (5, 7), arrow)
    draw("logo", (0, 25), (5, 5), mark)
    draw("caution", (10, 21), (5, 5), caution)
    draw("clock", (15, 21), (8, 8), dial)
    draw("awb", (23, 21), (9, 8), barcode)
    text("43", (10, 26), (4, 4))
    sheet.save(OUT / "print.webp", lossless=True, method=6)
    (WORK / "atlas.json").write_text(json.dumps(meta, indent=2), encoding="utf8")


if __name__ == "__main__":
    lettering()
    if "--sheet" not in sys.argv:
        for key, args in SURFACES.items():
            texture(key, *args)
