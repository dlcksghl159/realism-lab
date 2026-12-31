# SPDX-License-Identifier: MIT
"""Check the Mulberry score and media offline. Only --probe and --rebuild need ffprobe."""
import argparse
import csv
import hashlib
import json
import math
import shutil
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
MEDIA = HERE.parents[2] / "docs" / "media" / "shade"
CUTS = (0, 84, 168, 306, 364, 480)
RATE, HZ = 24, 48000
WEB = ("mulberry.mp4", "mulberry.webm")
HD = "mulberry-1080p.mp4"
STILL = "mulberry-2160p.png"
WAV = "foley.wav"

# Byte identities for the first edition. A new render can have a different digest.
ORIGINALS = {
    "garden.jpg": (361432, "ab85049d29b6d1689aaf655c73c80915a366e61ce43d7ae81519b08154eddf45"),
    WEB[0]: (6186207, "be07fc5681096d81b27c5264a7a2754a092792a7535234c610d0a83c59dadba8"),
    WEB[1]: (4847021, "9859162753c1dbba3e4a4c31df9896468757be909579d129b3755ef5b51dafe2"),
    HD: (28658711, "2c4ceca6c4bd62676817318f25c504079dcfcafb1194637bad3e901e5365bda7"),
    STILL: (6995131, "dbef9729ca894214bc54b1c662fade1dfe8d79fa987734be1b224b5d2e0949a1"),
    WAV: (3840044, "dfd5ad05127e8fe8ed02764e9ea011324bdc64db26e527aae518fb7675ac599d"),
}


def require(ok, message):
    if not ok:
        raise ValueError(message)


def original(name, path):
    size, expected = ORIGINALS[name]
    actual = path.stat().st_size
    require(actual == size, f"{name} has {actual} bytes, expected {size}")
    digest = hashlib.sha256()
    with path.open("rb") as data:
        for block in iter(lambda: data.read(256 * 1024), b""):
            digest.update(block)
    require(digest.hexdigest() == expected, f"{name} failed SHA-256 with {digest.hexdigest()}")
    print(f"{name}  {size} bytes  SHA-256 matches")


def score():
    text = (HERE / "frames.tsv").read_text(encoding="utf8")
    rows = list(csv.DictReader(text.splitlines(), delimiter="\t"))
    require(len(rows) == CUTS[-1], f"Expected 480 rows, found {len(rows)}")
    releases = []
    for shot, (start, end) in enumerate(zip(CUTS, CUTS[1:]), 1):
        releases.append(sum(int(row["releases"]) for row in rows[start:end]))
        for i in range(start, end):
            row = rows[i]
            require((int(row["frame"]), int(row["shot"])) == (i, shot), f"Bad cut at frame {i}")
            t = (i + 0.5) / RATE
            require(abs(float(row["center_s"]) - t) < 0.00000051, f"Bad time at frame {i}")
            # The circular section has a closed form independent of the chord solver.
            angle = math.radians(float(row["fold_deg"]))
            bottom = float(row["bottom_mm"])
            radius = float(row["crease_radius_mm"])
            require(abs(bottom - (140 - 280 * math.cos(angle))) < 0.000003, f"Bad rim at frame {i}")
            require(abs(radius - (100 - 10 * math.sin(angle))) < 0.000001, f"Bad crease at frame {i}")
    require(releases == [0, 18, 86, 44, 56], f"Unexpected fiber counts {releases}")
    # Universal newlines above allow CRLF checkouts. Cover the camera and all other fields too.
    digest = hashlib.sha256(text.encode("utf8")).hexdigest()
    require(digest == "f5df1807eac99d4a2cb9d0f1121d36b08b5bdd176a74610c5540b48d138eb96c",
            "frames.tsv changed since the film was scored")
    print("480 exposure centers, 5 shots, circular profiles and 204 fiber releases agree.")


def probe(name, path):
    require(path.is_file(), f"Missing movie {path}")
    ffprobe = shutil.which("ffprobe")
    require(ffprobe, "Install ffprobe or run without --probe and --rebuild")
    entries = ("frame=media_type,key_frame,pts_time,nb_samples"
               ":stream=codec_type,codec_name,width,height,pix_fmt,avg_frame_rate,"
               "color_space,color_range,channels,sample_rate"
               ":format=duration:format_tags=title,artist,copyright")
    run = subprocess.run(
        [ffprobe, "-v", "error", "-protocol_whitelist", "file", "-threads", "4",
         "-show_entries", entries, "-of", "json", str(path.resolve())],
        capture_output=True, encoding="utf8", errors="replace",
    )
    require(not run.returncode and not run.stderr, f"ffprobe failed for {name} {run.stderr.strip()}")
    data = json.loads(run.stdout)
    webm = name == WEB[1]
    size = (1920, 1080) if name == HD else (1280, 720)
    codecs = ("vp9", "opus") if webm else ("h264", "aac")
    streams = data["streams"]
    require([s["codec_type"] for s in streams] == ["video", "audio"], f"{name} stream order")
    v, a = streams
    require((v["codec_name"], a["codec_name"]) == codecs, f"{name} codecs")
    require((v["width"], v["height"]) == size and v["avg_frame_rate"] == "24/1", f"{name} format")
    require((v["pix_fmt"], v["color_range"], v["color_space"]) == ("yuv420p", "tv", "bt709"),
            f"{name} pixel format or color matrix")
    require(int(a["sample_rate"]) == HZ and a["channels"] == 2, f"{name} audio format")
    tags = {k.lower(): value for k, value in data["format"]["tags"].items()}
    require(tags.get("title") == "Mulberry" and tags.get("artist") == "Realism Lab"
            and tags.get("copyright") == "Realism Lab, CC BY 4.0", f"{name} credits")
    require(abs(float(data["format"]["duration"]) - 20) < 0.020, f"{name} duration")

    video = [f for f in data["frames"] if f["media_type"] == "video"]
    require(len(video) == CUTS[-1], f"{name} has {len(video)} decoded pictures")
    keys = []
    for i, frame in enumerate(video):
        require(abs(float(frame["pts_time"]) - i / RATE) < 0.000501, f"{name} picture time {i}")
        if frame["key_frame"]:
            keys.append(i)
    require(set(CUTS[:-1]).issubset(keys), f"{name} missing a keyframe at a cut")
    require(max(j - i for i, j in zip(keys, keys[1:] + [len(video)])) <= RATE, f"{name} keyframe gap")

    samples = 0
    for frame in data["frames"]:
        if frame["media_type"] == "audio":
            require(abs(float(frame["pts_time"]) - samples / HZ) < 0.000501,
                    f"{name} audio time at sample {samples}")
            samples += frame["nb_samples"]
    # Some decoders return a complete last AAC block despite the shorter presentation duration.
    padding = samples - 20 * HZ
    require(0 <= padding <= (0 if webm else 1023), f"{name} audio length {samples}")
    print(f"{name}  {len(video)} pictures  {len(keys)} keyframes  {samples} decoded samples per side")


def similarity(path):
    """Summarize the per-frame FFmpeg All values. FFmpeg counts from one."""
    lines = path.read_text(encoding="utf8").splitlines()
    require(len(lines) == CUTS[-1], f"{path.name} has {len(lines)} SSIM entries")
    values = []
    for index, line in enumerate(lines):
        fields = dict(s.split(":", 1) for s in line.split() if ":" in s)
        require(int(fields["n"]) == index + 1, f"{path.name} out of order at frame {index}")
        value = float(fields["All"])
        require(-1 <= value <= 1, f"{path.name} invalid SSIM at frame {index}")
        values.append(value)
    worst = min(values)
    mean = math.fsum(values) / len(values)
    print(f"{path.name}  mean {mean:.6f}  minimum {worst:.6f} at frame {values.index(worst)}")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--hd", type=Path, help="include the original 1080p MP4")
    parser.add_argument("--still", type=Path, help="include the original 2160p PNG")
    parser.add_argument("--wav", type=Path, help="include the original stereo PCM file")
    parser.add_argument("--probe", action="store_true", help="decode the selected original movies")
    parser.add_argument("--rebuild", type=Path, metavar="DIR",
                        help="also decode three new encodes in DIR, allowing different bytes")
    parser.add_argument("--ssim", type=Path, nargs="+", default=[], metavar="LOG",
                        help="summarize one or more 480-frame FFmpeg SSIM logs")
    args = parser.parse_args()
    score()
    files = {name: MEDIA / name for name in (*WEB, "garden.jpg")}
    for name, path in [(HD, args.hd), (STILL, args.still), (WAV, args.wav)]:
        if path:
            files[name] = path
    for name, path in files.items():
        original(name, path)
    if args.probe:
        print("Decoding original movies")
        for name in (*WEB, HD):
            if name in files:
                probe(name, files[name])
    if args.rebuild:
        print("Decoding new encodes")
        for name in (*WEB, HD):
            probe(name, args.rebuild / name)
    for path in args.ssim:
        similarity(path)


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError, KeyError, TypeError, csv.Error) as error:
        sys.exit(f"Mulberry check failed - {error}")
