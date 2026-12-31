"""Study Thai tone placement in memory. Use the frozen inputs in before.md."""

import argparse
import hashlib
import itertools
import json
from pathlib import Path
from urllib.parse import quote
from urllib.request import urlopen

ROOT = Path(__file__).resolve().parent
BASES = "กปทพฟฝญจฐบศณ"
CONTEXT = ("",) + tuple(map(chr, range(0xE34, 0xE3A)))
TONES = "่้๊๋"
EM = (12, 16, 24, 32)
OPTIONS = ({}, {"mkmk": False}, {"mark": False, "mkmk": False})


def manifest():
    return json.loads((ROOT / "sources.json").read_text(encoding="utf-8"))


def fetch(item):
    url = "https://raw.githubusercontent.com/google/fonts/" + item["commit"] + "/ofl/" + quote(item["file"])
    with urlopen(url, timeout=30) as src:
        raw = src.read(item["size"] + 1)
    if len(raw) != item["size"] or hashlib.sha256(raw).hexdigest() != item["sha256"]:
        raise ValueError("Unrecognized font")
    return raw


def shape(hb, font, word, options):
    run = hb.Buffer()
    run.add_str(word)
    run.cluster_level = hb.BufferClusterLevel.MONOTONE_CHARACTERS
    run.direction, run.script, run.language = "ltr", "Thai", "th"
    hb.shape(font, run, options)
    glyphs = []
    pen = 0
    for info, pos in zip(run.glyph_infos, run.glyph_positions):
        glyphs.append((info.cluster, info.codepoint, pen + pos.x_offset, pos.y_offset, pos.x_advance))
        pen += pos.x_advance
    return tuple(glyphs)


def place(font, glyphs, word):
    if any(g[1] == 0 for g in glyphs):
        return "missing"
    if [g[0] for g in glyphs] != list(range(len(word))):
        return "clusters"
    _, index, x, y, _ = glyphs[-1]
    box = font.get_glyph_extents(index)
    if not box or not box.width or not box.height:
        return "empty"
    # Keep twice the center to preserve half-unit values.
    return index, 2 * (x + box.x_bearing) + box.width, y + box.y_bearing + box.height


def bits(run, other):
    ids = tuple(g[1] for g in run)
    if ids != tuple(g[1] for g in other):
        return "glyph"
    return "position" if run != other else "same"


def records(hb, item):
    face = hb.Face(fetch(item))
    font = hb.Font(face)
    font.scale = (face.upem, face.upem)
    for base, vowel, tone in itertools.product(BASES, CONTEXT, TONES):
        word = base + vowel + tone
        runs = [shape(hb, font, word, opts) for opts in OPTIONS]
        first = runs[0]
        point = place(font, first, word)
        status = point if isinstance(point, str) else "ok"
        loc = ("-",) * 4 if status != "ok" else (*point, first[-1][3])
        yield (item["name"], face.upem, base, f"{ord(vowel):04X}" if vowel else "-",
               f"{ord(tone):04X}", status, *loc, *(bits(first, r) for r in runs[1:]))


def save(path, contents, write):
    target = ROOT / path
    if write:
        target.write_text(contents, encoding="utf-8", newline="\n")
    if target.read_text(encoding="utf-8") != contents:
        raise ValueError("Recheck " + path)


def table(rows):
    return "".join("\t".join(map(str, row)) + "\n" for row in rows)


def regenerate(write):
    import uharfbuzz as hb

    if (hb.__version__, hb.version_string()) != ("0.56.4", "15.0.0"):
        raise RuntimeError("Use uharfbuzz 0.56.4 with HarfBuzz 15.0.0")
    out = [("face", "upem", "base", "vowel", "tone", "status", "glyph", "twice_center",
            "bottom", "y_offset", "no_mkmk", "no_mark_or_mkmk")]
    for item in manifest():
        out.extend(records(hb, item))
    save("points.tsv", table(out), write)
    print(len(out) - 1, "Thai probes checked.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument("--write", action="store_true")
    group.add_argument("--verify", action="store_true")
    regenerate(parser.parse_args().write)
