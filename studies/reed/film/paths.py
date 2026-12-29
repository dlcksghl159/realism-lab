"""Pack matching frame pairs for the web study. Requires Pillow with WebP."""

import argparse
import csv
import json
from pathlib import Path
from PIL import Image, ImageChops, ImageStat

moves = {"dive": 537, "rise": 794, "home": 1242}
half = 24
block = 6
width, height = 608, 342
sequence = [j for cut in moves.values() for j in range(cut - half, cut + half)]


def frame(folder, i):
    with Image.open(folder / f"{i:04}.png") as img:
        assert img.size == (704, 396)
        return img.convert("RGB")


def pack(root, dest, record):
    trials = ["a", "c", "b"]
    paths = [root / f"move{k}" for k in trials]
    flags = [json.loads((folder / "settings.json").read_text()) for folder in paths]
    assert [item["connected"] for item in flags] == [False, True, True]
    assert [item.get("hardCamera", False) for item in flags] == [False, True, False]
    for k in [
        "n",
        "ticks",
        "grade",
        "gem",
        "diameter",
        "w",
        "h",
        "skip",
        "fps",
        "splash",
        "build",
    ]:
        assert len({f[k] for f in flags}) == 1
    if dest:
        dest.mkdir(exist_ok=True, parents=True)
    rows = []
    for key, cut in moves.items():
        last = None
        tile = Image.new("RGB", (width * 2, height * block))
        for j, i in enumerate(range(cut - half, cut + half)):
            images = [frame(path, i) for path in paths]
            if last:
                errors = [
                    round(
                        sum(ImageStat.Stat(ImageChops.difference(img, old)).mean) / 3, 5
                    )
                    for img, old in zip(images, last, strict=True)
                ]
                rows.append([key, i, *errors])
                if i == cut:
                    print(key, i, " / ".join(map(str, errors)))
            last = images
            if not dest:
                continue
            for side, img in enumerate(images[1:]):
                tile.paste(
                    img.resize((width, height), Image.Resampling.LANCZOS),
                    (side * width, (j % block) * height),
                )
            if j % block == block - 1:
                tile.save(dest / f"{key}-{j // block}.webp", quality=85, method=5)
        if dest:
            board = Image.new("RGB", (1408, 792))
            for col, i in enumerate([cut - 1, cut]):
                for row, path in enumerate(paths[1:]):
                    board.paste(frame(path, i), (704 * col, 396 * row))
            board.save(dest / f"{key}.webp", quality=92)
    if record:
        with record.open("w", encoding="utf-8", newline="") as f:
            w = csv.writer(f, lineterminator="\n")
            w.writerow(["move", "frame", "original", "hardCamera", "joined"])
            w.writerows(rows)


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("root", type=Path)
    ap.add_argument("--d3d11", action="store_true")
    ap.add_argument("--render", action="store_true")
    ap.add_argument("--out", type=Path)
    ap.add_argument("--csv", type=Path)
    args = ap.parse_args()
    if args.render:
        import subprocess

        for name, flags in [("a", ["--unjoined"]), ("b", []), ("c", ["--hard-camera"])]:
            subprocess.run(
                [
                    "node",
                    str(Path(__file__).with_name("shoot.mjs")),
                    "--study",
                    *(["--d3d11"] if args.d3d11 else []),
                    *flags,
                    "--only=" + ",".join(map(str, sequence)),
                    "--out=" + str(args.root / f"move{name}"),
                ],
                check=True,
            )
    pack(args.root, args.out, args.csv)
