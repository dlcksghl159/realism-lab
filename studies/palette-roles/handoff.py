"""Synthetic destination controls, before and after a real PNG round trip. MIT."""

from base64 import b64encode
from collections import Counter
from dataclasses import dataclass
from itertools import groupby
import json

from art import ink, tram, valley
from indexed import Image, decode, encode

MINT = ink("48f1c8")
DIRECTIONS = ("east", "west")
ROLES = ("lead", "tail")
LABELS = {
    "original": "Original slots",
    "swap": "Crossed lamps",
    "bank": "Renumbered bank",
    "merge": "Merged amber",
    "shared": "Shared frame",
    "wired": "Shared with new controls",
    "shift": "Shifted cutout",
    "half": "Half a lens",
}


def assignment(state, filename, lead=14, tail=15):
    return {"source": filename, "direction": state, "lead": lead, "tail": tail}


def remap(source, mapping, colors):
    """Map pixel indices. Destination controls are specified independently."""
    return Image(source.width, source.height, tuple(colors),
                 bytes(mapping[ix] for ix in source.slots))


def exchange(source, count):
    """Trade an equal number of marked pixels on two lamps, top to bottom."""
    slots = bytearray(source.slots)
    for old in (14, 15):
        positions = [n for n, s in enumerate(source.slots) if s == old]
        if not 0 <= count <= len(positions):
            raise ValueError("lens size")
        for n in positions[:count]:
            slots[n] = 29-old
    return Image(source.width, source.height, source.colors, bytes(slots))


def combine(source):
    colors = tuple(dict.fromkeys(source.colors))
    return remap(source, [colors.index(c) for c in source.colors], colors)


def preset(source):
    """A separate use. Keep distinct opaque RGBA swatches in palette order."""
    items = tuple(dict.fromkeys(c for c in source.colors if c[3]))
    return Image(len(items), 1, items, bytes(range(len(items))))


def build():
    files = {"pass.png": valley()}
    cases = {key: {} for key in LABELS}
    for state in DIRECTIONS:
        # Start from the decoded master, retaining its palette and slot plane.
        raw = tram(state == "east")
        master = decode(encode(raw))
        files[state+".png"] = master
        files["half-"+state+".png"] = exchange(master, 27)
        # The first color of the new bank is a solid undercoat. A clear pixel
        # must still use slot 0. All other slots move by sixteen.
        bank = master.colors + (master.colors[1],) + master.colors[1:]
        files["bank-"+state+".png"] = remap(master, [0]+list(range(17, 32)), bank)
        files["shift-"+state+".png"] = remap(master, range(16, 32), bank)
        files["merged.png"] = combine(master)
        files["preset.png"] = preset(master)
        other = "west" if state == "east" else "east"
        cases["original"][state] = assignment(state, state+".png")
        cases["swap"][state] = assignment(state, other+".png")
        cases["bank"][state] = assignment(state, "bank-"+state+".png", 30, 31)
        cases["merge"][state] = assignment(state, "merged.png", 14, 14)
        cases["shared"][state] = assignment(state, "east.png")
        active = (14, 15) if state == "east" else (15, 14)
        cases["wired"][state] = assignment(state, "east.png", *active)
        cases["shift"][state] = assignment(state, "shift-"+state+".png", 30, 31)
        cases["half"][state] = assignment(state, "half-"+state+".png")
    return files, cases


def apply(files, row, edit):
    image = files[row["source"]]
    for role in ROLES:
        if edit in (role, "both"):
            image = image.paint(row[role], MINT)
    return image


def deltas(first, second):
    return {p for p, (i, j) in enumerate(zip(first.slots, second.slots))
            if first.colors[i] != second.colors[j]}


def histogram(image):
    return Counter(map(image.colors.__getitem__, image.slots))


@dataclass(frozen=True)
class Result:
    base: int
    slot_counts_match: bool
    changed: int
    missing: int
    extra: int
    color_counts_match: bool


def inspect(files, cases, name, direction, role):
    original = cases["original"][direction]
    row = cases[name][direction]
    source = files[original["source"]]
    dest = files[row["source"]]
    expected = apply(files, original, role)
    result = apply(files, row, role)
    target = deltas(source, expected)
    actual = deltas(dest, result)
    return Result(len(deltas(source, dest)), Counter(source.slots) == Counter(dest.slots),
                  len(actual), len(target - actual), len(actual - target),
                  histogram(expected) == histogram(result))


def report(files, cases):
    lines = ["case\tdirection\tedit\tbase_different\tsame_slot_counts\tchanged\tmissing\textra\tsame_color_counts"]
    for name in LABELS:
        for direction in DIRECTIONS:
            for edit in (*ROLES, "both"):
                row = inspect(files, cases, name, direction, edit)
                values = [name, direction, edit, *vars(row).values()]
                lines.append("\t".join(map(str, values)))
    return "\n".join(lines) + "\n"


def packed(image):
    """Lossless run-length data for the standalone viewer's inline data block."""
    runs = bytearray()
    for slot, group in groupby(image.slots):
        count = sum(1 for _ in group)
        while count:
            part = min(255, count)
            runs.extend((part, slot))
            count -= part
    return [image.width, image.height, [c.hex() for c in image.colors],
            b64encode(runs).decode("ascii")]


def deck(files, cases):
    return json.dumps({"files": {k: packed(v) for k, v in files.items()},
                       "cases": cases, "labels": LABELS, "mint": MINT.hex()},
                      separators=(",", ":"), sort_keys=True)
