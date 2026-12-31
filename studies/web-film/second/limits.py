"""Re-evaluate the six additional B-frame trials offline or with FFmpeg."""
import argparse
import csv
from hashlib import sha256
from pathlib import Path

from check import HERE, require, REPORT_FIELDS, FRAME_FIELDS, source, probe, inspect, stats
from turns import MOVIES, name
import cues


def pairs():
    with (HERE/"limits.tsv").open(encoding="utf8") as f:
        films = list(csv.reader(f, delimiter="\t"))
    with (HERE/"changes.tsv").open(encoding="utf8") as f:
        frames = list(csv.reader(f, delimiter="\t"))
    require(films.pop(0) == REPORT_FIELDS, "unexpected film columns")
    require(frames.pop(0) == FRAME_FIELDS, "unexpected score columns")
    require(len(films)==6 and len(frames)==3120, "extra trial count")
    start = 0
    for film, q in MOVIES:
        for choice in ("b1", "b0"):
            row = dict(zip(REPORT_FIELDS, films.pop(0), strict=True))
            group = frames[start:start+film.frames]
            start += film.frames
            movie = name(film, q, choice)
            require(row["source"] == film.path and row["movie"] == movie, movie)
            require(row["source_sha256"] == film.digest and int(row["crf"]) == q, movie)
            require([r[:2] for r in group] == [[movie, str(i)] for i in range(film.frames)], movie)
            require(int(row["frames"]) == len(group) and int(row["fps"]) == film.fps, movie)
            require(int(row["source_bytes"])-int(row["bytes"]) == int(row["saved"]), movie)
            series = [tuple(r[1:]) for r in group]
            require(all(row[k] == v for k, v in stats(series).items()), movie)
            yield film, q, row, series


def check(folder=None, measure=False):
    for film, q, row, series in pairs():
        if folder:
            target = folder / row["movie"]
            movie = target.read_bytes()
            require(sha256(movie).hexdigest() == row["sha256"], target)
            if measure:
                raw = source(film)
                require(probe(film, raw) == probe(film, movie), target)
                require(inspect(film, raw, q, target, "-") == (row, series), target)
                desk = "desk" in film.path
                prior = cues.scan(raw, desk)
                trial = cues.scan(movie, desk)
                for level in (160, 192, 208):
                    x, y = (cues.centers(lines, desk, level) for lines in (prior, trial))
                    require(max(abs(a-b) for a,b in zip(x, y, strict=True))<=1, target)
    print("Six B-frame trials and 3,120 frame comparisons OK")


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--files", type=Path)
    cli.add_argument("--measure", action="store_true")
    args = cli.parse_args()
    if args.measure and not args.files:
        cli.error("Specify the directory containing all six encodes")
    check(args.files, args.measure)
