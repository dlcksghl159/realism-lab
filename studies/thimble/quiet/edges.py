"""Compare takes at the same frame. Stream the images to a table and a difference plot."""

import argparse
from contextlib import ExitStack
import csv
from hashlib import sha256
from pathlib import Path
import subprocess

from check import CUT, FIRST, HERE, PAIRS, STAGES, WIDTH, WINDOW, movie_paths, read, require
from encode import filter_spec


FIELDS = (
    "edition stage pair t y_changed y_ge4 y_ge8 y_ge16 y_max y_mae "
    "cell_ge4 cell_ge8 cell_ge16 cell_max cell_mae uv_changed uv_max"
).split()


def stream(stage, folder, edition, key):
    args = ["ffmpeg", "-nostdin", "-v", "error", "-xerror", "-threads", "2"]
    if stage == "input":
        args += [
            "-framerate",
            "24",
            "-start_number",
            "80",
            "-start_number_range",
            "1",
            "-i",
            folder / (key + "%03d.png"),
            "-vf",
            filter_spec(WIDTH[edition]),
        ]
    else:
        args += [
            "-i",
            folder / f"quiet-{key}-{edition}.mp4",
            "-vf",
            "trim=start_frame=80:end_frame=140",
        ]
    args += [
        "-filter_threads",
        "2",
        "-map",
        "0:v:0",
        "-fps_mode",
        "passthrough",
        "-frames:v",
        "60",
        "-threads",
        "1",
        "-pix_fmt",
        "yuv420p",
        "-f",
        "rawvideo",
        "pipe:1",
    ]
    return subprocess.Popen(args, stdout=subprocess.PIPE)


def measure(delta):
    import numpy as np

    # Native signed differences fit int16. Sum before taking the absolute
    # value. Opposing changes inside a cell can cancel. Keep fractional codes.
    side = delta.shape[1] // 128
    area = side * side
    cells = delta.reshape(72, side, 128, side).sum(axis=(1, 3), dtype=np.int32)
    native = np.abs(delta)
    pooled = np.abs(cells)
    yield np.count_nonzero(native)
    for block, scale in ((native, 1), (pooled, area)):
        for threshold in (4, 8, 16):
            yield np.count_nonzero(block >= threshold * scale)
        yield int(block.max()) if scale == 1 else f"{block.max() / scale:.8f}"
        yield f"{block.sum(dtype=np.int64) / delta.size:.8f}"


def generate(edition, stage, directory, receipts, maps):
    import numpy as np

    w = WIDTH[edition]
    h = w * 9 // 16
    size = w * h * 3 // 2
    digest = "source420_sha256" if stage == "input" else "decoded420_sha256"
    with ExitStack() as stack:
        streams = {k: stack.enter_context(stream(stage, directory, edition, k)) for k in "ABCD"}
        try:
            for t in WINDOW:
                planes = {}
                for k, process in streams.items():
                    raw = process.stdout.read(size)
                    require(len(raw) == size, stage, edition, k, t, "truncated frame")
                    require(
                        sha256(raw).hexdigest() == receipts[edition, k, t][digest],
                        stage,
                        edition,
                        k,
                        t,
                        digest,
                    )
                    planes[k] = np.frombuffer(raw, np.uint8)
                for a, b in PAIRS:
                    delta = np.subtract(planes[a], planes[b], dtype=np.int16)
                    y = delta[: w * h].reshape(h, w)
                    uv = np.abs(delta[w * h :])
                    if edition == "side" and t == 139 and a == "A":
                        maps[stage, a + b] = np.abs(y)
                    yield tuple(
                        map(
                            str,
                            (edition, stage, a + b, t, *measure(y), np.count_nonzero(uv), uv.max()),
                        )
                    )
            for k, process in streams.items():
                require(not process.stdout.read(1) and process.wait() == 0, edition, stage, k)
        finally:
            for process in streams.values():
                if process.poll() is None:
                    process.kill()


def regenerate(args, maps):
    first = read(FIRST, "frames")
    cut = read(CUT, "frames")
    available = movie_paths(args.media, CUT) if args.media else {}
    if args.out:
        require(len(available) == 15, "need all 15 final MP4s to write a table")
    for e in WIDTH:
        for stage in STAGES:
            if stage == "input":
                directory = args.sources[1 if e == "side" else 0] if args.sources else None
            elif stage == "first":
                directory = args.first
            else:
                directory = args.media if (e, "A") in available else None
            if directory is None:
                continue
            print("Measuring", e, stage, flush=True)
            yield from generate(
                e, stage, directory.resolve(), cut if stage == "cut" else first, maps
            )


def plate(maps):
    """Draw the 128 by 72 comparisons at integer scale, one run of pixels per stroke."""
    import numpy as np

    paper, ink, quiet = "#112127", "#fff7df", "#c6d6d4"
    colours = ("#20383e", "#647d83", "#74e5d1", "#ffd05e")
    svg = [
        '<svg xmlns="http://www.w3.org/2000/svg" width="1448" height="784" '
        'viewBox="0 0 1448 784" role="img" aria-labelledby="title desc">',
        '<title id="title">Where do the two takes differ at frame 139?</title>',
        '<desc id="desc">At the side camera, A and C share a pose. Their luma planes '
        "match at input, differ in 5,105 places after the first encode, and match in "
        "the final cut. A and D have different hands in all three comparisons.</desc>",
        f'<rect width="1448" height="784" fill="{paper}"/>',
        '<g font-family="Arial, sans-serif">',
    ]

    def label(x, y, words, size=23, fill=quiet, weight=400):
        svg.append(
            f'<text x="{x}" y="{y}" font-size="{size}" fill="{fill}" '
            f'font-weight="{weight}">{words}</text>'
        )

    label(36, 58, "Where do the two takes differ?", 42, ink, 700)
    label(36, 99, "Side camera    ·    Frame 139    ·    128 × 72 luma samples", 25)
    label(976, 48, "Absolute difference in luma codes")
    for index, name in enumerate(("0", "1–3", "4–7", "8+")):
        x = 976 + 112 * index
        svg.append(f'<rect x="{x}" y="73" width="23" height="23" fill="{colours[index]}"/>')
        label(x + 33, 94, name, 24, ink)
    for j, (pair, note) in enumerate((("AC", "Same pose"), ("AD", "Hands differ"))):
        y = 190 + 308 * j
        label(36, y + 97, " / ".join(pair), 34, ink, 700)
        label(36, y + 133, note)
        for i, stage in enumerate(STAGES):
            x = 188 + 418 * i
            if j == 0:
                label(
                    x, 165, ("Before compression", "First decode", "Final decode")[i], 28, ink, 700
                )
            image = maps[stage, pair]
            svg.append(f'<g transform="translate({x} {y}) scale(3)" shape-rendering="crispEdges">')
            svg.append(f'<rect width="128" height="72" fill="{colours[0]}"/>')
            for step, colour in zip((1, 4, 8), colours[1:], strict=True):
                mask = np.pad(image >= step, ((0, 0), (1, 1)))
                runs = np.diff(mask.astype(np.int8), axis=1)
                ys, starts = np.nonzero(runs == 1)
                _, ends = np.nonzero(runs == -1)
                if len(starts):
                    path = "".join(
                        f"M{a} {b}.5h{c - a}" for a, b, c in zip(starts, ys, ends, strict=True)
                    )
                    svg.append(f'<path stroke="{colour}" fill="none" d="{path}"/>')
            svg.append("</g>")
            label(x, y + 253, f"{np.count_nonzero(image):,} differ", 24, ink, 700)
            label(x + 200, y + 253, f"{np.count_nonzero(image >= 8)} by 8+ codes", 23, colours[3])
    return "\n".join([*svg, "</g>", "</svg>", ""])


def report(rows):
    print("Table at side frame 139. AC has equal poses, AD has different hands.")
    print("stage   pair   changed   gap>=8   mean absolute gap")
    for r in rows:
        if r["edition"] == "side" and r["t"] == "139" and r["pair"] in ("AC", "AD"):
            print(
                f"{r['stage']:<7} {r['pair']} {r['y_changed']:>10} {r['y_ge8']:>8} {r['y_mae']:>18}"
            )
    side = [
        r
        for r in rows
        if r["edition"] == "side" and r["stage"] == "first" and r["pair"] in ("AC", "BD")
    ]
    turns = [r for r in side if int(r["t"]) < 137]
    matches = [r for r in side if int(r["t"]) >= 137]
    print(
        "First side encode. AC and BD, minimum count at 8+ while heads differ",
        min(int(r["y_ge8"]) for r in turns),
        "maximum after matching",
        max(int(r["y_ge8"]) for r in matches),
    )
    print(
        "At 16+, zero gaps for",
        sum(r["y_ge16"] == "0" for r in turns),
        "of",
        len(turns),
        "different head poses",
    )
    print("Bench AC before encoding. Count of luma gaps of at least 8 codes.")
    for r in rows:
        if (r["edition"], r["stage"], r["pair"]) == ("bench", "input", "AC") and r["t"] in (
            "102",
            "136",
            "137",
        ):
            print(r["t"], r["y_ge8"], "pixels,", r["cell_ge8"], "cells of 10x10")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--first", type=Path, help="First MP4 directory")
    parser.add_argument("--media", type=Path, help="Final MP4 directory")
    parser.add_argument("--sources", type=Path, nargs=2, metavar=("MASTER", "SIDE"))
    parser.add_argument("--out", type=Path, help="Write a new .tsv and matching .svg")
    args = parser.parse_args()
    if args.out and not (args.first and args.media and args.sources):
        parser.error("--out requires --first, --media and --sources")
    if args.out and (
        args.out.suffix != ".tsv" or args.out.exists() or args.out.with_suffix(".svg").exists()
    ):
        parser.error("Choose a new .tsv path and leave its matching .svg path free")
    maps = {}
    measured = list(regenerate(args, maps))
    if args.out:
        with args.out.open("x", newline="", encoding="utf8") as handle:
            writer = csv.writer(handle, delimiter="\t", lineterminator="\n")
            writer.writerow(FIELDS)
            writer.writerows(measured)
        with args.out.with_suffix(".svg").open("x", encoding="utf8", newline="\n") as handle:
            handle.write(plate(maps))
    elif len(maps) == 6:
        require(plate(maps) == (HERE / "edges.svg").read_text("utf8"), "difference plate")
    with (args.out or HERE / "edges.tsv").open(encoding="utf8", newline="") as handle:
        rows = list(csv.DictReader(handle, delimiter="\t"))
    reference = {tuple(row.values()) for row in rows}
    require(len(reference) == len(rows) == 2160, "edge table size")
    for row in measured:
        require(row in reference, *row[:4], "measurement")
    if measured:
        print(len(measured), "measurements OK")
    report(rows)


if __name__ == "__main__":
    main()
