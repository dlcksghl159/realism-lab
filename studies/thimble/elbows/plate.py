"""Plot two true sections and the sampled comparisons. Requires Pillow and WOFF2 support."""

from functools import lru_cache
import csv
import json
from math import sqrt
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

from section import intersections

HERE = Path(__file__).resolve().parent
S, W, H = 2, 1560, 1320
paper, cream, slate, ink = "#f7edda", "#fff9ea", "#203d40", "#173c40"
gold = "#ffd07c"
dark, sea, rust = "#125755", "#2d9386", "#b74e30"
red = "#eb4225"
art = Image.new("RGB", (S * W, S * H), paper)


@lru_cache(None)
def font(which, size):
    file = HERE.parents[2] / "docs" / "fonts" / (which + ".woff2")
    result = ImageFont.truetype(str(file), size * S)
    if which == "instrument":
        result.set_variation_by_axes([600])
    return result


def coords(points):
    return [(round(x * S), round(y * S)) for x, y in points]


def line(im, points, color, width=1):
    ImageDraw.Draw(im).line(coords(points), color, width=round(width * S), joint="curve")


def block(im, x, y, w, h, color):
    ImageDraw.Draw(im).rectangle(coords([(x, y), (x + w - 1 / S, y + h - 1 / S)]), color)


def dot(im, x, y, r, color):
    ImageDraw.Draw(im).ellipse(coords([(x - r, y - r), (x + r, y + r)]), fill=color)


def text(im, x, y, msg, size, fill=ink, face="instrument", align="l", limit=600):
    f = font(face, size)
    d = ImageDraw.Draw(im)
    rect = d.textbbox((x * S, y * S), msg, font=f, anchor=align + "m")
    assert min(rect[:2]) >= 0 and rect[2] <= im.width and rect[3] <= im.height
    assert rect[2] - rect[0] <= limit * S, (msg, rect)
    d.text((x * S, y * S), msg, fill, font=f, anchor=align + "m")


def patch(im, points, color, border, texture=None):
    d = ImageDraw.Draw(im)
    d.polygon(coords(points), fill=color)
    if texture:
        mask = Image.new("1", im.size, 0)
        ImageDraw.Draw(mask).polygon(coords(points), fill=1)
        overlay = im.copy()
        for x in range(-720, 850, 14):
            line(overlay, [(x, 580), (x + 490, 0)], texture)
        im.paste(overlay, (0, 0), mask)
    line(im, points, border, 2)


def panel(section, wrist, turned):
    im = Image.new("RGB", (720 * S, 584 * S), cream)
    scale = 27.5

    def pt(x, z):
        return 351 + (x - 21.5) * scale, 281 - (z - 44) * scale * sqrt(1.04)

    def stroke(points, c, w):
        line(im, [pt(*p) for p in points], c, w)

    def label(x, z, name, c, guide):
        text(im, *pt(x, z), name, 24, c, align="m")
        if guide:
            stroke(guide, c, 1.5)
            dot(im, *pt(*guide[-1]), 2.7, c)

    colors = {
        "Last": ("#d0945e", "#8f542c", "#bd7a40"),
        "Cloth": ("#5395ba", "#245279", None),
        "Hazelnut": ("#eabe7c", "#8e522a", "#e1b371"),
        "Muzzle Far": ("#f6d9a5", "#ba895a", None),
        "Muzzle Near": ("#fce5bb", "#b9895e", None),
        "Velvet nose": ("#74392d", "#4e2e2b", None),
        "Paw": ("#ebab78", "#a1542e", None),
        "Thumb": ("#ffc492", "#a1542e", None),
    }
    for part, p in section:
        if part in colors:
            assert p[0] == p[-1]
            patch(im, [pt(*a) for a in p], *colors[part])
    for part, color, w in (("Sleeve", sea, 6), ("Cuff", dark, 7), ("Slip stitch", dark, 2)):
        for n, p in section:
            if n == part:
                stroke(p, cream, w + 2)
                stroke(p, color, w)
    label(13, 51.7, "Face", ink, None)
    label(28.8, 42.7, "Mitten", rust, [(27.3, 42.6), (26.4, 42.6), (25.6, 43.4)])
    label(27.4, 37.9, "Cloth", "#194e75", [(26.1, 37.8), (24.8, 37.8), (24.1, 36.0)])
    label(20.7, 34.7, "Wood", "#583421", None)
    if turned:
        label(12.0, 40.8, "Sleeve", dark, [(13.65, 40.8), (14.68, 40.8)])
        label(12.0, 46, "Cuff", dark, [(13.15, 46), (15.0, 46), (15.85, 45.5)])
    else:
        label(12.0, 40.8, "Sleeve", dark, [(13.65, 40.8), (16.5, 40.8), (17.59, 40.63)])
        label(12.0, 46, "Cuff", dark, [(13.15, 46), (15.3, 46), (16.58, 46.84)])
    x, y = pt(wrist[0], wrist[2])
    for r, c in [(12, slate), (9, gold), (3, ink)]:
        dot(im, x, y, r, c)
    for _, _, q in intersections(section):
        x, y = pt(*q)
        dot(im, x, y, 6.5, cream)
        dot(im, x, y, 4.6, red)
    stroke([(10.7, 34.2), (12.7, 34.2)], ink, 3)
    text(im, *pt(11.7, 35.0), "2 mm", 20, align="m")
    return im


def table(file):
    with (HERE / file).open(encoding="utf8") as f:
        return [
            r
            for r in csv.DictReader(f, delimiter="\t")
            if r["setup"] == "high" and r["tick"] == "102"
        ]


meta = json.loads((HERE / "markers.json").read_bytes())
pose = next(p for p in meta["poses"] if p["trial"] == "high" and p["tick"] == 102)
sections = json.loads((HERE / "sections.json").read_bytes())
block(art, 0, 0, W, 165, slate)
text(art, 46, 61, "One wrist, two bends", 56, cream, "fraunces", limit=950)
text(art, 1510, 60, "THIMBLE    /    HIGH    /    A102", 27, gold, "barlow", "r")
text(art, 47, 122, "A section through the same wrist", 27, cream, limit=660)
dot(art, 872, 122, 9, gold)
dot(art, 872, 122, 3, ink)
text(art, 895, 122, "Fixed wrist", 26, cream)
dot(art, 1138, 122, 9, cream)
dot(art, 1138, 122, 6, red)
text(art, 1160, 122, "Surface crossings", 26, cream)
for col, angle in enumerate((0, 60)):
    x = 44 + 752 * col
    art.paste(panel(sections[str(angle)], pose["wrist"], col), (x * S, 259 * S))
    text(art, x + 8, 214, "+60°" if col else "0°", 38, rust, "fraunces")
    text(
        art,
        x + 128,
        214,
        "Sleeve meets cloth and wood" if col else "Cuff meets face",
        32,
        ink,
        "fraunces",
    )
line(art, [(44, 882), (1516, 882)], "#cfc1a7", 2)
text(art, 45, 934, "Which bends pass?", 37, ink, "fraunces")
text(art, 1515, 933, "36 SAMPLES    /    10° SPACING", 24, dark, "barlow", "r")

grid = list(range(-180, 180, 10))
rows = []
for row in table("arcs.tsv"):
    mask = json.loads(row["degrees"])
    rows.append([any(lo <= a <= hi for lo, hi in mask) for a in grid])
tested = table("surfaces.tsv")
assert [int(item["deg"]) for item in tested] == grid
rows.append([r["face"] == "0" for r in tested])
rows.append([r["face"] == r["wood"] == r["cloth"] == "0" for r in tested])
x0, step = 429, 27
for i, a in enumerate(grid):
    x = x0 + step * i
    if a % 60 == 0:
        text(art, x, 991, f"{a:+d}°" if a else "0°", 23, rust if a in (0, 60) else ink, align="m")
    if a in (0, 60):
        block(art, x - step / 2, 1014, step, 198, "#e39b73")
names = [
    "One ball for the face",
    "Four covering balls",
    "Sleeve clear of face",
    "Also clear of cloth and wood",
]
for i, (name, row) in enumerate(zip(names, rows)):
    y = 1037 + 51 * i
    text(art, 49, y, name, 24, ink, limit=347)
    for k, yes in enumerate(row):
        block(art, x0 + step * k - 11, y - 14, 22, 28, sea if yes else "#d9d4c4")
    text(art, 1498, y, str(sum(row)), 29, dark if any(row) else rust, "fraunces", "r")
block(art, 51, 1249, 19, 24, sea)
text(
    art,
    86,
    1260,
    "Green marks a pass on that row. The last two rows use mesh surfaces.",
    25,
    ink,
    limit=1400,
)
art.resize((W, H), Image.Resampling.LANCZOS).save(HERE / "one-wrist.webp", lossless=True, method=6)
