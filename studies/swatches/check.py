"""Read-only cross-checks for the moth keeper. Python 3.10+ standard library. MIT."""

from collections import Counter
import csv
from itertools import product
import json
from pathlib import Path
import re
import struct
import zlib

import measure
import relabel


ROOT = Path(__file__).resolve().parent


def need(ok, reason):
    if not ok:
        raise ValueError(reason)


def source(name):
    return (ROOT / name).read_text(encoding="utf-8")


def records(name):
    return list(csv.DictReader(source(name).splitlines(), delimiter="\t"))


def specification():
    # Recover codes, names and base ink directly from the predeclared table.
    records_ = re.findall(r"\| ([SH]\d\d) ([A-Za-z ]+) \| ([A-F0-9]{6}) ", source("plan.md"))
    book = [r for part in "SH" for r in records_ if r[0].startswith(part)]
    rows = records("catalog.tsv")
    need(book == [(r["code"], r["caption"], r["srgb"]) for r in rows] and len(book) == 12, "Plan")
    family = set(r["code"] for r in rows if r["family"] in ("purple", "black"))
    need(family == {"S26", "S37", "S51", "H08"}, "Authored families")
    return {code: (name, pigment) for code, name, pigment in book}


def inspect_page(book):
    html = source("index.html")
    for token in ("<iframe", "<img", " src=", "fetch(", "@import", "Audio(",
                  "requestAnimationFrame(", "setInterval(", "localStorage"):
        need(token not in html, token)
    for key in ("entries", "paints"):
        rows = json.loads(re.search(r"const " + key + r"=(\[[\s\S]*?\]);", html)[1])
        need(rows == [[code, color] for code, (_, color) in book.items()], key)
    catalog = json.loads(re.search(r'<script id="words" type="application/json">(.*?)</script>', html, re.S)[1])
    need(set(catalog) == set("en ko ja zh-Hans zh-Hant es pt-BR de fr".split()), "Locales")
    english = catalog["en"]
    need(set(re.findall(r'data-t="([^"]+)"', html)) <= set(english), "Missing static field")
    for code, (name, _) in book.items():
        need(english[code] == name, code)
    for lang, words in catalog.items():
        need(f'lang="{lang}"' in html and set(words) == set(english), lang)
        for key, value in words.items():
            marks = lambda phrase: sorted(re.findall(r"\{\w+\}", phrase))
            need(value.strip() and marks(value) == marks(english[key]), (lang, key))
        seen = set()
        for a, b in product(book, repeat=2):
            if a[0] == b[0] and a != b and words[a] == words[b]:
                seen.update((a, b))
        need(seen == {"S26", "S51"}, (lang, "Unexpected collision", seen))
        all_labels = {words["label"].format(id=code, name=words[code]) for code in book}
        need(len(all_labels) == 12, lang)
    print(len(catalog), "locales,", len(english), "fields and one deliberate duplicate in each.")


def validate_receipts(book):
    for filename, expected in measure.outputs().items():
        need(source(filename) == expected, filename)
    skin, hair = list(book)[:6], list(book)[6:]
    pairs = set(product(skin, hair))
    target = {("S26", "H08"), ("S37", "H08"), ("S51", "H08")}
    # Build the equivalence classes of visible text independently.
    for row in records("readings.tsv"):
        mode = row["visible"]
        def cue(code):
            return {"chips": "", "caption": book[code][0],
                    "code": code + " " + book[code][0]}[mode]
        groups = {}
        for s, h in pairs:
            groups.setdefault((cue(s), cue(h)), set()).add((s, h))
        allowed = sum(len(g) for g in groups.values() if g & target)
        verified = sum(len(g) for g in groups.values() if g <= target)
        unique = sum(1 for g in groups.values() if g <= target and len(g) == 1)
        need((allowed, verified, unique) == tuple(map(int, list(row.values())[1:])), row)
    summary = records("totals.tsv")
    for row in summary:
        order = (skin, hair) if row["order"] == "fixed" else (sorted(skin), sorted(hair))
        mode = row["receipt"]
        if mode == "position":
            maps = [dict(zip(old, new)) for old, new in zip((skin, hair), order)]
            exact = {p for p in pairs if tuple(m[k] for k, m in zip(p, maps)) == p}
            broad = {p for p in target if tuple(m[k] for k, m in zip(p, maps)) in target}
            distinct = 36
        elif mode == "caption":
            first = {book[c][0]: c for c in reversed(order[0])}
            exact = {p for p in pairs if first[book[p[0]][0]] == p[0]}
            broad = {p for p in target if (first[book[p[0]][0]], p[1]) in target}
            distinct = 4 * 6
        else:
            need(mode == "code", mode)
            exact, broad, distinct = pairs, target, 36
        need((36, distinct, len(exact), 3, len(broad)) == tuple(map(int, list(row.values())[2:])), row)
    print("216 receipt replays and three visible caption conditions.")


def pixels():
    """Decode the tiny saved PNG instead of trusting string values in the TSV."""
    raw = (ROOT / "patches.png").read_bytes()
    need(raw[:8] == b"\x89PNG\r\n\x1a\n", "Patch signature")
    pos, payload = 8, bytearray()
    while pos < len(raw):
        size, kind = struct.unpack(">I4s", raw[pos:pos + 8])
        data = raw[pos + 8:pos + size + 8]
        crc = int.from_bytes(raw[pos + size + 8:pos + size + 12], "big")
        need(crc == zlib.crc32(kind + data), kind)
        if kind == b"IHDR":
            w, h, bits, ctype, compression, method, interlace = struct.unpack(">IIBBBBB", data)
            need((w, h, bits, compression, method, interlace) == (28, 1512, 8, 0, 0, 0), "PNG format")
            step = {2: 3, 6: 4}[ctype]
        if kind == b"IDAT":
            payload += data
        pos += size + 12
    need(kind == b"IEND" and pos == len(raw), "Patch trailer")
    packed = zlib.decompress(payload)
    width = w * step
    need(len(packed) == (width + 1) * h, "Scanlines")
    prior = bytearray(width)
    result = []
    for offset in range(0, len(packed), width + 1):
        op = packed[offset]
        row = bytearray(packed[offset + 1:offset + width + 1])
        for x in range(width):
            a = row[x-step] if x >= step else 0
            b = prior[x]
            c = prior[x-step] if x >= step else 0
            if op == 4:
                predicted = a + b - c
                value = min((a, b, c), key=lambda v: abs(predicted - v))
            else:
                value = (0, a, b, (a + b) // 2)[op]
            row[x] = (row[x] + value) & 255
        if step == 4:
            need(all(v == 255 for v in row[3::4]), "Unexpected transparency")
        result.append([row[i:i+3].hex().upper() for i in range(0, width, step)])
        prior = row
    return result


def after_lamp(hex_code, lamp):
    if lamp == "neutral":
        return hex_code
    need(lamp == "night", lamp)
    r, g, b = bytes.fromhex(hex_code)
    # Independent rational form of the stylized night transfer.
    return bytes(((9*r + 250)//25, (23*g + 850)//50, (16*b + 850)//25)).hex().upper()


def validate_render(book):
    image, table = pixels(), records("paint.tsv")
    phases = ("original", "old-row", "keyed")
    need(len(table) == 216, "Paint probe count")
    space = list(product(phases, list(book)[:6], list(book)[6:], ("neutral", "night")))
    misses = Counter()
    for i, row in enumerate(table):
        phase, s, h, light = space[i]
        need([phase, s, h, light] == [row[k] for k in ("book", "skin", "hair", "lamp")], i)
        need([s, h] == [row["kept_skin"], row["kept_hair"]], ("receipt", i))
        bound = {"H08": "H45", "H45": "H08"}.get(h, h) if phase == "old-row" else h
        need([s, bound] == [row["bound_skin"], row["bound_hair"]], ("binding", i))
        base = [book[s][1], book[h][1]]
        lit = [after_lamp(book[c][1], light) for c in (s, bound)]
        need(base + lit == [row[k] for k in ("skin_chip", "hair_chip", "face_px", "curl_px")], i)
        for j, value in enumerate(base + lit):
            patch = {image[y][x] for y in range(i*7, i*7+7) for x in range(j*7, j*7+7)}
            need(patch == {value}, ("captured patch", i, j, patch))
        wrong = lit != [after_lamp(value, light) for value in base]
        need(int(row["false_confirmation"]) == int(wrong), i)
        changed = int(row["changed_pixels"])
        need(0 <= changed <= 720 * 820 and bool(changed) == wrong, (i, "frame mismatch"))
        misses[phase] += int(wrong)
    need([misses[phase] for phase in phases] == [0, 24, 0], misses)
    print("216 rendered views and 42,336 sampled pixels. False confirmations", dict(misses))


def inspect_diagnostic(book):
    need(relabel.output() == source("relabel.tsv"), "Nearest chip table")
    tally = Counter()
    for r in records("relabel.tsv"):
        code, lamp = r["code"], r["lamp"]
        rgb = bytes.fromhex(after_lamp(book[code][1], lamp))
        choices = [k for k in book if k[0] == code[0]]
        # An independent integer expansion of the squared distance.
        scores = [sum(a*a + b*b - 2*a*b for a, b in zip(rgb, bytes.fromhex(book[k][1]))) for k in choices]
        need(choices[scores.index(min(scores))] == r["nearest_chip"], r)
        tally[lamp] += int(r["same_code"])
    need((tally["neutral"], tally["night"]) == (12, 4), tally)
    print("Exploratory nearest-chip recoveries", dict(tally))


def figures():
    for filename, w, h in (("portrait.webp", 1250, 905), ("repacked.webp", 1150, 1028)):
        data = (ROOT / filename).read_bytes()
        uint = lambda i, n: int.from_bytes(data[i:i+n], "little")
        need(data[:4] == b"RIFF" and data[8:12] == b"WEBP" and len(data) == uint(4, 4) + 8, filename)
        if data[12:16] == b"VP8X":
            size = (uint(24, 3)+1, uint(27, 3)+1)
        else:
            need(data[12:16] == b"VP8 ", filename)
            size = (uint(26, 2) & 16383, uint(28, 2) & 16383)
        need((w, h) == size, (filename, size))


if __name__ == "__main__":
    master = specification()
    inspect_page(master)
    validate_receipts(master)
    validate_render(master)
    inspect_diagnostic(master)
    figures()
