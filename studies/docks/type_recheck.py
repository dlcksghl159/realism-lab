"""Recompute every crop from original captures with the installed skill's PNG tool."""

import csv
from itertools import pairwise
from pathlib import Path
from tempfile import TemporaryDirectory
import json
import sys
from PIL import Image

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
CACHE = ROOT / ".local/docks/type/raw"
sys.path.insert(0, str(ROOT / "skills/realism-lab/scripts"))
import ink


def verify(folder):
    def mask(im, rect, mode):
        path = folder / "glyph.png"
        im.crop(rect).save(path)
        return ink.coverage(path, mode)

    with (HERE / "type.csv").open(encoding="utf8", newline="") as f:
        records = {
            (r["sample"], int(r["reference"]), r["text"], r["setting"]): r
            for r in csv.DictReader(f)
        }
    compared = 0
    for sample in json.loads((CACHE / "capture.json").read_text())["samples"]:
        name = sample["name"]
        frame = Image.open(CACHE / (name + ".png"))
        for k in (4, 3):
            large = Image.open(CACHE / f"{name}-{k}x.png")
            for method, (x, y, w, h) in zip(
                ("default", "fixed", "matched"), sample["crops"], strict=True
            ):
                for txt, (a, b) in zip(
                    ("heading", "detail", "badge"),
                    pairwise(sample["cuts"]),
                    strict=True,
                ):
                    mode = "black" if txt == "badge" else "white"
                    stats = ink.measure(
                        *mask(frame, (x, y + a, x + w, y + b), mode),
                        *mask(large, (0, k * a, w * k, k * b), mode),
                    )
                    row = records[name, k, txt, method]
                    for key, column in [
                        ("absolute_error_per_reference_ink", "error"),
                        ("ink_ratio", "ink"),
                        ("partial_ink", "partial"),
                        ("reference_partial_ink", "ref_partial"),
                    ]:
                        assert round(stats[key], 7) == float(row[column])
                    compared += 1
    print(compared, "rows verified from original PNG crops")
    assert compared == len(records) == 324


if __name__ == "__main__":
    with TemporaryDirectory(dir=CACHE.parent) as place:
        verify(Path(place))
