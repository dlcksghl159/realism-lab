"""Audit candidate 1080p encodes against the pinned published files, entirely offline."""

import argparse
import csv
from dataclasses import dataclass
from fractions import Fraction
from hashlib import sha256
import json
from pathlib import Path
import re
import subprocess


HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
REVISION = "7bb134a896f44615084d77061a8cc323f6944234"
FF = ["ffmpeg", "-hide_banner", "-v", "error", "-xerror", "-filter_threads", "1"]
PRIORITY = getattr(subprocess, "BELOW_NORMAL_PRIORITY_CLASS", 0)


@dataclass(frozen=True)
class Film:
    path: str
    digest: str
    fps: int
    frames: int
    keys: tuple
    trials: tuple
    region: tuple
    second: tuple
    audio: int = 0
    wide: bool = False

    def output(self, crf):
        return f"{Path(self.path).stem}-crf{crf}.mp4"


FILMS = (
    Film(
        "docs/reed/return.mp4",
        "cd851280307b6981c6a0fbff907bb682e053332064e294532de17c79fbfbb4ad",
        60, 540, (0, 157, 306), (19, 21), (640, 320, 640, 440), (720, 100, 480, 280),
    ),
    Film(
        "docs/reed/desk.mp4",
        "737148577bca79cb8ec7a11f2637eb10d08f3f33133796b37c1c88a7f2227d86",
        48, 672, (0, 96, 192, 288, 384, 456, 552, 648), (20, 22), (1056, 910, 288, 76), (1400, 808, 458, 76),
    ),
    Film(
        "docs/reed/desk.ko.mp4",
        "99d0925f73e92ad414259f34b5e56c5dbcb18f8edb5669281a927fc1deb57361",
        48, 672, (0, 96, 192, 288, 384, 456, 552, 648), (20, 22), (1056, 910, 288, 76), (1400, 808, 458, 76),
    ),
    Film(
        "docs/media/moon/hinge.mp4",
        "6d7dd8f203f40c0007bc95373e77bc5337d8327ca7f629225fbecaaf93044206",
        30, 216, (0,), (18, 20), (32, 920, 896, 152), (250, 330, 340, 300),
    ),
    Film(
        "docs/media/harbor/crossing.mp4",
        "35e92b63798f0c035d5d384e3e805aec869352129b934d7a6ef6ae98ddd173f3",
        30, 326, (0, 250), (23, 25), (36, 32, 480, 150), (650, 384, 580, 480),
        audio=511, wide=True,
    ),
)


def require(condition, message):
    if not condition:
        raise ValueError(message)


def run(args, raw=None):
    return subprocess.check_output(args, input=raw, cwd=ROOT, creationflags=PRIORITY)


def source(film):
    raw = run(["git", "show", REVISION + ":" + film.path])
    require(sha256(raw).hexdigest() == film.digest, film.path + " source SHA-256")
    return raw


def encode(film, raw, crf, target, bframes=None):
    # These inputs have moov before mdat. FFmpeg can read each from a pipe.
    # Preserve the actual seek anchors, including the change of shot in the tours.
    force = "expr:" + "+".join(f"eq(n,{i})" for i in film.keys)
    run(FF + [
        "-n", "-threads", "1", "-i", "pipe:0", "-map", "0:v:0", "-map", "0:a?",
        "-c:a", "copy", "-c:v", "libx264", "-threads", "2", "-preset", "medium",
        *([] if bframes is None else ["-bf", str(bframes)]),
        "-crf", str(crf), "-pix_fmt", "yuv420p", "-fps_mode", "passthrough",
        "-x264-params", "scenecut=0:lookahead-threads=1",
        "-force_key_frames", force, "-forced-idr", "1",
        "-movflags", "+faststart", str(target),
    ], raw)


def build(folder, films):
    folder.mkdir(exist_ok=False, parents=True)
    for film in films:
        raw = source(film)
        for crf in film.trials:
            target = folder / film.output(crf)
            encode(film, raw, crf, target)
            print(target.name, target.stat().st_size, "bytes", flush=True)


def probe(film, raw):
    # Match integer clock ticks. Rounded decimal timestamps can hide timing drift.
    require(raw[4:8] == b"ftyp" and 0 < raw.index(b"moov") < raw.index(b"mdat"), film.path)
    fields = (
        "stream=index,codec_type,codec_name,profile,width,height,color_range,color_transfer,"
        "color_space,color_primaries,pix_fmt,field_order,avg_frame_rate,r_frame_rate,"
        "sample_aspect_ratio,nb_frames,duration_ts,start_pts,time_base,sample_rate,channels,"
        "channel_layout,chroma_location,extradata_hash:"
        "frame=media_type,pts,duration,key_frame:"
        "packet=stream_index,pts,dts,duration,data_hash,flags,side_data_list"
    )
    info = json.loads(run([
        "ffprobe", "-v", "error", "-threads", "1", "-show_packets", "-show_streams",
        "-show_frames", "-show_data_hash", "sha256", "-show_entries", fields, "-of", "json",
        "pipe:0",
    ], raw))
    video, *sound = info["streams"]
    require(len(sound) == int(bool(film.audio)), film.path)
    require(
        video["codec_name"] == "h264" and video["pix_fmt"] == "yuv420p"
        and (video["width"], video["height"]) == (1920, 1080)
        and video["avg_frame_rate"] == video["r_frame_rate"] == f"{film.fps}/1"
        and int(video["nb_frames"]) == film.frames and video["start_pts"] == 0,
        (film.path, video),
    )
    ticks = 1 / (Fraction(video["time_base"]) * film.fps)
    require(ticks.denominator == 1 and int(ticks) * film.frames == video["duration_ts"], ticks)
    wanted = [(int(ticks) * i, int(ticks), i in film.keys) for i in range(film.frames)]
    packets = [p for p in info["packets_and_frames"] if p["type"] == "packet"]
    frames = [p for p in info["packets_and_frames"] if p["type"] == "frame"]
    times = sorted(
        (p["pts"], p["duration"], "K" in p["flags"])
        for p in packets if p["stream_index"] == video["index"]
    )
    decoded = [
        (p["pts"], p["duration"], bool(p["key_frame"]))
        for p in frames if p["media_type"] == "video"
    ]
    require(times == decoded == wanted, (film.path, "video PTS, duration or seek anchors"))
    audio = [p for p in packets if p["stream_index"] != video["index"]]
    require(len(audio) == film.audio, (film.path, "AAC packet count"))
    if audio:
        require(sound[0]["codec_name"] == "aac", film.path)
        for p in audio:
            require(
                p["stream_index"] == sound[0]["index"] and p["duration"] > 0
                and isinstance(p["pts"], int) and isinstance(p["dts"], int)
                and re.fullmatch("SHA256:[0-9a-f]{64}", p["data_hash"]),
                p,
            )
    # Encoder configuration records in new video streams need not be identical.
    video.pop("extradata_hash", None)
    for stream in info["streams"]:
        stream.pop("tags", None)
    return info["streams"], audio


def compare_graph(film):
    x, y, w, h = film.region
    crop = f"crop={w}:{h}:{x}:{y}"
    # Crossing needs room for residuals larger than 127. Promotion multiplies Y
    # by four. Divide it back before subtraction, keeping the extra sign space.
    residual = "[m][n]"
    if film.wide:
        residual = (
            "[m]format=yuv420p10le,lutyuv=y=val/4[m10];"
            "[n]format=yuv420p10le,lutyuv=y=val/4[n10];[m10][n10]"
        )
    return (
        "[0:v]format=yuv420p,split=3[a][r][m];[1:v]format=yuv420p,split=3[b][s][n];"
        "[a][b]ssim=shortest=1:stats_file=-[full];"
        f"[r]{crop}[rc];[s]{crop}[sc];"
        "[rc][sc]ssim=shortest=1,metadata=print:key=lavfi.ssim.All[detail];"
        f"{residual}blend=all_mode=grainextract:shortest=1,"
        "signalstats,metadata=print:key=lavfi.signalstats.YMIN,"
        "metadata=print:key=lavfi.signalstats.YMAX,"
        "tblend=all_mode=difference,signalstats,"
        "metadata=print:key=lavfi.signalstats.YAVG[motion]"
    )


def measurements(film, raw, target):
    cmd = [
        "ffmpeg", "-hide_banner", "-nostats", "-xerror", "-loglevel", "info",
        "-threads", "1", "-i", "pipe:0", "-threads", "1", "-i", str(target),
        "-filter_complex_threads", "1", "-filter_complex", compare_graph(film),
        "-map", "[full]", "-map", "[detail]", "-map", "[motion]",
        "-an", "-threads", "1", "-fps_mode", "passthrough", "-f", "null", "-",
    ]
    data = subprocess.run(
        cmd, cwd=ROOT, input=raw, capture_output=True, creationflags=PRIORITY
    )
    log = data.stderr.decode("utf8", "replace")
    if data.returncode:
        raise ValueError(log[-1800:])
    values = re.findall(rb"n:(\d+).*? All:([\d.]+)", data.stdout)
    require([int(i) for i, _ in values] == list(range(1, film.frames + 1)), target)
    full = [float(value) for _, value in values]

    def numbers(tag, count):
        items = re.findall(re.escape("lavfi." + tag + "=") + r"([\d.eE+-]+)", log)
        require(len(items) == count, (target, tag, len(items), count))
        return [float(item) for item in items]

    detail = numbers("ssim.All", film.frames)
    lo = numbers("signalstats.YMIN", film.frames)
    hi = numbers("signalstats.YMAX", film.frames)
    change = [None] + numbers("signalstats.YAVG", film.frames - 1)
    # grainextract adds a bias to store the signed difference.
    bias = 512 if film.wide else 128
    # Reject the run if any luma sample reaches either clipping endpoint.
    require(min(lo) > 0 and max(hi) < 2 * bias - 1, (target, min(lo), max(hi)))
    return [
        (i, f"{full[i]:.6f}", f"{detail[i]:.6f}", str(int(lo[i]) - bias),
         str(int(hi[i]) - bias), "-" if i == 0 else f"{change[i]:.6f}")
        for i in range(film.frames)
    ]


def second_region(film, raw, target):
    x, y, w, h = film.second
    crop = f"crop={w}:{h}:{x}:{y}"
    graph = f"[0:v]{crop}[a];[1:v]{crop}[b];[a][b]ssim=shortest=1:stats_file=-"
    data = run(FF + [
        "-threads", "1", "-i", "pipe:0", "-threads", "1", "-i", str(target),
        "-filter_complex_threads", "1", "-filter_complex", graph,
        "-an", "-threads", "1", "-fps_mode", "passthrough", "-f", "null", "-",
    ], raw)
    entries = re.findall(rb"n:(\d+).*? All:([\d.]+)", data)
    require([int(i) for i, _ in entries] == list(range(1, film.frames + 1)), target)
    return [value.decode("ascii") for _, value in entries]


FRAME_FIELDS = "movie frame ssim detail extra error_min error_max change".split()
REPORT_FIELDS = (
    "source fps frames keys audio_packets audio_sha256 source_bytes source_sha256 "
    "movie crf bytes sha256 saved mean min at detail_mean detail_min detail_at "
    "extra_mean extra_min extra_at change_mean change_max change_at max_abs_y"
).split()


def stats(rows):
    result = {}
    for index, prefix in [(1, ""), (2, "detail_"), (3, "extra_"), (6, "change_")]:
        is_change = prefix == "change_"
        samples = [float(row[index]) for row in rows[int(is_change):]]
        require(all(0 <= v <= (255 if is_change else 1) for v in samples), prefix)
        result[prefix + "mean"] = f"{sum(samples) / len(samples):.6f}"
        extreme = max(samples) if is_change else min(samples)
        result[prefix + ("max" if is_change else "min")] = f"{extreme:.6f}"
        result[prefix + "at"] = str(samples.index(extreme) + int(is_change))
    require(rows[0][-1] == "-", "no preceding frame at zero")
    errors = [(int(r[4]), int(r[5])) for r in rows]
    require(all(-255 <= lo <= hi <= 255 for lo, hi in errors), "invalid luma error")
    result["max_abs_y"] = str(max(abs(x) for pair in errors for x in pair))
    return result


def inspect(film, raw, trial, target, audio_hash):
    print("Checking", target.name, flush=True)
    series = measurements(film, raw, target)
    extra = second_region(film, raw, target)
    rows = [(str(i), full, first, extra[i], lo, hi, diff)
            for i, full, first, lo, hi, diff in series]
    return report(film, raw, trial, target, audio_hash, rows), rows


def report(film, raw, crf, target, audio_hash, rows):
    data = target.read_bytes()
    return dict(
        source=film.path, fps=str(film.fps), frames=str(film.frames),
        keys=",".join(map(str, film.keys)), audio_packets=str(film.audio),
        audio_sha256=audio_hash, source_bytes=str(len(raw)), source_sha256=film.digest,
        movie=target.name, crf=str(crf), bytes=str(len(data)),
        sha256=sha256(data).hexdigest(), saved=str(len(raw) - len(data)), **stats(rows),
    )


def score(folder):
    results = []
    for film in FILMS:
        raw = source(film)
        reference = probe(film, raw)
        audio = json.dumps(reference[1], sort_keys=True, separators=(",", ":")).encode()
        audio_hash = sha256(audio).hexdigest() if film.audio else "-"
        for crf in film.trials:
            target = folder / film.output(crf)
            require(probe(film, target.read_bytes()) == reference, (target, "streams or sound"))
            results.append(inspect(film, raw, crf, target, audio_hash))
    return results


def write_tables(folder, results):
    folder.mkdir(parents=True, exist_ok=False)
    for file, columns in [("editions.tsv", REPORT_FIELDS), ("frames.tsv", FRAME_FIELDS)]:
        with (folder / file).open("x", encoding="utf8", newline="") as output:
            writer = csv.writer(output, delimiter="\t", lineterminator="\n")
            writer.writerow(columns)
            for entry, frames in results:
                if file == "editions.tsv":
                    writer.writerow([entry[k] for k in columns])
                else:
                    writer.writerows((entry["movie"], *frame) for frame in frames)


DIGESTS = {
    "editions.tsv": "2bf4d698b5a903c5b35bbb3fe63d6305873bc4bc125132060fcfdf7336c3d9c2",
    "frames.tsv": "d34e4604d910ef6a3266dae305177a77b75e25026982af0a56dc2d34e398aa21",
}


def archive():
    def read(name, columns):
        text = (HERE / name).read_bytes()
        require(sha256(text).hexdigest() == DIGESTS[name], name + " digest")
        rows = list(csv.reader(text.decode("utf8").splitlines(), delimiter="\t"))
        require(rows[0] == columns and all(len(r) == len(columns) for r in rows), name)
        return rows[1:]

    entries = read("editions.tsv", REPORT_FIELDS)
    samples = read("frames.tsv", FRAME_FIELDS)
    expected = [(f, q) for f in FILMS for q in f.trials]
    require(len(entries) == len(expected), "trial count")
    results = []
    position = 0
    for values, (film, crf) in zip(entries, expected):
        entry = dict(zip(REPORT_FIELDS, values))
        movie = film.output(crf)
        require(
            entry["movie"] == movie and int(entry["crf"]) == crf
            and entry["source"] == film.path and entry["source_sha256"] == film.digest
            and int(entry["fps"]) == film.fps and int(entry["frames"]) == film.frames
            and tuple(map(int, entry["keys"].split(","))) == film.keys
            and int(entry["audio_packets"]) == film.audio
            and int(entry["saved"]) == int(entry["source_bytes"]) - int(entry["bytes"]),
            movie,
        )
        block = samples[position:position + film.frames]
        position += film.frames
        require([r[:2] for r in block] == [[movie, str(i)] for i in range(film.frames)], movie)
        rows = [tuple(r[1:]) for r in block]
        for key, value in stats(rows).items():
            require(entry[key] == value, (movie, key, value))
        results.append((entry, rows))
    require(position == len(samples), "unexpected frames")
    print(len(results), "encodes and", position, "frame records match the tables.")
    return results


def identify(results, folder):
    for film in FILMS:
        choices = [r for r, _ in results if r["source"] == film.path]
        files = {}
        if folder:
            for row in choices:
                files[folder / row["movie"]] = {row["sha256"]: row["movie"]}
        else:
            labels = {film.digest: "original"}
            labels.update({r["sha256"]: r["movie"] for r in choices})
            files[ROOT / film.path] = labels
        for path, labels in files.items():
            digest = sha256(path.read_bytes()).hexdigest()
            require(digest in labels, (path, "unrecognized SHA-256", digest))
            if folder:
                print(path.name, "SHA-256 verified")
            else:
                print(path.name, "matches", labels[digest])


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--current", action="store_true", help="Identify the copies under docs")
    mode.add_argument("--files", type=Path, help="Check candidate files by SHA-256")
    mode.add_argument("--build", type=Path, help="Encode into a new directory, then measure")
    mode.add_argument("--measure", type=Path, help="Measure existing candidate files")
    parser.add_argument("--save", type=Path, help="Write fresh tables in a new directory")
    args = parser.parse_args()
    if args.save and not (args.build or args.measure):
        parser.error("--save requires --build or --measure")
    expected = archive()
    if not (args.current or args.files or args.build or args.measure):
        from observe import audit
        audit()
    if args.current or args.files:
        identify(expected, args.files)
    if args.build or args.measure:
        path = (args.build or args.measure).resolve()
        if args.build:
            build(path, FILMS)
        results = score(path)
        if args.save:
            write_tables(args.save, results)
        for actual, recorded in zip(results, expected):
            require(actual == recorded, actual[0]["movie"] + " differs from this experiment")
        print("Stream checks, files and frame measurements reproduced.")


if __name__ == "__main__":
    main()
