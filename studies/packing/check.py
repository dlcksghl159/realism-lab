"""Replay byte budgets offline. Optionally check live sheets without third-party packages."""

import argparse
from collections import Counter
import csv
import hashlib
from math import log2
from pathlib import Path
import re
import struct
import zlib

HERE = Path(__file__).resolve().parent
PNG = b"\x89PNG\r\n\x1a\n"
COLUMNS = {
    "inputs": "path bytes sha256",
    "png": (
        "path width height rgb_sha256 sharp idats phys joined same signed_rows entropy_rows "
        "sub signed entropy sub_sha256 signed_sha256 entropy_sha256"
    ),
    "webp": "path width height rgb_sha256 sharp q90 sharp_sha256 q90_sha256",
    "times": "path sharp predict sub signed entropy q90",
}

# Original, pilot, Sub, all filters. The last two columns both use the
# smaller of the original and both lossless choices for each WebP.
EXPECTED = {
    "crema": (5594936, 4942684, 5334599, 4816943),
    "dial": (22295675, 20884663, 21684125, 20178070),
    "edit": (14954054, 13618895, 14553247, 13297332),
    "sun": (5595396, 5403283, 5405052, 5241272),
    "gauge": (13018438, 12635284, 12630264, 12630264),
    "grate": (13810410, 13508390, 13458052, 13458052),
    "nozzle": (10992752, 10940260, 10940202, 10940202),
    "spoon": (18581364, 17723476, 17720450, 17720450),
}
FIRST = (14800946, 14149245, 14286957, 14015969)
HELD = (90042079, 85507690, 87439034, 84266616)
LEDGERS = {
    "inputs": "6d72b806fedf8827edbf9abdea8d736ba281330a9d156e757aadc38cb6245ede",
    "png": "b49db2d5aeff11f84a94e1b9a1c5670fb11d5799596eb4ff0b886f2c41b2be3a",
    "webp": "96751f67cf1b660cbacefd3c8bbeb935160495dcda1aa38e16c8c7f4bef7d4a7",
    "times": "dc33e7773b72f9f2298bba6059cc235cecb8a95fb021389fca8ff4852b53f5fb",
}


def require(condition, message):
    if not condition:
        raise ValueError(message)


def rgb_rows(data, width, height):
    """Reverse method 0 on non-interlaced RGB8 scanlines of a known shape."""
    stride = 3 * width
    require(width > 0 and height > 0 and len(data) == height * (1 + stride), "scanline length")
    output = bytearray()
    prev = bytearray(stride)
    for pos in range(0, len(data), 1 + stride):
        kind = data[pos]
        row = bytearray(data[pos + 1 : pos + 1 + stride])
        if kind == 1:
            for j in range(3, stride):
                row[j] = (row[j] + row[j - 3]) & 255
        elif kind == 2:
            for j in range(stride):
                row[j] = (row[j] + prev[j]) & 255
        elif kind == 3:
            for j in range(stride):
                left = row[j - 3] if j >= 3 else 0
                row[j] = (row[j] + ((left + prev[j]) >> 1)) & 255
        elif kind == 4:
            for j in range(stride):
                a = row[j - 3] if j >= 3 else 0
                b = prev[j]
                c = prev[j - 3] if j >= 3 else 0
                p = a + b - c
                da, db, dc = abs(p - a), abs(p - b), abs(p - c)
                near = a if da <= db and da <= dc else b if db <= dc else c
                row[j] = (row[j] + near) & 255
        elif kind != 0:
            raise ValueError(f"Unexpected PNG filter {kind}")
        output.extend(row)
        prev = row
    return bytes(output)


def scanlines(file, width, height):
    """Require the original envelope, including its single data chunk."""
    require(file[:8] == PNG, "PNG signature")
    pos = 8
    for tag in (b"IHDR", b"IDAT", b"IEND"):
        size, code = struct.unpack_from(">I4s", file, pos)
        stop = pos + 8 + size
        require(code == tag and stop + 4 <= len(file), f"expected {tag!r} at {pos}")
        want = int.from_bytes(file[stop : stop + 4], "big")
        require(want == zlib.crc32(file[pos + 4 : stop]), f"CRC for {tag!r}")
        payload = file[pos + 8 : stop]
        if tag == b"IHDR":
            require(
                payload == struct.pack(">IIBBBBB", width, height, 8, 2, 0, 0, 0), "RGB8 header"
            )
        elif tag == b"IDAT":
            stream = zlib.decompressobj()
            raw = stream.decompress(payload, height * (3 * width + 1) + 1)
            require(stream.eof and not stream.unused_data, "single complete zlib stream")
            require(len(raw) == height * (3 * width + 1), "decompressed length")
        else:
            require(not payload and stop + 4 == len(file), "PNG end")
        pos = stop + 4
    return raw


def read(name):
    with (HERE / f"{name}.tsv").open(encoding="ascii", newline="") as data:
        rows = csv.DictReader(data, delimiter="\t")
        require(rows.fieldnames == COLUMNS[name].split(), f"{name} header")
        result = {}
        for i, r in enumerate(rows, 2):
            key = r["path"]
            require(key not in result and None not in r and all(r.values()), f"{name} line {i}")
            require(
                re.fullmatch(r"(light/[a-z]+/[a-z0-9-]+\.png|lens/[a-z0-9-]+\.webp)", key), key
            )
            for field, value in r.items():
                if field.endswith("sha256"):
                    require(re.fullmatch("[a-f0-9]{64}", value), f"{key} {field}")
                elif field not in ("path", "phys", "signed_rows", "entropy_rows"):
                    if name == "times" and value == "-":
                        continue
                    require(value.isdecimal(), f"{key} {field}")
                    r[field] = int(value)
            result[key] = r
        return result


def dial_scores(rgb, stride):
    """Compare two predictors on the second row of the published witness."""
    up, line = rgb[:stride], rgb[stride : stride * 2]
    average, paeth = [], []
    for j, value in enumerate(line):
        a, b = line[j - 3] if j >= 3 else 0, up[j]
        c = up[j - 3] if j >= 3 else 0
        average.append((value - (a + b) // 2) % 256)
        nearest = min((a, b, c), key=lambda n: abs(a + b - c - n))
        paeth.append((value - nearest) % 256)
    for values, expected in ((average, (4051, 11609)), (paeth, (3820, 12054))):
        signed = sum(min(n, 256 - n) for n in values)
        entropy = sum(k * log2(stride / k) for k in Counter(values).values())
        require((signed, round(entropy)) == expected, "second-row predictor comparison")


def check_live(row, root):
    name = row["path"]
    data = (root / name).read_bytes()
    w, h = row["width"], row["height"]
    if name.endswith(".png"):
        raw = scanlines(data, w, h)
        rgb = rgb_rows(raw, w, h)
        require(hashlib.sha256(rgb).hexdigest() == row["rgb_sha256"], name)
        if name == "light/dial/center-broad-a.png":
            dial_scores(rgb, 3 * w)
            if hashlib.sha256(data).hexdigest() != row["signed_sha256"]:
                return
            require(
                (rgb[0], raw[3 * w + 1], raw[3 * w + 2], rgb[3 * w]) == (195, 4, 1, 196),
                "dial transition",
            )
            # Replay the original reader's unchecked assumption about every row.
            wrong = bytearray(raw)
            wrong[:: 3 * w + 1] = bytes([1]) * h
            old = rgb_rows(wrong, w, h)
            require(old[:6384] == rgb[:6384] and old[6384] == 1, "first mismatch")
            require(
                sum(a != b for a, b in zip(old, rgb, strict=True)) == 1_551_344, "unchecked Sub"
            )
    else:
        # The standard library cannot decode VP8L. Accept only a byte stream
        # already checked by both decoders. The Node verifier handles fresh ones.
        fingerprint = len(data), hashlib.sha256(data).hexdigest()
        approved = {(row["bytes"], row["sha256"])}
        approved.update((row[k], row[k + "_sha256"]) for k in ("sharp", "q90"))
        require(fingerprint in approved, f"{name} unknown WebP, check with measure.mjs verify")


def check_row(row, times):
    path = row["path"]
    size = row["width"] * row["height"]
    require(0 < size <= 4_000_000, f"{path} dimensions")
    require(0 < row["bytes"] < 3 * size and 0 < row["sharp"] < 3 * size, path)
    if path.endswith(".png"):
        require(row["phys"] == "000003e8000003e801", f"{path} pHYs")
        require(row["idats"] > 1 and row["same"] == 1, f"{path} pilot filters")
        require(row["sharp"] - row["joined"] == 21 + 12 * (row["idats"] - 1), f"{path} envelope")
        for key in ("signed_rows", "entropy_rows"):
            counts = list(map(int, row[key].split(",")))
            require(len(counts) == 5 and min(counts) >= 0 and sum(counts) == row["height"], path)
            require(counts[1] != row["height"], f"{path} all Sub")
        for key in ("sub", "signed", "entropy", "joined"):
            require(57 < row[key] < 3 * size, f"{path} {key}")
    else:
        require(0 < row["q90"] < 3 * size, path)
        require(all(row[k] % 2 == 0 for k in ("bytes", "sharp", "q90")), f"{path} RIFF size")
    for field, value in times.items():
        if field != "path":
            present = field == "sharp" or (field == "q90") == path.endswith(".webp")
            require(
                (isinstance(value, int) and value > 0) if present else value == "-",
                f"{path} {field} time",
            )


def totals(rows):
    """Keep the original on a tie. Pick each alternative separately per sheet."""
    values = [0] * 4
    for r in rows:
        before = r["bytes"]
        pilot = min(before, r["sharp"])
        if r["path"].endswith(".png"):
            strict = min(before, r["sub"])
            full = min(strict, r["joined"], r["signed"], r["entropy"])
        else:
            strict = full = min(pilot, r["q90"])
        for i, n in enumerate((before, pilot, strict, full)):
            values[i] += n
    return tuple(values)


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--media", type=Path, help="Also inspect files under a docs/media directory")
    cli.add_argument("--kind", choices=["png", "webp"], help="Check just these live files")
    args = cli.parse_args()
    if args.kind and not args.media:
        cli.error("--kind requires --media")
    sources = read("inputs")
    png, webp, times = read("png"), read("webp"), read("times")
    require(len(png) == 49 and len(webp) == 21 and len(sources) == 70, "file counts")
    require(list(sources) == sorted(png | webp) == sorted(times), "source names or order")
    groups = {}
    sample = []
    rest = []
    for path, source in sources.items():
        item = png[path] if path.endswith(".png") else webp[path]
        row = source | item
        check_row(row, times[path])
        group = path.split("/")[1].split("-")[0]
        (rest if group in groups else sample).append(row)
        groups.setdefault(group, []).append(row)
        if args.media and (not args.kind or path.endswith("." + args.kind)):
            try:
                check_live(row, args.media)
            except (ValueError, zlib.error, struct.error) as error:
                raise ValueError(f"{path} failed, {error}") from error
    require(set(groups) == set(EXPECTED), "scene groups")
    for group, rows in groups.items():
        require(totals(rows) == EXPECTED[group], f"{group} totals {totals(rows)}")
    require(len(sample) == 8 and len(rest) == 62, "holdout split")
    require(totals(sample) == FIRST and totals(rest) == HELD, "selection totals")
    require(sum(r["idats"] for r in png.values()) == 5490, "chunk count")
    require(sum(r["signed"] < r["entropy"] for r in png.values()) == 26, "Signed wins")
    require(sum(r["sharp"] - r["signed"] for r in png.values()) == 1256462, "Signed gain")
    require(
        sum(r["signed"] - min(r["signed"], r["entropy"]) for r in png.values()) == 59446,
        "extra search",
    )
    require(
        sum(min(r["sharp"], r["q90"]) > sources[k]["bytes"] for k, r in webp.items()) == 4,
        "WebP grows",
    )
    for name, expected in LEDGERS.items():
        data = (HERE / (name + ".tsv")).read_text(encoding="ascii")
        require(
            hashlib.sha256(data.encode("ascii")).hexdigest() == expected, f"changed {name}.tsv"
        )
    before, pilot, strict, full = totals(sample + rest)
    print(f"70 sheets, {before:,} bytes. Pilot saved {before - pilot:,}.")
    print(
        f"Keeping Sub saved {before - strict:,}. Allowing all row filters saved {before - full:,}."
    )
    if args.media:
        if args.kind != "webp":
            print("Decoded and checked 49 PNG sheets.")
        if args.kind != "png":
            print("Checked 21 WebP files against approved byte digests.")


if __name__ == "__main__":
    main()
