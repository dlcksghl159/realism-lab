"""Share the three pictures where two head turns have already finished."""

import argparse
import json
from pathlib import Path
import tempfile

from encode import EDITIONS, FPS, TAKES, TICKS, check_source, run, section, take_name

CUTS = (0, 80, 137, 140, 168)
FAMILY = dict(A="A", C="A", B="B", D="B", E="E")


def drawing(key, t):
    if 80 <= t < 137:
        return key
    if 137 <= t < 140:
        return FAMILY[key]
    return "A"


def check(src, edition):
    check_source(src, TAKES, edition)
    log = json.loads((src / "timing.json").read_text(encoding="utf8"))
    info = {(r["k"], r["t"]): r["pose"] for r in log["records"]}
    for key in TAKES:
        for t in range(80, 140):
            if info[key, t] != info[drawing(key, t), t]:
                raise ValueError((key, t, "The proposed splice would change a pose"))


def encode(src, dest, edition, boost=4):
    check(src, edition)
    _, width, crf = EDITIONS[edition]
    dest.mkdir(parents=True, exist_ok=True)
    for key in TAKES:
        if (dest / take_name(key, edition)).exists():
            raise FileExistsError(take_name(key, edition))
    with tempfile.TemporaryDirectory(dir=dest) as scratch:
        p = Path(scratch)
        for key in TAKES:
            clips = []
            for a, b in zip(CUTS, CUTS[1:]):
                k = drawing(key, a)
                clip = p / f"{k}-{a}.mp4"
                if not clip.is_file():
                    section(src, k, a, b, width, crf - boost if a == 137 else crf, clip)
                clips.append("file " + clip.name + "\n")
            listing = p / "concat.txt"
            listing.write_text("".join(clips), encoding="ascii")
            file = dest / take_name(key, edition)
            run(
                "-f",
                "concat",
                "-safe",
                "1",
                "-i",
                listing,
                "-map",
                "0:v:0",
                "-map_metadata",
                "-1",
                "-c",
                "copy",
                "-video_track_timescale",
                str(TICKS),
                "-metadata",
                "artist=Realism Lab",
                "-metadata",
                "copyright=CC BY 4.0",
                "-movflags",
                "+faststart",
                file,
            )
            print(file.name, file.stat().st_size, flush=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("src", type=Path)
    parser.add_argument("dest", type=Path)
    parser.add_argument("edition", choices=EDITIONS)
    parser.add_argument(
        "--boost", type=int, default=4, choices=range(7), help="Lower CRF for the 3-frame part"
    )
    args = parser.parse_args()
    assert FPS == 24
    encode(args.src.resolve(), args.dest.resolve(), args.edition, args.boost)
