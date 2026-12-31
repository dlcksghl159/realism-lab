"""Track a bright handle and two playheads on one row of each original and trial."""

import argparse
from collections import Counter
from hashlib import sha256
from pathlib import Path
import re

from check import FF, FILMS, archive, require, run, source


# For cutoffs 160, 192 and 208, count half-pixel and one-pixel differences.
# The counts include repeated positions during holds.
EXPECTED = {
    "desk-crf20.mp4": [(16, 0), (19, 1), (46, 0)],
    "desk-crf22.mp4": [(43, 0), (15, 1), (26, 0)],
    "desk.ko-crf20.mp4": [(11, 0), (23, 1), (22, 0)],
    "desk.ko-crf22.mp4": [(24, 2), (25, 0), (53, 0)],
    "hinge-crf18.mp4": [(0, 0), (2, 0), (2, 0)],
    "hinge-crf20.mp4": [(0, 0), (1, 0), (1, 0)],
}


def scan(raw, desk):
    first, y = (240, 487) if desk else (0, 1007)
    graph = f"trim=start_frame={first}:end_frame={first + 216},extractplanes=y,crop=1920:1:0:{y}"
    pixels = run(FF + [
        "-threads", "1", "-i", "pipe:0", "-vf", graph, "-frames:v", "216",
        "-fps_mode", "passthrough", "-an", "-threads", "1", "-f", "rawvideo", "-",
    ], raw)
    require(len(pixels) == 1920 * 216, "missing scan lines")
    return [pixels[i:i + 1920] for i in range(0, len(pixels), 1920)]


def centers(lines, desk, cutoff):
    intervals = [(96, 1824)] if desk else [(0, 960), (960, 1920)]
    bright = re.compile(b"[" + bytes([cutoff]) + b"-\xff]+")
    points = []
    for line in lines:
        for x0, x1 in intervals:
            runs = bright.finditer(line, x0, x1)
            best = max(runs, key=lambda m: len(m[0]), default=None)
            require(best is not None, "missing cue")
            width = len(best[0])
            require(36 <= width <= 40 if desk else 8 <= width <= 9, (cutoff, width))
            points.append((best.start() + best.end() - 1) / 2)
    if not desk:
        # The timeline from studies/moon/pair.py, including the reverse.
        ticks = (
            [0] * 23 + list(range(1, 32)) + [32] * 36 + list(range(33, 60))
            + [60] * 29 + list(range(59, 0, -1)) + [0] * 11
        )
        planned = [x + round(t * 864 / 60) for t in ticks for x in (48, 1008)]
        require(len(planned) == len(points) == 432, "pointer count")
        limit = 0 if cutoff == 160 else 0.5
        require(max(abs(a - b) for a, b in zip(planned, points)) <= limit, cutoff)
    return points


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("folder", type=Path, help="Directory of candidate MP4s")
    folder = parser.parse_args().folder
    hashes = {row["movie"]: row["sha256"] for row, _ in archive()}
    observed = {}
    for film in FILMS:
        if film.output(film.trials[0]) not in EXPECTED:
            continue
        desk = "desk" in film.path
        reference = scan(source(film), desk)
        for crf in film.trials:
            name = film.output(crf)
            raw = (folder / name).read_bytes()
            require(sha256(raw).hexdigest() == hashes[name], name)
            trial = scan(raw, desk)
            observed[name] = []
            for cutoff in (160, 192, 208):
                a = centers(reference, desk, cutoff)
                b = centers(trial, desk, cutoff)
                counts = Counter(abs(x - y) for x, y in zip(a, b))
                require(max(counts) <= 1, (name, cutoff, counts))
                observed[name].append((counts[0.5], counts[1]))
            print(name, observed[name])
    require(observed == EXPECTED, "cue count mismatch")


if __name__ == "__main__":
    main()
