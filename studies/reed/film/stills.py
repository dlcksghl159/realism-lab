"""Export uncropped film frames and matched crops for the reader."""

from argparse import ArgumentParser
from pathlib import Path
from PIL import Image

chapters = [108, 237, 536, 766, 996, 1243]
# x, y, width and height in the 1920 × 1080 print.
spray = {
    "crown": (651, (697, 285, 672, 448)),
    "leave": (768, (634, 362, 828, 552)),
    "flight": (821, (496, 336, 1008, 672)),
}


def frame(folder, number):
    with Image.open(folder / f"{number:04}.png") as im:
        assert im.size == (1920, 1080)
        return im.convert("RGB")


def write(src, alt, dest):
    dest.mkdir(parents=True, exist_ok=True)
    frame(src, 264).save(dest / "look.webp", quality=95, method=6)
    for i, num in enumerate(chapters):
        im = frame(src, num)
        im = im.resize((352, 198), Image.Resampling.LANCZOS)
        im.save(dest / f"shot-{i + 1}.webp", quality=91)
    for key, (num, rect) in spray.items():
        x, y, w, h = rect
        assert 0 <= x <= 1920 - w and 0 <= y <= 1080 - h
        for folder, name in [(alt, "a"), (src, "b")]:
            im = frame(folder, num)
            crop = im.crop((x, y, x + w, y + h))
            crop.save(dest / f"{key}-{name}.webp", quality=96, method=6)


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("master", type=Path)
    parser.add_argument("original", type=Path)
    parser.add_argument("dest", type=Path)
    parser.add_argument("--media", type=Path)
    opt = parser.parse_args()
    write(opt.master, opt.original, opt.dest)
    if opt.media:
        opt.media.mkdir(parents=True, exist_ok=True)
        for name, i, size in [("dive", 2, (960, 540)), ("return", 5, (768, 432))]:
            picture = frame(opt.master, chapters[i]).resize(
                size, Image.Resampling.LANCZOS
            )
            picture.save(opt.media / (name + ".webp"), quality=93, method=6)
