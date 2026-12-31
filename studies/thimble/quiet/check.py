"""Audit the three sets of Quiet receipts against the authored motion. Python 3.10+."""

import argparse
import csv
from hashlib import sha256
from itertools import combinations, product
import json
from math import dist
from pathlib import Path
import subprocess
import sys

HERE = Path(__file__).resolve().parent
sys.dont_write_bytecode = True
sys.path.insert(0, str(HERE.parent / "seam"))
import timing  # noqa: E402


WIDTH = {"print": 1920, "bench": 1280, "side": 128}
TAKES = "ABCDE"
FILMS = tuple(product(WIDTH, TAKES))
TIMES = range(168)
JOIN = range(137, 140)
FIRST, SPLICE, CUT = "", "splice-", "cut-"
HASHES = "png_sha256 source420_sha256 coded_sha256 decoded420_sha256".split()
SCORES = "ssim_y", "ssim_all"
# Equality of *both* 4:2:0 inputs in the first pass, despite distinct PNGs.
SIDE_TIES = {("AC", 137), ("AC", 139), ("BD", 137), ("BD", 138)}
# In order of WIDTH. First and cut have the same whole-film minima at 79.
FULL_MIN = ("0.992570", "0.989309", "0.995656")
JOIN_MIN = {
    FIRST: ("0.992897", "0.989949", "0.996025"),
    SPLICE: ("0.991643", "0.987412", "0.993186"),
    CUT: ("0.994558", "0.992362", "0.996487"),
}
TOTAL = {FIRST: 54860637, SPLICE: 56042670, CUT: 57098279}
PAIRS = "AC", "BD", "AD", "BC"
WINDOW = range(80, 140)
STAGES = "input", "first", "cut"


def require(test, *where):
    if not test:
        raise ValueError("Check failed at " + " ".join(map(str, where)))


def read(prefix, stem):
    path = HERE / (prefix + stem + ".tsv")
    with path.open(encoding="utf8", newline="") as handle:
        rows = list(csv.DictReader(handle, delimiter="\t"))
    keys = [(r["edition"], r["take"]) for r in rows]
    if stem == "movies":
        require(keys == list(FILMS), path, "movie order")
    else:
        times = JOIN if prefix == SPLICE else TIMES
        keys = [(*k, int(r["t"])) for k, r in zip(keys, rows, strict=True)]
        require(keys == list(product(WIDTH, TAKES, times)), path, "drawing order")
    return dict(zip(keys, rows, strict=True))


def difference(a, b):
    # Two hand paths reach the same endpoint at 140 within 1e-12 mm.
    changes = {f for f in a if a[f] != b[f]}
    for f in ("left", "right"):
        if all(abs(x - y) < 1e-12 for x, y in zip(a[f], b[f], strict=True)):
            changes.discard(f)
    return changes


def check_motion():
    require((timing.COUNT, timing.BRANCH, timing.RETURN) == (168, 80, 140), "schedule")
    require(set(timing.TAKES) == set(TAKES), "takes")
    groups = {}
    for t in TIMES:
        poses = {k: timing.play(t, k) for k in TAKES}
        for a, b in combinations(TAKES, 2):
            edits = difference(poses[a], poses[b])
            expected = set()
            if 80 <= t < 140:
                if b == "E":
                    base = {"left", "right", "continued"}
                    require(base <= edits <= base | {"pitch", "yaw", "roll"}, a, b, t)
                    continue
                if a + b not in ("AC", "BD"):
                    expected.update(("left", "right"))
                if a + b not in ("AD", "BC") and t < 137:
                    expected.update(("pitch", "yaw", "roll"))
            require(edits == expected, a, b, t, edits)
        for k in TAKES:
            groups[k, t] = next(a for a in TAKES if not difference(poses[a], poses[k]))
    require(len({(v, t) for (_, t), v in groups.items()}) == 402, "distinct pose times")
    near, far = (
        dist(timing.play(139, "A")[s], timing.play(139, "D")[s]) for s in ("left", "right")
    )
    yaw = abs(timing.play(136, "A")["yaw"] - timing.play(136, "C")["yaw"])
    require(tuple(round(x, 3) for x in (near, far, yaw)) == (0.187, 0.087, 0.083), "pose gaps")
    print(f"AD at 139, pad gaps {near:.3f} and {far:.3f} mm. AC at 136, yaw gap {yaw:.3f} deg")
    return groups


def receipts():
    groups = check_motion()
    movies, frames = {}, {}
    digest = sha256()
    for prefix in (FIRST, SPLICE, CUT):
        label = prefix.rstrip("-") or "first"
        films = movies[prefix] = read(prefix, "movies")
        rows = frames[prefix] = read(prefix, "frames")
        size = sum(int(r["bytes"]) for r in films.values())
        require(size == TOTAL[prefix], label, size)
        keys = (0, 80, 140) if prefix == FIRST else (0, 80, 137, 140)
        times = JOIN if prefix == SPLICE else TIMES
        for (e, k, t), r in rows.items():
            require(
                (int(r["pts"]), int(r["length"]), int(r["idr"])) == (512 * t, 512, int(t in keys)),
                label,
                e,
                k,
                t,
                "clock",
            )
            # The first encoding used all 408 drawings. Both later cuts share
            # each pose's earliest take at the same time, including the join.
            src = k if prefix == FIRST and 80 <= t < 140 else groups[k, t]
            old = frames[FIRST][e, src, t]
            for f in HASHES[:2]:
                require(r[f] == old[f], label, e, k, t, f)
            if e == "bench":
                require(r["png_sha256"] == rows["print", k, t]["png_sha256"], e, k, t)
            for f in SCORES:
                require(0 < float(r[f]) <= 1, label, e, k, t, f)
        for i, e in enumerate(WIDTH):
            for t in times:
                for a, b in combinations(TAKES, 2):
                    x, y = rows[e, a, t], rows[e, b, t]
                    shared = groups[a, t] == groups[b, t]
                    if prefix == FIRST and t in JOIN:
                        shared = False
                    for f in HASHES:
                        tie = (
                            prefix == FIRST
                            and e == "side"
                            and f == "source420_sha256"
                            and (a + b, t) in SIDE_TIES
                        )
                        require((x[f] == y[f]) == (shared or tie), label, e, a + b, t, f)
                    if shared:
                        require(all(x[f] == y[f] for f in SCORES), label, e, a + b, t, "SSIM")
            low, t = min((rows[e, k, j]["ssim_all"], j) for k, j in product(TAKES, JOIN))
            require((low, t) == (JOIN_MIN[prefix][i], 139), label, e, "join SSIM All", low, t)
            if prefix != SPLICE:
                require(rows[e, "A", 79]["ssim_all"] == FULL_MIN[i], e, "SSIM All at 79")
                for f in SCORES:
                    for k in TAKES:
                        low, t = min((rows[e, k, j][f], j) for j in TIMES)
                        require(t == 79 and low == frames[FIRST][e, k, 79][f], e, k, f)
        print(
            label,
            size,
            "bytes,",
            len(rows),
            "frames. Minimum SSIM All at 137-139",
            *JOIN_MIN[prefix],
        )
        for stem in ("movies", "frames"):
            # Pin the remaining values too, allowing Windows and Unix line endings.
            digest.update((HERE / (prefix + stem + ".tsv")).read_text("utf8").encode("utf8"))
    for key, row in frames[SPLICE].items():
        chosen = frames[CUT][key]
        require(all(float(chosen[f]) > float(row[f]) for f in SCORES), key, "boost")
    for i, e in enumerate(WIDTH):
        changed = [
            t
            for (ed, k, t), r in frames[CUT].items()
            if ed == e and r["decoded420_sha256"] != frames[FIRST][e, k, t]["decoded420_sha256"]
        ]
        require(
            (min(changed), max(changed), len(changed)) == (87, 139, (265, 265, 249)[i]),
            e,
            "first to cut",
        )
    require(
        digest.hexdigest() == "0fa939e0438577fd0e16a4cffe16145fa04c4b82c75ebbc4868f5618674154fa",
        "six receipt files",
    )
    print("402 distinct pose times per camera. First and final whole-film minima", *FULL_MIN)
    return movies, frames


def check_edges(frames):
    with (HERE / "edges.tsv").open(encoding="utf8", newline="") as handle:
        rows = csv.DictReader(handle, delimiter="\t")
        for key, row in zip(product(WIDTH, STAGES, WINDOW, PAIRS), rows, strict=True):
            e, stage, t, pair = key
            require((row["edition"], row["stage"], int(row["t"]), row["pair"]) == key, key)
            ref = frames[CUT if stage == "cut" else FIRST]
            field = "source420_sha256" if stage == "input" else "decoded420_sha256"
            same = ref[e, pair[0], t][field] == ref[e, pair[1], t][field]
            n = WIDTH[e] ** 2 * 9 // 16
            y, uv = int(row["y_changed"]), int(row["uv_changed"])
            require(0 <= y <= n and 0 <= uv <= n // 2 and (y + uv == 0) == same, key, field)
            for channel, count in (("y", y), ("cell", 9216)):
                for step in (4, 8, 16):
                    value = int(row[f"{channel}_ge{step}"])
                    require(0 <= value <= count, key, channel, step)
                    count = value
            require(
                0 <= float(row["cell_mae"]) <= float(row["y_mae"]) <= int(row["y_max"]),
                key,
                "mean differences",
            )
            if e == "side" and pair in PAIRS[:2] and t in JOIN and stage == "input":
                require(y == 0 and uv == int(row["uv_max"]) == int(not same), key, "chroma")
    edge_data = "".join((HERE / f).read_text("utf8") for f in ("edges.tsv", "edges.svg"))
    require(
        sha256(edge_data.encode("utf8")).hexdigest()
        == "265fe90ddb444202d6c1dbd33d377ea4ad43b6a378351397bdfd405d49052f2c",
        "difference table and plot",
    )
    print("2,160 differences checked against pre-encode and decoded hashes")


def check_sources(directories, rows):
    previous = {}
    for directory, e in zip(directories, ("print", "side"), strict=True):
        data = json.loads((directory / "timing.json").read_text("utf8"))
        require(
            (data["width"], data["side"]) == ((1920, False) if e == "print" else (384, True)),
            directory,
            "camera",
        )
        entries = {(r["k"], r["t"]): r["pose"] for r in data["records"]}
        require(len(entries) == len(data["records"]) == 408, directory, "log")
        for k, t in product(TAKES, TIMES):
            if k != "A" and not 80 <= t < 140:
                continue
            pose = entries[k, t]
            expected = timing.play(t, k)
            expected["drop"] = timing.DROP
            for f in ("left", "right"):
                x, y, z = expected[f]
                expected[f] = [x, y, z - timing.DROP]
            # The archived logs must agree exactly with one another. Replaying
            # the keys on another platform can change the last bit of a sine.
            for f, v in expected.items():
                if f in ("left", "right"):
                    agrees = all(abs(x - y) < 1e-12 for x, y in zip(pose[f], v, strict=True))
                elif isinstance(v, bool):
                    agrees = pose[f] is v
                else:
                    agrees = abs(pose[f] - v) < 1e-12
                require(agrees, directory, k, t, f)
            if previous:
                require(pose == previous[k, t], directory, k, t, "camera mismatch")
            if t in JOIN and k in "CD":
                require(pose == entries[{"C": "A", "D": "B"}[k], t], directory, k, t, "join")
            png = directory / f"{k}{t:03d}.png"
            require(sha256(png.read_bytes()).hexdigest() == rows[e, k, t]["png_sha256"], png)
        previous = entries
        print(directory, "408 poses and PNGs OK")


def check_movie(path, width, film, expected):
    require(path.stat().st_size == int(film["bytes"]), path, "length")
    require(sha256(path.read_bytes()).hexdigest() == film["sha256"], path, "file hash")
    raw = subprocess.check_output(
        [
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
            path,
        ]
    )
    info = json.loads(raw)
    (stream,) = info["streams"]
    height = width * 9 // 16
    meta = dict(
        codec_type="video",
        codec_name="h264",
        width=width,
        height=height,
        pix_fmt="yuv420p",
        color_range="tv",
        color_space="bt709",
        color_primaries="bt709",
        color_transfer="iec61966-2-1",
        sample_aspect_ratio="1:1",
        time_base="1/12288",
        start_pts=0,
        duration_ts=86016,
        avg_frame_rate="24/1",
        nb_frames="168",
    )
    for f, v in meta.items():
        require(stream.get(f) == v, path, f, stream.get(f))
    tags = info["format"]["tags"]
    require((tags["artist"], tags["copyright"]) == ("Realism Lab", "CC BY 4.0"), path, "tags")
    packets = sorted(info["packets"], key=lambda p: p["pts"])
    output = (
        subprocess.check_output(
            [
                "ffmpeg",
                "-v",
                "error",
                "-nostdin",
                "-xerror",
                "-threads",
                "2",
                "-i",
                path,
                "-map",
                "0:v:0",
                "-fps_mode",
                "passthrough",
                "-threads",
                "1",
                "-f",
                "framehash",
                "-hash",
                "sha256",
                "pipe:1",
            ]
        )
        .decode("ascii")
        .splitlines()
    )
    require("#tb 0: 1/24" in output, path, "decoded time base")
    decoded = [line for line in output if not line.startswith("#")]
    for t, pkt, line, ref in zip(TIMES, packets, decoded, expected, strict=True):
        require(
            (pkt["pts"], pkt["duration"], int("K" in pkt["flags"]))
            == tuple(int(ref[f]) for f in ("pts", "length", "idr")),
            path,
            t,
            "packet clock",
        )
        require(pkt["data_hash"].lower() == "sha256:" + ref["coded_sha256"], path, t, "packet")
        parts = [s.strip() for s in line.split(",")]
        require(
            list(map(int, parts[:5])) == [0, t, t, 1, width * height * 3 // 2]
            and parts[5:] == [ref["decoded420_sha256"]],
            path,
            t,
            "decoded frame",
        )


def movie_paths(directory, prefix):
    paths = {(e, k): directory.resolve() / f"quiet-{k}-{e}.mp4" for e, k in FILMS}
    editions = {e for (e, k), path in paths.items() if path.is_file()}
    allowed = [set(WIDTH)]
    if prefix == CUT:
        allowed.extend([{"bench", "side"}, {"print"}])
    require(editions in allowed, directory, "unexpected editions", sorted(editions))
    for (e, k), path in paths.items():
        if e in editions:
            require(path.is_file(), "missing", path)
    return {key: path for key, path in paths.items() if key[0] in editions}


def check_directory(directory, prefix, films, frames):
    paths = movie_paths(directory, prefix)
    editions = {e for e, _ in paths}
    print(directory, "checking", *sorted(editions))
    # Only three rows per movie are stored for the plain splice. Check its
    # other 165 packets and decodes against the corresponding final ones.
    rows = frames[CUT] | frames[prefix] if prefix == SPLICE else frames[prefix]
    for (e, k), path in paths.items():
        check_movie(path, WIDTH[e], films[e, k], [rows[e, k, t] for t in TIMES])
        print(path.name, "file, packets and 168 decoded frames OK", flush=True)


def check_site(films):
    """Verify the 10 viewer files and 11 explicitly chosen pictures offline."""
    folder = HERE.parents[2] / "docs" / "media" / "quiet"
    for (edition, k), ref in films.items():
        if edition == "print":
            continue
        file = folder / f"quiet-{k}-{edition}.mp4"
        require(file.stat().st_size == int(ref["bytes"]), file, "bytes")
        require(sha256(file.read_bytes()).hexdigest() == ref["sha256"], file, "digest")
    with (HERE / "stills.tsv").open(encoding="utf8", newline="") as data:
        rows = list(csv.DictReader(data, delimiter="\t"))
    names = ["open.webp"] + [k + ext for k in TAKES for ext in (".webp", ".png")]
    require([r["name"] for r in rows] == names, "stills")
    for row in rows:
        name = row["name"]
        raw = (folder / name).read_bytes()
        require(len(raw) == int(row["bytes"]) and sha256(raw).hexdigest() == row["sha256"],
                name, "digest")
        if name.endswith(".png"):
            require(raw[1:4] == b"PNG" and raw[12:16] == b"IHDR", name)
            width = int.from_bytes(raw[16:20], "big")
            height = int.from_bytes(raw[20:24], "big")
        else:
            require(raw[8:16] == b"WEBPVP8 " and raw[23:26] == b"\x9d\x01\x2a", name)
            width = int.from_bytes(raw[26:28], "little") & 16383
            height = int.from_bytes(raw[28:30], "little") & 16383
        size = 1280 if name == "open.webp" else 128 if name.endswith(".png") else 960
        require((width, height) == (size, size * 9 // 16), name, width, height)
        require(int(row["frame"]) == (0 if name == "open.webp" else 102), name, "frame")
    print("Web copies and stills checked")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--media", type=Path, help="Final MP4s (viewer, print or both)")
    parser.add_argument("--first", type=Path, help="Directory of the 15 first encodes")
    parser.add_argument("--splice", type=Path, help="Directory of the 15 unboosted splices")
    parser.add_argument(
        "--sources",
        type=Path,
        nargs=2,
        metavar=("MASTER", "SIDE"),
        help="Original drawing directories including timing.json",
    )
    args = parser.parse_args()
    movies, frames = receipts()
    check_edges(frames)
    check_site(movies[CUT])
    if args.sources:
        check_sources(args.sources, frames[FIRST])
    for prefix, directory in ((CUT, args.media), (FIRST, args.first), (SPLICE, args.splice)):
        if directory is not None:
            check_directory(directory, prefix, movies[prefix], frames)


if __name__ == "__main__":
    main()
