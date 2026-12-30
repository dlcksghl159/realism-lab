"""Verify the posted videos. Optional checks read the older encodes from local Git history."""
import argparse
import csv
import hashlib
import json
from pathlib import Path
import re
import subprocess
import tempfile

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
ORIGINAL = "75e90c373e60fe988780a0ccdd86c3f990fe6fc5"
FILTER = "scale=1280:-2:flags=lanczos+accurate_rnd,format=yuv420p"


def entries():
    with (HERE / "editions.tsv").open(encoding="utf8") as stream:
        return list(csv.DictReader(stream, delimiter="\t"))


def fingerprint(raw, row, edition):
    assert len(raw) == int(row[edition + "Size"]), (row["file"], edition)
    assert hashlib.sha256(raw).hexdigest() == row[edition + "SHA"], (row["file"], edition)
    assert raw[4:8] == b"ftyp" and 0 < raw.index(b"moov") < raw.index(b"mdat")


def original(row):
    data = subprocess.check_output(
        ["git", "show", ORIGINAL + ":" + row["file"]], cwd=ROOT
    )
    fingerprint(data, row, "original")
    return data


def probe(file, row, web):
    cmd = [
        "ffprobe", "-v", "error", "-show_packets", "-show_streams",
        "-show_data_hash", "sha256", "-of", "json", str(file),
    ]
    data = json.loads(subprocess.check_output(cmd))
    v, *other = data["streams"]
    assert v["codec_name"] == "h264" and v["pix_fmt"] == "yuv420p"
    assert v["color_space"] == "bt709" and v["color_range"] == "tv"
    assert v["r_frame_rate"] == row["fps"]
    assert [v["width"], v["height"]] == (
        [1280, 720] if web else [int(row["originalW"]), int(row["originalH"])]
    )
    assert len(other) <= 1 and all(o["codec_type"] == "audio" for o in other)
    # Video decoding order may change. Match presentation times after reordering.
    times = sorted(item["pts_time"] for item in data["packets"] if item["stream_index"] == v["index"])
    audio = [
        (item["pts_time"], item["duration_time"], item["data_hash"])
        for item in data["packets"] if item["stream_index"] != v["index"]
    ]
    assert len(times) == len(set(times)) == int(row["frames"]) == int(v["nb_frames"])
    assert len(audio) == int(row["audioPackets"])
    return times, audio


def encode(src, dest, row):
    cmd = [
        "ffmpeg", "-loglevel", "error", "-xerror", "-n", "-threads", "4", "-i", str(src),
        "-map", "0:v:0", "-map", "0:a?", "-c:a", "copy", "-vf", FILTER,
        "-c:v", "libx264", "-threads", "5", "-crf", row["quality"], "-preset", "slow",
        "-max_muxing_queue_size", "2048", "-fps_mode", "passthrough",
        "-color_range", "tv", "-color_primaries", "bt709", "-colorspace", "bt709",
        "-color_trc", "bt709", "-movflags", "+faststart", str(dest),
    ]
    subprocess.run(cmd, check=True)


def compare(src, dest, row, tmp):
    assert probe(src, row, False) == probe(dest, row, True)
    graph = (
        "[0:v]" + FILTER + ",setpts=PTS-STARTPTS[a];"
        "[1:v]setpts=PTS-STARTPTS[b];[a][b]ssim=stats_file=frames.txt"
    )
    cmd = [
        "ffmpeg", "-loglevel", "error", "-xerror", "-threads", "3", "-i", str(src),
        "-threads", "3", "-i", str(dest), "-filter_complex", graph, "-an", "-f", "null", "-",
    ]
    subprocess.run(cmd, check=True, cwd=tmp)
    log = (tmp / "frames.txt").read_text(encoding="ascii")
    values = [float(s) for s in re.findall(r"All:([\d.]+)", log)]
    assert len(values) == int(row["frames"])
    mean, worst = sum(values) / len(values), min(values)
    index = values.index(worst)
    print(row["file"], f"mean {mean:.6f}, minimum {worst:.6f} at frame {index}", flush=True)
    assert round(mean, 6) == float(row["ssim"])
    assert worst == float(row["minimum"]) and index == int(row["frame"])


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check-history", action="store_true", help="Probe and compare both encodes")
    parser.add_argument("--save-originals", type=Path, help="Extract the earlier files into a new directory")
    parser.add_argument("--rebuild", type=Path, help="Create fresh web encodes in a new directory")
    args = parser.parse_args()
    paths = entries()
    assert len(paths) == len({r["file"] for r in paths}) == 9
    for folder in (args.save_originals, args.rebuild):
        if folder:
            folder.mkdir(parents=True)
    for r in paths:
        path = ROOT / r["file"]
        assert path.resolve().is_relative_to(ROOT / "docs") and path.suffix == ".mp4"
        fingerprint(path.read_bytes(), r, "web")
        if not (args.check_history or args.save_originals or args.rebuild):
            continue
        data = original(r)
        if args.save_originals:
            output = args.save_originals / path.name
            with output.open("xb") as stream:
                stream.write(data)
        with tempfile.TemporaryDirectory() as folder:
            tmp = Path(folder)
            src = tmp / path.name
            src.write_bytes(data)
            if args.check_history:
                compare(src, path, r, tmp)
            if args.rebuild:
                new = args.rebuild / path.name
                encode(src, new, r)
                print(new.name, "identical bytes" if new.read_bytes() == path.read_bytes() else "different bytes")
                assert probe(src, r, False) == probe(new, r, True)
    totals = [sum(int(r[k]) for r in paths) for k in ("frames", "audioPackets", "originalSize", "webSize")]
    assert totals == [7016, 6637, 170831917, 86785696]
    print(len(paths), "web copies match the manifest.", totals[2] - totals[3], "bytes saved.")


if __name__ == "__main__":
    if not __debug__:
        raise SystemExit("Run without -O.")
    main()
