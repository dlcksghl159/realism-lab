"""Rebuild per-frame receipts from the rendered PNGs and finished films."""

import argparse
import collections
import csv
import hashlib
import json
import re
import subprocess
import tempfile
import match
from pathlib import Path

from encode import TAKES, CUTS, EDITIONS, FPS, TICKS, filter_spec, take_name

T = TICKS // FPS
PAYLOAD = "artist", "copyright"
FILE = "edition take bytes sha256".split()
FIELD = (
    "edition take t pts length idr "
    "coded_sha256 png_sha256 source420_sha256 decoded420_sha256 ssim_y ssim_all"
).split()


def sha(blob):
    return hashlib.sha256(blob).hexdigest()


def probe(f, edition, cuts=CUTS):
    request = [
        "ffprobe",
        "-v",
        "error",
        "-show_format",
        "-show_streams",
        "-show_packets",
        "-show_data_hash",
        "sha256",
        "-of",
        "json",
        f,
    ]
    raw = json.loads(subprocess.check_output(request))
    width = EDITIONS[edition][1]
    (stream,) = raw["streams"]
    expect = dict(
        codec_type="video",
        codec_name="h264",
        width=width,
        height=width * 9 // 16,
        pix_fmt="yuv420p",
        color_range="tv",
        color_primaries="bt709",
        color_transfer="iec61966-2-1",
        color_space="bt709",
        sample_aspect_ratio="1:1",
        time_base=f"1/{TICKS}",
        start_pts=0,
        duration_ts=CUTS[-1] * T,
        avg_frame_rate=f"{FPS}/1",
        nb_frames=str(CUTS[-1]),
    )
    for k, v in expect.items():
        assert stream.get(k) == v, (k, stream.get(k), v)
    tags = raw["format"]["tags"]
    assert [tags[k] for k in PAYLOAD] == ["Realism Lab", "CC BY 4.0"]
    rows = sorted(raw["packets"], key=lambda p: p["pts"])
    assert len(rows) == CUTS[-1]
    for i, packet in enumerate(rows):
        assert packet["pts"] == i * T and packet["duration"] == T
        assert ("K" in packet["flags"]) == (i in cuts[:-1])
    return rows


def read_framehash(src, n, size):
    rows = collections.defaultdict(list)
    for line in src.decode("ascii").splitlines():
        if line.startswith("#"):
            continue
        stream, _dts, pts, duration, length, digest = map(str.strip, line.split(","))
        assert int(length) == size and int(duration) == 1
        assert int(pts) == len(rows[stream])
        rows[stream].append(digest)
    assert set(rows) == {"0", "1"} and all(len(x) == n for x in rows.values())
    return rows["0"], rows["1"]


def compare(f, src, key, edition, pngs, matched=False):
    width = EDITIONS[edition][1]
    graph = (
        f"[1:v]{filter_spec(width)},split[reference][input];"
        "[0:v]split[decoded][measure];"
        "[measure][input]ssim=stats_file=scores:shortest=1[out]"
    )
    with tempfile.TemporaryDirectory() as tmp:
        cmd = [
            "ffmpeg",
            "-v",
            "error",
            "-xerror",
            "-threads",
            "2",
            "-i",
            f,
            "-f",
            "image2pipe",
            "-c:v",
            "png",
            "-threads",
            "3",
            "-framerate",
            str(FPS),
            "-i",
            "pipe:0",
            "-filter_complex_threads",
            "2",
            "-filter_complex",
            graph,
            "-map",
            "[reference]",
            "-map",
            "[decoded]",
            "-threads",
            "2",
            "-f",
            "framehash",
            "-hash",
            "sha256",
            "pipe:1",
            "-map",
            "[out]",
            "-f",
            "null",
            "-",
        ]
        with tempfile.TemporaryFile() as hashes:
            with subprocess.Popen(cmd, stdin=subprocess.PIPE, stdout=hashes, cwd=tmp) as proc:
                for tick in range(CUTS[-1]):
                    k = key if CUTS[1] <= tick < CUTS[2] else "A"
                    if matched:
                        k = match.drawing(key, tick)
                    data = (src / f"{k}{tick:03d}.png").read_bytes()
                    pngs.append(sha(data))
                    proc.stdin.write(data)
                proc.stdin.close()
                if proc.wait():
                    raise RuntimeError(f)
            hashes.seek(0)
            pair = read_framehash(hashes.read(), CUTS[-1], width * (width * 9 // 16) * 3 // 2)
        lines = (Path(tmp) / "scores").read_text("ascii").splitlines()
        assert len(lines) == CUTS[-1]
    ssim = []
    for j, line in enumerate(lines, 1):
        record = dict(re.findall(r"(\w+):(\S+)", line))
        assert int(record["n"]) == j
        ssim.append((record["Y"], record["All"]))
    return pair[0], pair[1], ssim


def evidence(directory, src, key, edition, matched=False):
    f = directory / take_name(key, edition)
    files = [edition, key, f.stat().st_size, sha(f.read_bytes())]
    packets = probe(f, edition, match.CUTS if matched else CUTS)
    pngs = []
    ref, decoded, scores = compare(f, src, key, edition, pngs, matched)
    frames = []
    for tick, packet in enumerate(packets):
        coded = packet["data_hash"].split(":")[1]
        frames.append(
            [
                edition,
                key,
                tick,
                packet["pts"],
                packet["duration"],
                int("K" in packet["flags"]),
                coded,
                pngs[tick],
                ref[tick],
                decoded[tick],
                *scores[tick],
            ]
        )
    worst = min((float(pair[1]), t) for t, pair in enumerate(scores))
    print(f.name, "minimum All and frame", worst, flush=True)
    return files, frames


def dump(path, header, rows):
    with path.open("x", newline="", encoding="utf8") as out:
        writer = csv.writer(out, delimiter="\t", lineterminator="\n")
        writer.writerow(header)
        writer.writerows(rows)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("src", type=Path)
    parser.add_argument("delivery", type=Path)
    parser.add_argument("edition", choices=EDITIONS)
    parser.add_argument("--takes", default=TAKES)
    parser.add_argument("--out", type=Path)
    parser.add_argument("--matched", action="store_true")
    args = parser.parse_args()
    if not args.takes or len(set(args.takes)) != len(args.takes) or set(args.takes) - set(TAKES):
        parser.error("Select from ABCDE once each")
    files, frames = [], []
    for take in args.takes:
        one, rows = evidence(
            args.delivery.resolve(), args.src.resolve(), take, args.edition, args.matched
        )
        files.append(one)
        frames.extend(rows)
    if args.out:
        args.out.mkdir(parents=True, exist_ok=True)
        dump(args.out / (args.edition + ".tsv"), FIELD, frames)
        dump(args.out / (args.edition + "-films.tsv"), FILE, files)


if __name__ == "__main__":
    main()
