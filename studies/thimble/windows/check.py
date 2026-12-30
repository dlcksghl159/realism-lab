"""Recount the experiment using Python 3.10+, with no image or numerical libraries."""

import argparse
from base64 import b64decode
from collections import Counter
import csv
from decimal import Decimal
from functools import lru_cache
from hashlib import sha256
import json
from pathlib import Path
from statistics import median
import struct
from xml.etree import ElementTree
from zipfile import ZipFile
import zlib

HERE = Path(__file__).resolve().parent
SLATE = bytes((44, 58, 64))
TICKS = range(24)
SEEDS = (13, 307)
ART = (0, 4, 8, 10, 12, 16, 20, 22)
# Pin uncompressed data only. ZIP headers, timestamps and encoders can differ.
DIGEST = "1cb6028e04195f23b51e09739326a40d637d231adb5d3323da60dfc200f69d66"


def table(path):
    with path.open(encoding="utf8", newline="") as f:
        return list(csv.DictReader(f, delimiter="\t"))


def check_archive(root):
    cloth = HERE.parent / "cloth"
    source = {r["image"]: r for r in table(cloth / "renders.tsv")}
    raw = {}
    with ZipFile(root / "plates.zip") as z, ZipFile(cloth / "small.zip") as old:
        assert len(z.infolist()) == 192
        digest = sha256()
        for name in sorted(z.namelist()):
            w, q, seed, t = map(int, Path(name).stem.split("-"))
            assert name == f"{w}-{q}-{seed}-{t:02d}.rgba"
            original = source[f"run{t:02d}-0-w{seed}.png"]
            assert z.getinfo(name).comment.decode("ascii") == original["sha256"]
            blob = z.read(name)
            assert len(blob) == 4 * w * w
            digest.update(blob)
            raw[w, q, seed, t] = blob
        assert digest.hexdigest() == DIGEST
        for n in (24, 48):
            for q in (0, 1):
                for seed in SEEDS:
                    colors = [raw[n, q, seed, k] for k in TICKS]
                    assert len({(r[::4], r[1::4], r[2::4]) for r in colors}) == 24
        for t in TICKS:
            prior = old.read(f"run{t:02d}-0-48.rgba")
            for i, seed in enumerate(SEEDS):
                alpha = raw[48, 0, seed, t][3::4]
                assert (
                    alpha
                    == prior[
                        (1 + 2 * i) * 4 * 48 * 48 + 3 : (2 + 2 * i) * 4 * 48 * 48 : 4
                    ]
                )
                # A second reduction of rounded alpha may drift by one byte.
                for k, v in enumerate(raw[24, 0, seed, t][3::4]):
                    j = 96 * (k // 24) + 2 * (k % 24)
                    coarse = (sum(alpha[j + d] for d in (0, 1, 48, 49)) + 2) // 4
                    assert abs(v - coarse) <= 1
    return raw


def read_cues(raw, poses, n, q, seed, cue):
    out = {}
    for t in ART:
        rgba = raw[n, q, seed, t]
        if cue == "soles":
            dots = bytearray(n * n)
            for k in ("near", "far"):
                x, _, z = poses[t][k]
                col = int(((426 + 6 * x) * n + 192 * q) // 768)
                row = int(((666 - 6 * z) * n) // 768)
                dots[row * n + col] += 1
            out[t] = bytes(dots)
        elif cue == "rgb":
            out[t] = tuple(rgba[i : i + 3] for i in range(0, len(rgba), 4))
        else:
            assert cue in ("lower", "whole")
            alpha = bytes(v > 127 for v in rgba[3::4])
            out[t] = alpha if cue == "whole" else alpha[-n * n // 4 :]
    return out


def schedules(control=False):
    for cut, cards in (
        ("close", (0, 4, 8, 12, 16, 20)),
        ("wide", (0, 8, 10, 12, 20, 22)),
    ):
        yield cut, "equal", [k for k in cards for _ in range(4)]
        ends = cards[1:] + (24,)
        yield cut, "original", [k for k, j in zip(cards, ends) for _ in range(j - k)]
    if control:
        yield (
            "one_late",
            "original",
            [0] * 8 + [8] * 3 + [10] + [12] * 8 + [20] * 2 + [22] * 2,
        )


def windows(strip, length, step=1):
    return [tuple(strip[(k + step * d) % 24] for d in range(length)) for k in TICKS]


def shared(items, other):
    return sum((Counter(items) & Counter(other)).values())


def anonymize(w):
    code = {v: i for i, v in enumerate(dict.fromkeys(w))}
    return tuple(code[v] for v in w)


def check_timing(root):
    timing = table(root / "timing.tsv")
    assert len(timing) == 10
    for cut, holds, sequence in schedules(True):
        for m in (4, 24):
            w = windows(sequence, m)
            a = [anonymize(x) for x in w]
            b = [anonymize(x[::-1]) for x in w]
            matches = shared(a, b)
            still = sum(len(set(x)) == 1 for x in w)
            fixed = sum(x == y for x, y in zip(a, b))
            row = dict(
                cut=cut,
                holds=holds,
                ticks=str(m),
                paired=str(matches),
                same_entry=str(fixed),
                still=str(still),
            )
            timing.remove(row)
            assert matches == (0 if cut == "one_late" and m == 24 else 24)
    assert not timing


def compare(a, b):
    return {
        (i, j): sum(x != y for x, y in zip(f, g))
        for i, f in a.items()
        for j, g in b.items()
    }


def totals(d, frames, candidates):
    return [sum(d[pair] for pair in zip(frames, w)) for w in candidates]


def summarize(report, a, b, own, swap, forward, reverse):
    for seed, images in ((13, a), (307, b)):
        # Convert pictures to exact IDs, merging only byte-identical inputs.
        ids = {value: i for i, value in enumerate(images.values())}

        def recode(lines):
            return [tuple(ids[images[k]] for k in line) for line in lines]

        report["paired" + str(seed)] = shared(recode(forward), recode(reverse))
    v = [[], [], [], []]
    for i, f in enumerate(forward):
        same = totals(swap, f, forward)
        v[0].append(min(totals(own, f, reverse)))
        v[1].append(same[i])
        v[2].append(min(same))
        v[3].append(min(totals(swap, f, reverse)))
    for name, x in zip(("reverse13", "copy", "forward307", "reverse307"), v):
        report[name + "Min"] = min(x)
        report[name + "Median"] = median(x)
        report[name + "Max"] = max(x)
    report["forwardCloser"] = sum(f < r for f, r in zip(v[2], v[3]))
    report["tie"] = sum(f == r for f, r in zip(v[2], v[3]))
    report["reverseCloser"] = 24 - report["tie"] - report["forwardCloser"]
    assert (
        report["reverseCloser"] == 0
        and report["tie"] == report["paired13"] == report["paired307"]
    )
    if report["cue"] != "soles":
        assert report["tie"] == sum(len(set(f)) == 1 for f in forward)
    if (
        report["cut"] == "wide"
        and report["holds"] == "original"
        and report["ticks"] == 4
        and not report["rightQuarters"]
    ):
        expected = {
            24: dict(
                rgb=(192, 384, 348, 550),
                lower=(7, 14, 0, 14),
                whole=(12, 24, 0, 24),
                soles=(0, 0, 0, 0),
            ),
            48: dict(
                rgb=(668, 1336, 1744, 2214),
                lower=(32, 64, 0, 64),
                whole=(86, 172, 0, 172),
                soles=(4, 8, 0, 8),
            ),
        }
        assert forward[10] == (10, 10, 12, 12)
        assert (own[10, 12], v[0][10], v[1][10], v[3][10]) == expected[report["size"]][
            report["cue"]
        ]
    return {k: str(v) for k, v in report.items()}


def displaced(report, images, f, r):
    size, m = report["size"], report["ticks"]
    # Quantize to the nearest whole cell in the widened canvas.
    path = [(54 * size * k + 1536) // 3072 for k in range(m)]
    width = path[-1]
    rgb = report["cue"] == "rgb"
    fill = SLATE if rgb else b"\x00"

    @lru_cache(None)
    def shift(idx, x):
        v = images[idx]
        rows = []
        for j in range(0, len(v), size):
            line = v[j : j + size]
            rows.append(
                fill * x + (b"".join(line) if rgb else line) + fill * (width - x)
            )
        return b"".join(rows)

    def lift(walk, offsets):
        return [tuple(shift(idx, x) for idx, x in zip(row, offsets)) for row in walk]

    both = [lift(walk, path) + lift(walk, path[::-1]) for walk in (f, r)]
    same = shared(both[0][:24], both[1][:24])
    tied = shared(both[0][:24], both[1][24:])
    crossed = shared(*both)
    assert tied == 0 and same == report["paired13"] and crossed == 2 * same
    return dict(
        size=str(size),
        cut=report["cut"],
        holds=report["holds"],
        ticks=str(m),
        cue=report["cue"],
        tied=str(tied),
        same=str(same),
        crossed=str(crossed),
    )


def recalculate(root, raw):
    poses = json.loads(
        (HERE.parent / "studio" / "poses.json").read_bytes(), parse_float=Decimal
    )
    poses = {p["step"]: p for p in poses if p["action"] == "run"}
    counts = table(root / "matches.tsv")
    motion = table(root / "travel.tsv")
    assert len(counts) == 128 and len(motion) == 64
    for n in (24, 48):
        for q in (0, 1):
            for cue in ("rgb", "whole", "lower", "soles"):
                a, b = (read_cues(raw, poses, n, q, seed, cue) for seed in SEEDS)
                d, e = compare(a, a), compare(a, b)
                for cut, holds, s in schedules():
                    for m in (24, 4):
                        forward = windows(s, m)
                        reverse = windows(s, m, -1)
                        row = dict(
                            size=n,
                            rightQuarters=q,
                            cut=cut,
                            holds=holds,
                            ticks=m,
                            cue=cue,
                        )
                        stats = summarize(row, a, b, d, e, forward, reverse)
                        counts.remove(stats)
                        if not q:
                            motion.remove(displaced(row, a, forward, reverse))
    assert not counts and not motion


def unpack(blob):
    assert blob[:8] == b"\x89PNG\r\n\x1a\n"
    w, h, depth, mode, zipper, filt, interlace = struct.unpack(">IIBBBBB", blob[16:29])
    assert (depth, mode, zipper, filt, interlace) == (8, 2, 0, 0, 0)
    n = struct.unpack(">I", blob[33:37])[0]
    assert blob[37:41] == b"IDAT"
    image = zlib.decompress(blob[41 : 41 + n])
    assert len(image) == h * (1 + 3 * w)
    assert not any(image[:: 1 + 3 * w])
    return [image[j + 1 : j + 1 + 3 * w] for j in range(0, len(image), 1 + 3 * w)]


def check_art(root, raw):
    page = ElementTree.parse(root / "pair.svg")
    embedded = iter(page.findall(".//{*}image"))
    cells = page.findall(".//{*}rect[@class='cell']")
    for j, n in enumerate((24, 48)):
        strip = unpack((root / f"wide{n}.png").read_bytes())
        assert len(strip) == n + 6
        for i, k in enumerate((0, 8, 10, 12, 20, 22)):
            rgba = raw[n, 0, 13, k]
            colors = [rgba[p : p + 3] for p in range(0, len(rgba), 4)]
            start = 3 * i * (n + 4)
            for row in range(n):
                assert (
                    b"".join(colors[n * row : n * (row + 1)])
                    == strip[3 + row][start : start + 3 * n]
                )
            if k in (10, 12):
                uri = next(embedded).get("{http://www.w3.org/1999/xlink}href")
                expanded = unpack(b64decode(uri.split(",")[1]))
                factor = 192 // n
                assert len(expanded) == 192
                for row, line in enumerate(expanded):
                    index = row // factor * n
                    assert line == b"".join(
                        c * factor for c in colors[index : index + n]
                    )
        width = 432 // n
        lookup = {
            (True, False): "#f7ab62",
            (False, True): "#58dac1",
            (True, True): "#f8efd8",
        }
        for i in range(n * n // 4):
            pair = tuple(
                raw[n, 0, 13, k][3 * n * n + i * 4 + 3] >= 128 for k in (10, 12)
            )
            if any(pair):
                cell = cells.pop(0)
                assert cell.get("fill") == lookup[pair]
                assert int(cell.get("x")) == 610 + i % n * width
                assert int(cell.get("y")) == 164 + j * 234 + i // n * width
    assert not cells and next(embedded, None) is None
    times = ElementTree.parse(root / "holds.svg")
    widths = [
        (int(r.get("width")) + 3) // 30
        for r in times.findall(".//{*}rect[@height='37']")
    ]
    assert widths == [8, 2, 2] * 4 + [8, 3, 1, 8, 2, 2, 8, 2, 2, 8, 1, 3]


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Validation needs assertions. Run without -O.")
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--data", type=Path, default=HERE)
    folder = parser.parse_args().data
    data = check_archive(folder)
    check_timing(folder)
    recalculate(folder, data)
    check_art(folder, data)
    print(
        "192 images, 128 window comparisons, 64 travel tests, 10 timing tests and 4 figures agree."
    )
