"""Read the reviewed card, projection and timer captures. No site packages."""

import csv
import gzip
import zlib
from hashlib import sha256
from itertools import product
from pathlib import Path
from struct import pack, unpack_from
from typing import NamedTuple

HERE = Path(__file__).resolve().parent
VERSIONS = {"chromium": "145.0.7632.6", "firefox": "146.0.1", "webkit": "26.0"}
METHODS = ("raw", "sender", "auto", "ltr", "sign", "queue")
STYLES = ("tight", "spaces", "padding", "parts", "hyphen")
LANGS = ("en", "ar", "he")
DIGITS = ("0123456789", "٠١٢٣٤٥٦٧٨٩", "۰۱۲۳۴۵۶۷۸۹")
TIMES = (61, 60, 59, 58)
SPEAKERS = ("Maya", "رنا", "טל")
EYES = (-4.4, -3.6, -3.2, -2.9, -2.7, -2.0, -1.3, -0.6, 0, 0.6, 1.2, 2.0)
DOCKS = ("M", "N")
VIEWS = ("map", "view")


def require(condition, key):
    if not condition:
        raise ValueError(key)


class Case(NamedTuple):
    group: str
    lang: str
    who: str
    mark: str
    number: str
    clock: str = "00:18"
    target: str = "both"

    @property
    def base(self):
        return "ltr" if self.lang == "en" else "rtl"

    def code(self, dock):
        parts = [self.mark, self.number]
        return "-".join(parts if dock == "M" else reversed(parts))

    def text(self, dock):
        return " · ".join([self.who, self.code(dock), self.clock])


def fixtures():
    for args in product(LANGS, SPEAKERS, ("R", "م", "ת"), ("27", "٢٧")):
        yield Case("base", *args)
    for i, mark in enumerate(("HM", "نور", "ים")):
        for j, number in enumerate(("105", "١٠٥", "۱۰۵")):
            h, c = (i + j) % 3, (i + 2 * j + 1) % 3
            yield Case("extra", LANGS[h], SPEAKERS[c], mark, number)
    blocks = [
        ("ar", "R", "27", "N"),
        ("ar", "R", "٢٧", "M"),
        ("he", "ת", "27", "M"),
        ("en", "م", "٢٧", "N"),
    ]
    for i in range(len(EYES)):
        lang, mark, number, target = blocks[i // 3]
        yield Case(
            "trip", lang, SPEAKERS[i % 3], mark, number, f"00:{12 - i:02d}", target
        )


CASES = tuple(fixtures())


def clock_text(alphabet, t, style):
    mark = {"spaces": " : ", "parts": " : ", "hyphen": "-"}.get(style, ":")
    seq = f"{t // 60:02d}{mark}{t % 60:02d}"
    return seq.translate(str.maketrans(DIGITS[0], DIGITS[alphabet]))


def numbers(row, key, count):
    values = tuple(map(int, row[key].split(",")))
    require(len(values) == count, (key, count))
    return values


def text(row, field="text_hex"):
    return bytes.fromhex(row[field]).decode("utf8")


def read(name):
    return gzip.decompress((HERE / (name + ".gz")).read_bytes())


def table(name, info, count, digest):
    payload = read(name + ".tsv")
    lines = payload.decode("ascii").splitlines(keepends=True)
    rows = iter(csv.DictReader(lines, delimiter="\t"))
    start = 1
    groups = {}
    for engine, meta in info.items():
        n = int(meta[count])
        body = "".join(lines[start : start + n]).encode("ascii")
        require(sha256(body).hexdigest() == meta[digest], (engine, name, "checksum"))
        group = [next(rows, None) for _ in range(n)]
        require(
            all(r and r["browser"] == engine and None not in r for r in group), name
        )
        groups[engine] = group
        start += n
    require(start == len(lines) and next(rows, None) is None, name)
    return groups


def pixels(name, info, field, h):
    buf = read(name + ".rgb")
    size = 320 * h * 3
    start = 0
    groups = {}
    for engine, meta in info.items():
        n = int(meta[field])
        end = start + n * size
        block = buf[start:end]
        require(sha256(block).hexdigest() == meta[field + "_sha256"], (engine, name))
        tiles = [buf[i : i + size] for i in range(start, end, size)]
        require(len(set(tiles)) == n, (engine, "repeated pixel tile"))
        # The card background is opaque and held fixed. Exclude blank frames.
        require(all(len(t) == size and t != t[:3] * (320 * h) for t in tiles), name)
        groups[engine] = tiles
        start = end
    require(start == len(buf), "Unexpected pixel count")
    return groups


def keyed(rows, keys, names, tiles=None):
    fields = names.split()
    out = {}
    for row, key in zip(rows, keys, strict=True):
        require([row[k] for k in fields] == list(map(str, key)), key)
        out[key] = row
    if tiles:
        require(
            {int(r["tile"]) for r in rows} == set(range(len(tiles))), "Tile coverage"
        )
    return out


def figure(name, width, height):
    """Read the three chunks and unfiltered RGB rows written by plainPng."""
    data = (HERE / (name + ".png")).read_bytes()
    require(data[:8].hex() == "89504e470d0a1a0a", name)
    pos = 8
    blocks = {}
    for kind in (b"IHDR", b"IDAT", b"IEND"):
        n, tag = unpack_from(">I4s", data, pos)
        end = pos + 8 + n
        crc = unpack_from(">I", data, end)[0]
        require(tag == kind and zlib.crc32(data[pos + 4 : end]) == crc, (name, kind))
        blocks[tag] = data[pos + 8 : end]
        pos = end + 4
    require(pos == len(data) and not blocks[b"IEND"], name)
    require(blocks[b"IHDR"] == pack(">2I5B", width, height, 8, 2, 0, 0, 0), name)
    rgb = zlib.decompress(blocks[b"IDAT"])
    stride = 1 + 3 * width
    require(len(rgb) == stride * height and not any(rgb[::stride]), name)

    def compare(x, y, tile):
        for i in range(0, len(tile), 960):
            p = stride * (y + i // 960) + 1 + 3 * x
            require(rgb[p : p + 960] == tile[i : i + 960], (name, x, y, "pixels"))

    return compare


def check_figures(cards, clocks, atlas, faces):
    gates = figure("gates", 1056, 749)
    for method, x in (("raw", 303), ("sign", 691)):
        for dock, y in (("M", 561), ("N", 619)):
            gates(x, y, atlas[int(cards[method, 64, dock]["tile"])])
    timer = figure("timer", 1240, 535)
    for t, x in ((61, 230), (60, 560), (59, 890)):
        for style, y in (("spaces", 216), ("padding", 349)):
            timer(x, y, faces[int(clocks["ar", 1, t, style]["tile"])])


def load():
    builds = (HERE / "builds.tsv").read_text("ascii").splitlines()
    info = {r["browser"]: r for r in csv.DictReader(builds, delimiter="\t")}
    require(len(builds) == 4 and list(info) == list(VERSIONS), "Browser records")
    for name, version in VERSIONS.items():
        require(info[name]["version"] == version, name)
    cards = table("cards", info, "records", "records_sha256")
    path = table("approach", info, "steps", "steps_sha256")
    clocks = table("clocks", info, "clocks", "clocks_sha256")
    atlas = pixels("tiles", info, "tiles", 48)
    faces = pixels("faces", info, "faces", 64)
    for name in info:
        records = keyed(
            cards[name],
            product(METHODS, range(len(CASES)), DOCKS),
            "method case dock",
            atlas[name],
        )
        steps = keyed(
            path[name], product(range(1, 13), VIEWS, METHODS), "step view method"
        )
        ticks = keyed(
            clocks[name],
            product(LANGS, range(3), TIMES, STYLES),
            "lang digits seconds style",
            faces[name],
        )
        if name == "chromium":
            check_figures(records, ticks, atlas[name], faces[name])
        yield name, records, steps, ticks, atlas[name], faces[name]
