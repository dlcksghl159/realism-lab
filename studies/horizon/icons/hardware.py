"""Read the actual RGBA8 output. Compare with the analytic reconstruction."""

import gzip
from hashlib import sha256
import json
from pathlib import Path
import sys

from compare import ROOT, W, CASES, INDEX, HEADER, score, tab, render, taps

JOBS = [(*c, 1) for c in CASES] + [(*c, 4) for c in CASES if c[-1] == "premul"]
LABELS = (*HEADER, "grid", "maxByte", "changedByTwo")


def frames(directory=ROOT):
    profile = json.loads((directory / "renderer.json").read_bytes())
    raw = gzip.decompress((directory / "rgba.gz").read_bytes())
    step = W * W * 4
    if (
        len(JOBS) != profile["frames"]
        or len(raw) != step * len(JOBS)
        or profile["sha256"] != sha256(raw).hexdigest()
        or profile["input"] not in INDEX.values()
    ):
        raise ValueError("Wrong capture")
    return profile, {job: raw[i * step : (i + 1) * step] for i, job in enumerate(JOBS)}


def matrix(directory=ROOT):
    profile, data = frames(directory)
    digest = profile["input"]
    for job, img in data.items():
        row = job[:-1]
        grid = job[-1]
        entries, _ = taps(*row[1:5])
        if sum(img[3::4]) != sum(img[k + 3] for k, *_ in entries):
            raise ValueError("Pixel outside measured area")
        worst, changed = "-", "-"
        if grid == 1:
            other = render(row, digest)
            # Omit the exact background from this scan. Check any difference by bytes.
            delta = [abs(a - b) for a, b in zip(img, other) if a != b]
            worst = max(delta, default=0)
            changed = sum(x >= 2 for x in delta)
        yield (digest[:8], *row, *score(row, img), grid, worst, changed)


if __name__ == "__main__":
    path = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT
    print(tab(matrix(path), LABELS), end="")
