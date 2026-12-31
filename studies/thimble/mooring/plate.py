"""Draw the observed board-axis traces and three measured placements. Pillow with WOFF2."""

from functools import lru_cache
from math import floor

from PIL import Image, ImageDraw, ImageFont

from observations import HERE, pictures, traces

S, W, H = 2, 1440, 1110
ink, sand, dark = "#173b3c", "#fbf2df", "#19393d"
teal, rust, ochre, mint = "#116b67", "#b24529", "#fac76f", "#84d5bd"
im = Image.new("RGB", (W * S, H * S), sand)
d = ImageDraw.Draw(im)


@lru_cache(None)
def font(name, size):
    f = ImageFont.truetype(str(HERE.parents[2] / "docs/fonts" / (name + ".woff2")), size * S)
    if name == "instrument":
        f.set_variation_by_axes([600])
    return f


def label(x, y, s, size, face="instrument", color=ink, anchor="l", limit=600):
    opt = dict(anchor=anchor + "m", font=font(face, size))
    pos = (x * S, y * S)
    x0, y0, x1, y1 = d.textbbox(pos, s, **opt)
    assert x0 >= 0 and y0 >= 0 and x1 <= W * S and y1 <= H * S
    assert x1 - x0 <= limit * S, (s, x1 - x0)
    d.text(pos, s, fill=color, **opt)


def line(points, color, width=1):
    d.line(
        [(round(x * S), round(y * S)) for x, y in points],
        fill=color,
        width=round(width * S),
        joint="curve",
    )


def box(x, y, w, h, color):
    d.rectangle(
        (round(x * S), round(y * S), round((x + w) * S) - 1, round((y + h) * S) - 1), fill=color
    )


def ring(x, y, color):
    d.ellipse(
        ((x - 5) * S, (y - 5) * S, (x + 5) * S, (y + 5) * S), fill=sand, outline=color, width=3 * S
    )


frames = traces()
label(44, 52, "Did the boots stay put?", 52, "fraunces", limit=810)
label(1398, 54, "THIMBLE   /   FIVE IDLE LOOPS   /   8 SECONDS", 25, "barlow", teal, "r")
label(46, 110, "Visual root ahead of the collision body in mm", 26)
ring(800, 110, teal)
label(818, 110, "Start and returns", 22)
line([(1108, 110), (1144, 110)], teal, 4)
label(1156, 110, "60 Hz samples", 22)
line([(44, 147), (1396, 147)], "#ccbea4", 2)
label(46, 179, "LOOPS FINISHED", 22, "barlow", teal)
left, step = 314, 152
for i in range(6):
    x = left + i * step
    label(x, 179, str(i), 25, "barlow", teal, "m")
    line([(x, 206), (x, 586)], "#e2d5bc", 1.5)
label(1202, 179, "AT END", 22, "barlow", teal, "m")
label(1340, 179, "PEAK", 22, "barlow", teal, "m")
for i, (path, title, note) in enumerate(
    [
        ("leak", "Drift", "Adds 3 mm each loop"),
        ("reset", "Reset", "Jumps back at zero"),
        ("pulse", "Long pulse", "Peaks on drawing 6"),
        ("needle", "Short pulse", "Peaks between 6 and 7"),
    ]
):
    y = 296 + 94 * i
    color = rust if i == 0 else teal
    samples = [r["origin"][0] - r["body"][0] for r in frames[path]]
    label(45, y - 46, title, 30, "fraunces", ink, limit=248)
    label(46, y - 12, note, 21, "instrument", ink, limit=251)
    line([(left, y), (left + 5 * step, y)], "#bfaf91", 1.5)
    pts = [(left + step * k / 96, y - 5.5 * v) for k, v in enumerate(samples)]
    line(pts, color, 3.5)
    for x, v in pts[::96]:
        ring(x, v, color)
    for x, value in [(1202, samples[-1]), (1340, max(samples))]:
        label(x, y - 28, f"{value:.2f}".rstrip("0").rstrip("."), 32, "fraunces", color, "m")
box(0, 619, W, H - 619, dark)
label(44, 671, "Holding the hips still moves the boots", 36, "fraunces", sand, limit=820)
label(1394, 668, "DRAWING 15    /    INTEGER PLACEMENT", 23, "barlow", ochre, "r")
label(
    45,
    718,
    "Nudge both versions right. The squares show cells at least half covered on row 41.",
    24,
    color=sand,
    limit=1330,
)
raw = list(pictures("Rest"))[15]
mouse = Image.frombytes("RGBA", (48, 48), raw).crop((0, 3, 48, 43))
pinned = frames["pin"][4 * 15]["origin"]
for j, (title, shift, nudge) in enumerate(
    [
        ("Original on both grids", 0, 7 / 32),
        ("Pinned at +6/32 px", pinned[0], 6 / 32),
        ("Pinned at +7/32 px", pinned[0], 7 / 32),
    ]
):
    center = 240 + 480 * j
    color = mint if j < 2 else ochre
    scale = 6
    dx = floor(0.5 + shift * 0.375 + nudge)
    x = center - (28 - dx) * scale
    if j:
        line([(center - 240, 762), (center - 240, 1076)], "#386065", 1.5)
    label(center, 779, title, 25, color=color, anchor="m", limit=402)
    line([(center - 174, 1043), (center + 174, 1043)], "#739691", 1.5)
    thumb = mouse.resize((48 * scale * S, 40 * scale * S), Image.Resampling.NEAREST)
    im.paste(thumb, (x * S, 810 * S), thumb)
    for k in range(22, 33):
        yes = raw[4 * (41 * 48 + k - dx) + 3] >= 128
        box(center + (k - 27) * 23 - 10, 1064, 20, 20, color if yes else "#3a595c")
im.resize((W, H), Image.Resampling.LANCZOS).save(HERE / "five.webp", lossless=True, method=6)
