"""Copy verified self-contained films and make the eleven stills for the quiet page."""

from argparse import ArgumentParser
import csv
from hashlib import sha256
from pathlib import Path
import subprocess

HERE = Path(__file__).resolve().parent


def stage(folder, target):
    with (HERE / "cut-movies.tsv").open("r", encoding="utf-8") as data:
        films = list(csv.DictReader(data, delimiter="\t"))
    target.mkdir(parents=True, exist_ok=True)
    for row in films:
        take, edition = row["take"], row["edition"]
        if edition == "print":
            continue
        key = f"quiet-{take}-{edition}.mp4"
        data = (folder / key).read_bytes()
        assert sha256(data).hexdigest() == row["sha256"]
        path = target / key
        if not path.is_file():
            with path.open("xb") as output:
                output.write(data)
        assert sha256(path.read_bytes()).hexdigest() == row["sha256"]


def photo(video, t, name, width=None):
    call = [
        "ffmpeg",
        "-hide_banner",
        "-loglevel",
        "error",
        "-nostdin",
        "-n",
        "-xerror",
        "-i",
        video,
        "-vf",
        f"select=eq(n\\,{t})"
        + (
            f",scale={width}:-2:flags=lanczos+accurate_rnd:in_range=tv:in_color_matrix=bt709:out_range=tv:out_color_matrix=bt601"
            if width
            else ",scale=iw:ih:in_range=tv:in_color_matrix=bt709:out_range=pc,format=rgb24"
        ),
        "-frames:v",
        "1",
        "-map_metadata",
        "-1",
        "-threads",
        "1",
    ]
    if width:
        call += ["-c:v", "libwebp", "-quality", "88", "-compression_level", "6"]
    subprocess.run([*call, name], check=True)


def plates(target):
    photo(target / "quiet-A-bench.mp4", 0, target / "open.webp", 1280)
    for take in "ABCDE":
        photo(target / f"quiet-{take}-bench.mp4", 102, target / f"{take}.webp", 960)
        photo(target / f"quiet-{take}-side.mp4", 102, target / f"{take}.png")


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("folder", type=Path, help="Approved cut from match.py")
    parser.add_argument("out", type=Path)
    args = parser.parse_args()
    stage(args.folder, args.out)
    plates(args.out)
