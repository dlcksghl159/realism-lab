"""Remeasure the saved RGB differences and verify the illustrated panels offline."""

import hashlib
import json
import math
import struct
import sys
import zlib
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
SPEC = json.loads((HERE / "poses.json").read_text(encoding="utf-8"))
PROOF = json.loads((HERE / "proof.json").read_text(encoding="utf-8"))


def digest(data):
    return hashlib.sha256(data).hexdigest()


def check_inputs():
    required = {"studies/spool/paint/" + name for name in ("poses.json", "capture.mjs", "figure.mjs")}
    required.update(f"web/spool/{side}/room.mjs" for side in ("flat", "volume"))
    assert required <= set(PROOF["sources"])
    for name in set(PROOF["sources"]) - required:
        path = Path(name)
        assert path.suffix == ".mjs" and path.parent.as_posix() in ("web/spool/flat", "web/spool/volume")
    assert set(PROOF["files"]) == {"delta.png", "counts.tsv", "heights.png", "cover.png"}
    for base, files in ((ROOT, "sources"), (HERE, "files")):
        for name, saved in PROOF[files].items():
            data = (base / name).read_bytes()
            if not name.endswith(".png"):
                data = data.replace(b"\r\n", b"\n")
            assert digest(data) == saved, f"Stale proof for {name}"
    assert SPEC["thresholds"] == [1, 4, 12, 32]
    assert (SPEC["circleRadius"], SPEC["shiftLeft"]) == (24, 6)
    assert list(SPEC["cameras"]) == ["flat", "volume"]
    assert [v["board"] for v in SPEC["views"]] == [[288, 216], [960, 600]]
    assert SPEC["base"]["x"] == -42 and SPEC["base"]["z"] == 0
    assert SPEC["poses"]["turned"] == {"yaw": 35}
    assert str(PROOF["three"]) == "180"


def read_png(name, channels):
    """The recorder emits one IDAT chunk, 8-bit grayscale or RGB, filter 0."""
    data = (HERE / name).read_bytes()
    assert data.startswith(b"\x89PNG\r\n\x1a\n")
    start = 8
    chunks = []
    for expected in (b"IHDR", b"IDAT", b"IEND"):
        size, kind = struct.unpack_from(">I4s", data, start)
        end = start + 8 + size
        assert kind == expected
        checksum, = struct.unpack_from(">I", data, end)
        assert checksum == zlib.crc32(data[start+4:end])
        chunks.append(data[start+8:end])
        start = end + 4
    assert start == len(data) and chunks[-1] == b""
    w, h, bits, color, c, f, interlace = struct.unpack(">IIBBBBB", chunks[0])
    assert (bits, color, c, f, interlace) == (8, channels - 1, 0, 0, 0)
    stride = w * channels + 1
    rows = zlib.decompress(chunks[1])
    assert len(rows) == stride * h and not any(rows[::stride])
    return [rows[i+1:i+stride] for i in range(0, len(rows), stride)]


def difference_fields(atlas, run, view):
    """Restore each uncropped comparison by padding the tile with zeros."""
    x, y, n = view["crop"]
    w, h = view["board"]
    fields = {}
    columns = run["columns"]
    assert len(atlas[0]) // n == columns
    assert list(run["fullSha256"]) == list(SPEC["pairs"])
    for i, key in enumerate(SPEC["pairs"]):
        left = (i % columns) * n
        top = run["firstRow"] + (i // columns) * n
        rows = [row[left:left+n] for row in atlas[top:top+n]]
        full = bytearray(w*h)
        for j, pixels in enumerate(rows):
            a = (y+j)*w + x
            full[a:a+n] = pixels
        assert digest(full) == run["fullSha256"][key], f"Wrong tile or clipping in {key}"
        fields[key] = b"".join(rows)
    return fields


def projection(run, view):
    w, h = view["board"]
    if run["camera"] == "flat":
        scale = min(w/160, h/100)
        u, v = w/2 - 42*scale, h/2
        bound = 10.95 * scale
    else:
        s, c = math.sin(math.radians(38)), math.cos(math.radians(38))
        focal = 300 * min(w/166, h/112)
        depth = 300 - 18*s
        u, v = w/2 - 42*focal/depth, h/2 - 18*c*focal/depth
        # The recorder verifies an enclosing 11.5 mm sphere. Bound the change
        # in image position including perspective and the off-axis cap.
        magnification = math.sqrt(1 + (42**2 + (18*c)**2) / depth**2)
        bound = focal * 11.5 * magnification / (depth - 11.5)
    assert math.dist((u, v), run["eye"]) < 1e-6
    assert 0 < run["tieRadius"] <= bound + 1e-6
    if view["id"] == "phone":
        assert bound + math.sqrt(2) < 24, "The disk no longer hides the whole mark"
    x, y, n = view["crop"]

    def uncovered(left):
        dx = [(x+i+.5-u+left)**2 for i in range(n)]
        dy = [(y+j+.5-v)**2 for j in range(n)]
        return bytes(a+b > 24**2 for b in dy for a in dx)

    return uncovered(0), uncovered(6)


def tile(rgb, i, j):
    """Sample the center of each magnified phone pixel in the article."""
    left = 48 + j * 428
    top = (265, 760)[i]
    for row in rgb[top+1:top+396:3]:
        for x in range(left+1, left+396, 3):
            yield row[x*3:x*3+3]


def check_art(figures, side, fields, table, open_pixels):
    heights, cover = figures
    i = SPEC["cameras"].index(side)
    for j, key in enumerate(("castConflict", "rimConflict", "sameCues")):
        a, b = tile(heights, i, j), tile(heights, i, j+1)
        measured = bytes(max(abs(x-y) for x, y in zip(p, q)) for p, q in zip(a, b))
        assert measured == fields[key], f"Wrong panels for {key}"
    mint = bytes([127, 244, 198])
    coral = bytes([255, 147, 107])
    for j, key in enumerate(("rimAt0", "pinnedCast", "markedTurn")):
        pixels = list(tile(cover, i, j))
        assert len(pixels) == len(open_pixels)
        for k, px in enumerate(pixels):
            if not open_pixels[k]:
                assert px in (bytes([136, 139, 117]), bytes([18, 35, 40]))
            highlight = open_pixels[k] and fields[key][k] >= 12 and (j == 2 or table[k])
            if highlight:
                assert px == (coral if j == 2 else mint), f"Missing highlight in {key}"
            else:
                assert px not in (mint, coral), f"Extra highlight in {key}"


def check_row(label, values):
    row = "| " + label + " | " + " | ".join(f"{n:,}" for n in values) + " |"
    assert row in (HERE / "README.md").read_text(encoding="utf-8").splitlines(), row


def measure(run, view, fields, figures, lines):
    side = run["camera"]
    open_pixels, shifted = projection(run, view)
    table = bytes(not (a or b or c) for a, b, c in zip(
        fields["body0"], fields["body3"], fields["body12"]))
    for k, visible in enumerate(table):
        if visible:
            assert fields["rimLift3"][k] == fields["rimLift12"][k] == fields["rimAt0"][k]
            assert fields["litLift"][k] == fields["pinnedCast"][k]
            assert fields["sameCues"][k] == fields["sameConflict"][k] == fields["bareLift"][k] == 0

    # The three masks have a 0 or 1 in the low bit of every byte. Intersect
    # them exactly, without averaging the change over a block of pixels.
    visible, off_center, shared = [int.from_bytes(m, "little") for m in (open_pixels, shifted, table)]
    lookup = [bytes(i >= threshold for i in range(256)) for threshold in SPEC["thresholds"]]
    results = {}
    for key, data in fields.items():
        binary = [data.translate(lut) for lut in lookup]
        active = int.from_bytes(binary[2], "little")
        counts = [b.count(1) for b in binary] + [(active & m).bit_count() for m in
            (visible, shared, shared & visible, off_center, shared & off_center)]
        lines.append("\t".join([view["id"], side, key, *map(str, counts)]))
        results[key] = counts

    for key in ("rimAt3", "rimAt12", "pinnedRim", "pinnedGone", "unmarkedTurn", "repeat"):
        assert not any(fields[key]), f"Unexpected change in {key}"
    for key in ("rimAt0", "pinnedCast", "castConflict", "rimConflict", "raisedRim"):
        assert results[key][5] > 0, f"Missing table change in {key}"
    for key in ("bareLift", "sameCues", "sameConflict"):
        assert any(fields[key]) == (side == "volume")
    assert results["markedTurn"][2] > 0
    name = "overhead" if side == "flat" else "oblique"
    width, height = view["board"]
    check_row(f"{width} × {height} {name}", [results["rimAt0"][5],
              results["pinnedCast"][5], results["markedTurn"][2]])
    if view["id"] == "phone":
        check_art(figures, side, fields, table, open_pixels)
        assert not any(v and d for v, d in zip(open_pixels, fields["mark"]))
        assert (results["markedTurn"][4] > 0) == (side == "volume")
        assert (results["rimAt0"][6] > 0) == (side == "volume")
        assert results["pinnedCast"][6] > 0
        if side == "flat":
            assert results["rimAt0"][8] > 0 and results["markedTurn"][7] > 0
        for key, cue in (("rimAt0", "rim"), ("pinnedCast", "cast"), ("markedTurn", "turn")):
            counts = []
            for disk, threshold in ((open_pixels, 12), (shifted, 12), (open_pixels, 4), (open_pixels, 32)):
                counts.append(sum(d >= threshold for j, d in enumerate(fields[key])
                                  if disk[j] and (cue == "turn" or table[j])))
            check_row(name.title() + " " + cue, counts)
    return results


def main():
    if not __debug__:
        raise SystemExit("Run without -O so the proof checks are active")
    check_inputs()
    atlas = read_png("delta.png", 1)
    figures = [read_png(name, 3) for name in ("heights.png", "cover.png")]
    lines = ["size\tcamera\tpair\tany\tge4\tge12\tge32\tafterCover12\ttable12\t"
             "tableAfterCover12\tshiftLeft12\ttableShiftLeft12"]
    order = [(v, side) for v in SPEC["views"] for side in SPEC["cameras"]]
    assert len(order) == len(PROOF["runs"])
    next_row = 0
    for run, (view, side) in zip(PROOF["runs"], order):
        assert (run["size"], run["camera"], run["firstRow"]) == (view["id"], side, next_row)
        fields = difference_fields(atlas, run, view)
        stats = measure(run, view, fields, figures, lines)
        next_row += math.ceil(len(fields) / run["columns"]) * view["crop"][2]
        print(run["size"], side, "rim", stats["rimAt0"][5], "cast", stats["pinnedCast"][5],
              "turn", stats["markedTurn"][2])
    assert next_row == len(atlas)
    assert lines == (HERE / "counts.tsv").read_text(encoding="utf-8").splitlines()
    print(f"Verified {len(lines)-1} complete difference fields and both illustrated comparisons.")


if __name__ == "__main__":
    main()
