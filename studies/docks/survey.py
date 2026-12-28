"""Read a window of a fixed public-domain USGS Cloud Optimized GeoTIFF."""

from argparse import ArgumentParser
from hashlib import sha256
import json
from pathlib import Path
from urllib.request import Request, urlopen

import numpy as np
import tifffile

HERE = Path(__file__).resolve().parent
DATA = HERE.parents[1] / ".local/docks"
URL = "https://prd-tnm.s3.amazonaws.com/StagedProducts/Elevation/13/TIFF/historical/n49w122/USGS_13_n49w122_20250813.tif"
OUT = DATA / "survey.npy"


def fetch(folder, download=False):
    manifest = json.loads((HERE / "ranges.json").read_bytes())
    assert manifest["url"] == URL and len(manifest["spans"]) == 7
    names = ["geoheader"] + [f"terrain-{r}.part" for r in range(3, 9)]
    for name, (start, end, digest) in zip(names, manifest["spans"], strict=True):
        dest = folder / name
        if not dest.exists() and download:
            if not (0 <= start < end <= 479441377 and end - start <= 6_000_000):
                raise ValueError("invalid input range")
            req = Request(
                URL,
                headers={
                    "Range": f"bytes={start}-{end - 1}",
                    "User-Agent": "Realism Lab terrain study",
                },
            )
            with urlopen(req, timeout=90) as response:
                if response.status != 206:
                    raise ValueError("server did not supply the requested byte range")
                blob = response.read(end - start + 1)
            if sha256(blob).hexdigest() != digest:
                raise ValueError("unrecognized response")
            folder.mkdir(exist_ok=True, parents=True)
            dest.write_bytes(blob)
        if not dest.exists():
            raise FileNotFoundError(f"Missing {name}. Run survey.py --download first.")
        if (
            dest.stat().st_size != end - start
            or sha256(dest.read_bytes()).hexdigest() != digest
        ):
            raise ValueError(f"changed data in {name}")


def terrain(folder):
    surface = np.empty((3072, 3072), np.float32)
    with tifffile.TiffFile(folder / "geoheader") as tif:
        page = tif.pages[0]
        assert page.tilewidth == page.tilelength == 512 and page.shape == (10812, 10812)
        for row in range(3, 9):
            raw = (folder / f"terrain-{row}.part").read_bytes()
            index = row * 22 + 15
            for col in range(6):
                i = index + col
                at = page.dataoffsets[i] - page.dataoffsets[index]
                data, _, _ = page.decode(raw[at : at + page.databytecounts[i]], i)
                surface[
                    (row - 3) * 512 : (row - 2) * 512, col * 512 : (col + 1) * 512
                ] = data.squeeze()
    assert (
        surface.min() > 130
        and surface.max() < 2600
        and abs(surface[1575, 1881] - 367.059) < 0.002
    )
    return surface


if __name__ == "__main__":
    p = ArgumentParser(description=__doc__)
    p.add_argument(
        "--download",
        action="store_true",
        help="Download seven verified ranges, about 28 MB",
    )
    args = p.parse_args()
    fetch(DATA, args.download)
    h = terrain(DATA)
    np.save(OUT, h)
    print(h.shape, float(h.min()), float(h.max()), sha256(h.tobytes()).hexdigest())
