"""Extract a small real input for the skill's sequence checker. No video codecs needed."""

import argparse
import json
import sys

from PIL import Image
from layout import RUN, CACHE, HERE, ROOT, W, H, PANELS, RATE, WARM

sys.path.insert(0, str(ROOT / "skills" / "realism-lab" / "scripts"))
import temporal

PARTS = ("reference", "camera", "object_both", "joint", "mask")
FRAMES = range(WARM, WARM + 18)
X, Y, WIDTH, HEIGHT = 272, 48, 144, 108
EXAMPLE = HERE / "example.png"
OUT = CACHE / "example"
SIZE = (len(PARTS) * WIDTH, len(FRAMES) * HEIGHT)


def pack(dest=EXAMPLE):
    """Assemble rounded RGB and the true screen turnover mask before video encoding."""
    out = Image.new("RGB", SIZE)
    for row, i in enumerate(FRAMES):
        with Image.open(CACHE / "atlas" / "both" / "tiles" / f"{i:03d}.png") as atlas:
            if atlas.size != (3 * W, 3 * H) or atlas.mode != "RGB":
                raise ValueError("Invalid atlas")
            for col, part in enumerate(PARTS[:-1]):
                y, x = divmod(PANELS.index(part), 3)
                u, v = x * W + X, y * H + Y
                out.paste(atlas.crop((u, v, u + WIDTH, v + HEIGHT)), (WIDTH * col, HEIGHT * row))
        with Image.open(RUN / "both" / f"turnover-{i:03d}.png") as mask:
            if mask.size != (W, H) or mask.mode != "L":
                raise ValueError("Invalid mask")
            out.paste(
                mask.crop((X, Y, X + WIDTH, Y + HEIGHT)), (WIDTH * (len(PARTS) - 1), HEIGHT * row)
            )
    out.save(dest, optimize=True)


def extract(dest=OUT, source=EXAMPLE):
    """Only write the named sample files inside a dedicated directory."""
    meta = dict(
        scene="air-04",
        camera="both",
        exposure=-0.42,
        lights="locked desk",
        engine="Cycles 4.5.11",
        width=WIDTH,
        height=HEIGHT,
        rate=RATE,
        view="AgX - Medium High Contrast",
        seed=113,
        phase_start=0,
        crop=[X, Y, WIDTH, HEIGHT],
    )
    with Image.open(source) as grid:
        if grid.size != SIZE or grid.mode != "RGB":
            raise ValueError("Invalid example dimensions")
        for col, part in enumerate(PARTS):
            folder = dest / part
            folder.mkdir(parents=True, exist_ok=True)
            if part != "mask":
                (dest / f"{part}.json").write_text(
                    json.dumps(dict(meta, mode=part), indent=2) + "\n", encoding="utf8"
                )
            for row, i in enumerate(FRAMES):
                u, v = WIDTH * col, HEIGHT * row
                tile = grid.crop((u, v, u + WIDTH, v + HEIGHT))
                if part == "mask":
                    tile = tile.convert("L")
                    if any(value not in (0, 255) for _, value in tile.getcolors()):
                        raise ValueError("Expected binary transition mask")
                tile.save(folder / f"{i:03d}.png")


def compare(dest=OUT):
    return {
        part: temporal.compare(
            dest / "reference",
            dest / part,
            mask=dest / "mask",
            meta=[dest / "reference.json", dest / f"{part}.json"],
        )
        for part in PARTS[1:-1]
    }


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument(
        "--pack", action="store_true", help="Rebuild example.png from locally rendered sources"
    )
    opts = p.parse_args()
    if opts.pack:
        pack()
    extract()
    print(json.dumps(compare(), indent=2))
