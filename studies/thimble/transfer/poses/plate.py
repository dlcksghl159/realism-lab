"""Assemble the recorded plates and measured guides. Pillow 9.5 and NumPy."""

import argparse
from functools import lru_cache
from hashlib import sha256
import json
from math import dist
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

W, H = 1560, 1032
S = 2
SIDE = 504
TOP = 219
CENTERS = (268, 780, 1292)
MODES = ("plain", "restart", "full")
PETROL = "#173f42"
PAPER = "#fff2d9"
GOLD = "#fac970"
PLUM = "#8b4225"
INK = "#193c40"
SEA = "#1a6860"
CREAM = "#fff7e4"
MINT = "#91e3c9"
FONT = {"label": "segoeuib.ttf", "text": "segoeui.ttf", "heading": "georgiab.ttf"}


def pixel(v):
    return round(S * v)


def scaled(p):
    return tuple(pixel(t) for t in p)


def world(rows, node, xyz=(0, 0, 0)):
    # Blender matrices have translations in metres. Offsets here are mm.
    return np.asarray(rows[node])[:3] @ np.array([*xyz, 1000.0])


def art_coords(data, center, position):
    # Project through the recorded camera, without the half pixel snap.
    lens = np.array(data["camera"])
    xy = lens[:3, :2].T @ (position - lens[:3, 3] * 1000)
    x, y = xy * SIDE / data["view"][3]
    return center + x, TOP + SIDE / 2 - y


def paint(folder, fonts):
    data = json.loads((folder / "worlds.json").read_bytes())
    y, x = np.ogrid[:H, :W]
    paper = np.empty((H, W, 3), dtype=np.uint8)
    c = np.clip(((x - W * 0.5) / (W * 0.78)) ** 2 + ((y - 353) / 600) ** 2, 0, 1)
    for j, (a, b) in enumerate(zip((255, 248, 228), (225, 202, 167))):
        paper[:, :, j] = a + (b - a) * c
    im = (
        Image.fromarray(paper)
        .resize((S * W, S * H), Image.Resampling.BICUBIC)
        .convert("RGBA")
    )
    d = ImageDraw.Draw(im)

    @lru_cache(None)
    def font(size, face):
        return ImageFont.truetype(str(fonts / FONT[face]), pixel(size))

    def text(p, msg, size, color=INK, face="text", anchor="lm"):
        f = font(size, face)
        box = d.textbbox(scaled(p), msg, font=f, anchor=anchor)
        assert min(box) >= 0 and box[2] < S * W and box[3] < S * H, (msg, box)
        d.text(scaled(p), msg, fill=color, font=f, anchor=anchor)

    def line(a, b, color, width=1):
        d.line(scaled((*a, *b)), fill=color, width=pixel(width))

    def dash(a, b, color, width=1, period=9, part=0.55):
        a, b = np.array(a), np.array(b)
        length = dist(a, b)
        if length < 1:
            return
        delta = (b - a) / length
        for t in np.arange(0, length, period):
            line(
                a + t * delta, a + min(length, t + period * part) * delta, color, width
            )

    def dot(p, r, fill, edge=None, width=1):
        x, y = p
        d.ellipse(scaled((x - r, y - r, x + r, y + r)), fill, edge, pixel(width))

    def draw_model(name, center, top, side):
        path = folder / (name + ".png")
        assert sha256(path.read_bytes()).hexdigest() == data["frames"][name]["png"]
        with Image.open(path) as photo:
            assert photo.size == (data["size"],) * 2 and photo.mode == "RGBA"
            sharp = photo.resize((pixel(side), pixel(side)), Image.Resampling.LANCZOS)
        im.alpha_composite(sharp, scaled((center - side / 2, top)))

    d.rectangle(scaled((0, 0, W, 157)), fill=PETROL)
    d.rectangle(scaled((0, 157, W, 163)), fill="#dcb777")
    draw_model("run", 104, -5, 172)
    line((216, 31), (216, 127), "#51706b", 1.5)
    text((251, 48), "RUN 11    /    REST 0", 23, GOLD, "label")
    text((248, 101), "Did the whole pose come back?", 52, PAPER, "heading")
    text((1518, 56), "GODOT 4.8    ·    60 Hz", 22, GOLD, "label", "rm")
    text((1518, 101), "Three copies of one model", 24, PAPER, "text", "rm")

    source = Path(__file__).resolve().parent.parent.parent / "studio" / "poses.json"
    rest = next(
        p
        for p in json.loads(source.read_bytes())
        if p["action"] == "rest" and not p["step"]
    )
    goal = np.array(rest["joint"]) + np.array([0.0, 0.0, 4.0])
    foot = art_coords(data, 0, np.zeros(3))[1]
    guide = art_coords(data, 0, goal)[1]
    d.rectangle(scaled((0, foot, W, 771)), fill="#eddcbf")
    for center in (524, 1036):
        dash((center, 188), (center, 748), "#c8b898", 1.5, 9, 0.34)
    for center in CENTERS:
        for i in range(-26, 27):
            mark = center + i * (2 * SIDE / data["view"][3])
            line((mark, foot), (mark, foot + (10 if i % 5 == 0 else 5)), "#af9062", 1)
        line((center - 239, foot), (center + 239, foot), "#ac8b58", 1.5)
        dash((center - 234, guide), (center + 234, guide), "#66928a", 1.7, 9, 0.55)
    guides = {}
    for center, name, title in zip(
        CENTERS, MODES, ("Play Rest", "Restart helper", "Fill missing tracks")
    ):
        joints = data["frames"][name]["joints"]
        centerline = world(joints, "Chest")
        drop = goal[2] - centerline[2]
        low = drop > 0.05
        text((center, 207), title, 31, INK, "label", "mm")
        # A diffuse studio shadow is illustrative. Position guides use the matrix data.
        shade = Image.new("RGBA", im.size)
        for which in ("Far", "Near"):
            boot = world(joints, "Boot " + which, (3.12, 0, 0))
            x, _ = art_coords(data, center, boot)
            ImageDraw.Draw(shade).ellipse(
                scaled((x - 49, foot - 4, x + 49, foot + 6)),
                fill=(83, 52, 26, int(130 / (1 + boot[2]))),
            )
        im.alpha_composite(shade.filter(ImageFilter.GaussianBlur(pixel(6))))
        draw_model(name, center, TOP, SIDE)
        cx, cy = art_coords(data, center, centerline)
        if low:
            line((cx - 10, guide), (cx + 10, guide), CREAM, 2.4)
            line((cx, cy), (cx, guide), CREAM, 2.4)
        dot((cx, cy), 8, INK, CREAM, 1.6)
        dot((cx, cy), 4, GOLD if low else MINT)
        label = f"Chest {drop:.0f} mm low" if low else "Chest on target"
        text((center, 730), label, 28, PLUM if low else SEA, "label", "mm")
        guides[name] = dict(chest=[cx, cy], target=guide, drop=drop)

    d.rectangle(scaled((0, 771, W, H)), fill=PETROL)
    text((43, 809), "NEAR ANKLE    /    SIDE VIEW", 21, GOLD, "label")
    dot((928, 809), 7, PAPER)
    text((946, 808), "Shin end", 21, PAPER)
    dot((1106, 809), 10, None, GOLD, 3)
    text((1125, 808), "Boot socket", 21, PAPER)
    dash((1306, 809), (1350, 809), "#ff8760", 3, 10)
    text((1366, 808), "Separation", 21, PAPER)
    line((40, 846), (1520, 846), "#537370")
    for c in (524, 1036):
        line((c, 870), (c, 1004), "#537370")
    for center, name in zip(CENTERS, MODES):
        joints = data["frames"][name]["joints"]
        key = "Boot Near"
        pts = dict(
            knee=world(joints, "Knee Near"),
            shin=world(joints, "Knee Near", (0, 0, -10.84)),
            socket=world(joints, key, (0, 0, 6.86)),
            heel=world(joints, key, (-5.07, 0, 0)),
            front=world(joints, key, (11.31, 0, 0)),
            base=world(joints, key),
        )
        gap = dist(pts["shin"], pts["socket"])
        side = {k: (center - 76 + v[0] * 6.5, 993 - v[2] * 6.5) for k, v in pts.items()}
        guides[name].update(profile=side, gap=gap)
        dash((center - 225, 993), (center + 49, 993), "#82938a", 1.2, 8)
        line(side["knee"], side["shin"], PAPER, 6)
        dot(side["knee"], 7, PETROL, PAPER, 2)
        line(side["heel"], side["front"], GOLD, 7)
        for k in ("heel", "front"):
            dot(side[k], 3.5, GOLD)
        line(side["base"], side["socket"], GOLD, 3.5)
        if gap > 0.05:
            dash(side["socket"], side["shin"], "#ff8760", 3.5, 11)
        dot(side["socket"], 11, PETROL, GOLD, 3.5)
        dot(side["shin"], 5.5, PAPER)
        reading = f"{gap:.2f} mm" if gap > 0.01 else "< 0.01 mm"
        text(
            (center + 149, 921),
            reading,
            29,
            GOLD if gap > 0.01 else MINT,
            "label",
            "mm",
        )
        text((center + 149, 958), "apart", 21, PAPER, "text", "mm")
    output = im.convert("RGB").resize((W, H), Image.Resampling.LANCZOS)
    return output, guides


def main():
    args = argparse.ArgumentParser()
    args.add_argument("plates", type=Path)
    args.add_argument("--out", type=Path, required=True)
    args.add_argument("--fonts", type=Path, default=Path("C:/Windows/Fonts"))
    opts = args.parse_args()
    im, info = paint(opts.plates, opts.fonts)
    opts.out.mkdir(exist_ok=True, parents=True)
    with (opts.out / "return.webp").open("xb") as f:
        im.save(f, "WEBP", lossless=True, method=6)
    info["sha256"] = sha256((opts.out / "return.webp").read_bytes()).hexdigest()
    with (opts.out / "guides.json").open("x", encoding="utf8", newline="\n") as f:
        json.dump(info, f, separators=(",", ":"))
        f.write("\n")


if __name__ == "__main__":
    main()
