"""Draw the plate from the measured samples, using Pillow with WOFF2 support."""

import csv
from functools import lru_cache
from math import cos, floor, radians, sin
from zipfile import ZipFile

from PIL import Image, ImageDraw, ImageFont

from toy import FILE, HERE, PLATES, area, common, read

W, H, S = 1536, 1380, 2
ink, paper, slate = "#203f40", "#f9f2e1", "#2c3a40"
gold, mint, light = "#ffcd77", "#9be6cf", "#fff6df"
line, pale, accent = "#cbc6af", "#bccac6", "#ad4c2a"
straw, sea, deep = "#f4c380", "#94dbc8", "#2b766f"
columns = (270, 768, 1266)
canvas = Image.new("RGB", (S * W, S * H), paper)
draw = ImageDraw.Draw(canvas)


@lru_cache(None)
def font(face, size):
    f = ImageFont.truetype(str(FILE.parents[1] / "fonts" / (face + ".woff2")), size * S)
    if face == "instrument":
        f.set_variation_by_axes([580])
    return f


def label(x, y, text, size, color, face="instrument", align="m", limit=455):
    f = font(face, size)
    box = draw.textbbox((x * S, y * S), text, font=f, anchor=align + "m")
    assert (
        min(box[:2]) >= 0 and box[2] < W * S and box[3] < H * S and box[2] - box[0] <= limit * S
    ), (text, box)
    draw.text((x * S, y * S), text, color, font=f, anchor=align + "m")


def xy(points):
    return [(round(x * S), round(y * S)) for x, y in points]


def stroke(points, fill, width=1):
    draw.line(xy(points), fill=fill, width=round(S * width), joint="curve")


def rect(x, y, w, h, fill):
    draw.rectangle(
        (round(x * S), round(y * S), round((x + w) * S) - 1, round((y + h) * S) - 1), fill
    )


def dot(x, y, r, fill):
    draw.ellipse(xy([(x - r, y - r), (x + r, y + r)]), fill)


def arrow(x, y, sign, color):
    stroke([(x - 22 * sign, y), (x + 19 * sign, y)], color, 3)
    stroke([(x + 8 * sign, y - 10), (x + 20 * sign, y), (x + 8 * sign, y + 10)], color, 3)


def dash(x1, x2, y, color):
    for x in range(int(x1), int(x2) - 6, 15):
        stroke([(x, y), (x + 7, y)], color, 1.5)


def sprite(z, center, k, side, caption, old):
    # Integer blit at cursor zero. The raw RGB is already composited over slate.
    source = Image.frombytes("RGBA", (48, 48), z.read(f"48-0-13-{k:02d}.rgba"))
    pivot = 426 * 48 / 768
    if side < 0:
        source = source.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
        pivot = 48 - pivot
    origin = floor(0.5 - pivot)
    y0, zoom = 167, 8
    im = source.convert("RGB").resize((48 * zoom * S, 48 * zoom * S), Image.Resampling.NEAREST)
    canvas.paste(im, ((center + origin * zoom) * S, y0 * S))
    color = gold if side > 0 else mint
    label(center - 30, 174, caption, 30, light, "barlow")
    arrow(center + 130, 174, side, color)
    line_y = floor(666 * 48 / 768)
    mask = {i + origin for i in range(48) if source.getpixel((i, line_y))[3] >= 128}
    row = y0 + (line_y + 1) * zoom
    dash(center - 197, center - 49, row, pale)
    dash(center + 51, center + 205, row, pale)
    for sign in (-1, 1):
        stroke([(center + 48 * sign, row + 1), (center + 126 * sign, row + 30)], pale)
    for j in range(-6, 6):
        rect(center + 21 * j + 1, row + 31, 19, 25, color if j in mask else "#425961")
    start, end = center + 21 * min(old), center + 21 * (max(old) + 1)
    stroke([(start, row + 62), (start, row + 69), (end, row + 69), (end, row + 62)], gold, 2)
    if side > 0:
        main, sub = "Before the turn", "6 occupied desk cells"
    else:
        dx = abs(raw[12]["near"][0] + raw[k * 4]["near"][0])
        main, sub = f"{dx:.2f} mm center shift", f"{len(mask ^ old)} cells changed"
    label(center, 607, main, 29, light, "fraunces")
    label(center, 645, sub, 25, color)


def shape(poly, x, y, scale):
    return [(x + scale * u, y - scale * v) for u, v in poly]


def sole_panel(j, tick, foot, caption):
    x = columns[j]
    label(x, 845, caption, 30, ink, "barlow")
    old = raw[12]["near"]
    a, b, _ = raw[round(tick * 4)][foot]
    dx, dy = -a - old[0], -b - old[1]
    turned = [(-u + dx, -v + dy) for u, v in sole]
    both = common(sole, turned)
    ratio = area(both) / (area(sole) + area(turned) - area(both))
    scale = 14
    y = 1113 if j == 0 else 1025
    near = shape(sole, x, y, scale)
    far = shape(turned, x, y, scale)
    shared = shape(both, x, y, scale)
    dash(x - 184, x + 184, y, line)
    if not j:
        dash(x - 184, x + 184, y - scale * dy, line)
    draw.polygon(xy(near), straw)
    draw.polygon(xy(far), sea)
    if shared:
        draw.polygon(xy(shared), deep)
    stroke(far + [far[0]], ink, 2)
    stroke(near + [near[0]], accent, 2)
    for p, q, c in [(x + scale * 8.19, y, accent), (x + scale * (dx - 8.19), y - scale * dy, ink)]:
        dot(p, q, 9, paper)
        dot(p, q, 6, c)
    if not j:
        stroke([(x, y - 10), (x, y - scale * dy + 10)], ink, 2)
        for height in (y, y - scale * dy):
            dot(x, height, 6, ink)
            dot(x, height, 3, paper)
        rect(x - 66, y - scale * dy / 2 - 17, 132, 34, paper)
        label(x, y - scale * dy / 2, "12.56 mm", 23, ink)
    else:
        for p, c in [(x, accent), (x + scale * dx, ink)]:
            stroke([(p, y - 17), (p, y + 17)], paper, 6)
            stroke([(p, y - 17), (p, y + 17)], c, 3)
        label(x, 906, f"{abs(dx):.4f} mm center shift" if j == 2 else "Centers coincide", 24, ink)
        label(
            x,
            1156,
            f"{abs(16.38 - dx):.4f} mm toe shift" if j == 2 else "16.38 mm toe shift",
            24,
            ink,
        )
    label(x, 1230, f"{ratio:.2%} overlap", 33, deep if j else accent, "fraunces")


raw, sole, _ = read(quarters=True)
rect(0, 0, W, 692, slate)
label(54, 60, "Six pixels hide a slide", 57, light, "fraunces", "l", 1040)
label(1481, 58, "THIMBLE    /    48 PX    /    ENLARGED 8 TIMES", 24, gold, "barlow", "r", 540)
label(
    55,
    112,
    "One instant, three drawings. The gold bracket marks the original cells on the desk row.",
    27,
    pale,
    "instrument",
    "l",
    1426,
)
with ZipFile(PLATES) as z:
    for center, k, sign, name in zip(
        columns, (3, 3, 5), (1, -1, -1), ("INCOMING   /   03", "MIRROR   /   03", "MIRROR   /   05")
    ):
        sprite(z, center, k, sign, name, set(range(-3, 3)))
for x in (519, 1017):
    stroke([(x, 159), (x, 655)], "#536770", 1)
    stroke([(x, 830), (x, 1258)], line, 1)
label(54, 747, "Turn the toy in 3D", 47, ink, "fraunces", "l", 780)
label(
    55,
    792,
    "Look down at the flat part of the sole. Both dots mark toes.",
    26,
    ink,
    "instrument",
    "l",
    1360,
)
for x, name, c in [(940, "Before", straw), (1113, "After", sea), (1264, "Shared", deep)]:
    rect(x, 734, 32, 24, c)
    label(x + 42, 746, name, 24, ink, "instrument", "l")
for j, (tick, f, caption) in enumerate(
    [
        (5, "near", "SAME BOOT   /   05"),
        (17, "far", "OTHER BOOT   /   17"),
        (17.25, "far", "OTHER BOOT   /   17.25"),
    ]
):
    sole_panel(j, tick, f, caption)
stroke([(54, 1280), (W - 54, 1280)], line, 2)
label(
    55,
    1328,
    "Overlap measures the shared area as a fraction of the union. A better score can move the center.",
    26,
    ink,
    "instrument",
    "l",
    1430,
)
canvas.resize((W, H), Image.Resampling.LANCZOS).save(HERE / "slide.webp", lossless=True, method=6)

# A second plate uses the GPU-free ray samples of the shipped toy.
H = 792
canvas = Image.new("RGB", (S * W, S * H), paper)
draw = ImageDraw.Draw(canvas)
rect(0, 0, W, 550, slate)
label(54, 59, "A hidden nose can pass", 54, light, "fraunces", "l", 1060)
label(1480, 59, "TICK 03    /    PERSPECTIVE    /    48 PX", 25, gold, "barlow", "r", 530)
label(
    55,
    115,
    "The command points right in the workshop. Rings mark the nose. Arrows show screen direction.",
    27,
    pale,
    "instrument",
    "l",
    1430,
)
with (HERE / "rays.tsv").open(encoding="utf8") as fh:
    data = [row for row in csv.DictReader(fh, delimiter="\t") if row["i"] == "3"]
strip = Image.frombytes("RGB", (48, 144), (HERE / "rays.rgb").read_bytes())
for j, (x, info) in enumerate(zip(columns, data)):
    z, top = 7, 160
    image = strip.crop((0, j * 48, 48, j * 48 + 48))
    canvas.paste(
        image.resize((48 * z * S, 48 * z * S), Image.Resampling.NEAREST),
        ((x - z * 24) * S, top * S),
    )
    label(
        x,
        173,
        ("PROFILE   /   FACING RIGHT", "84°   /   FACING RIGHT", "84°   /   FACING LEFT")[j],
        29,
        light,
        "barlow",
    )
    theta = radians(int(info["deg"]))
    sign = int(info["face"])
    a, b, h = raw[12]["tip"]
    f = z * 48 / 128 * 380 / (380 - sign * (sin(theta) * a - cos(theta) * b))
    u = x + f * sign * (cos(theta) * a + sin(theta) * b)
    v = top + z * 24 - f * (h - 47)
    for r, col in [(17, ink), (15, light)]:
        draw.ellipse(xy([(u - r, v - r), (u + r, v + r)]), outline=col, width=S * 2)
    label(x, 502, info["nosePixels"] + (" nose pixel" if j == 0 else " nose pixels"), 26, gold)

    def dx(a, b, h):
        return (
            z
            * 48
            / 128
            * 380
            * sign
            * (cos(theta) * a + sin(theta) * b)
            / (380 - sign * (sin(theta) * a - cos(theta) * b))
        )

    hx, hy, hz = raw[12]["head"]
    before = dx(hx, hy, hz)
    values = {
        "axis": (dx(hx + sign * 25.04, hy, hz) - before) / z,
        "tip": (dx(a, b, h) - before) / z,
    }
    for key, msg, y, c in [
        ("axis", "Target", 603, ink),
        ("tip", "Nose", 651, deep if j != 1 else accent),
    ]:
        val = values[key]
        assert abs(float(info[key]) - val) < 0.0001
        label(x - 90, y, msg, 25, c, "instrument", "r")
        arrow(x - 21, y, 1 if val > 0 else -1, c)
        label(x + 39, y, f"{val:+.3f} px", 25, c, "instrument", "l")
    label(
        x,
        726,
        ("Match", "Disagreement", "False match")[j],
        34,
        deep if not j else accent,
        "fraunces",
    )
for x in (519, 1017):
    stroke([(x, 163), (x, 515)], "#536770", 1)
    stroke([(x, 583), (x, 752)], line, 1)
canvas.resize((W, H), Image.Resampling.LANCZOS).save(HERE / "nose.webp", lossless=True, method=6)
