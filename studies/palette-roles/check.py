"""Check the indexed files, receipts, figures and experiment offline. No writes. MIT."""

from collections import Counter
import json
from pathlib import Path
import re
import struct
import zlib

from build import body
from handoff import (DIRECTIONS, LABELS, MINT, ROLES, apply, build, deck,
                     deltas, exchange, histogram, inspect, report)
from indexed import SIGNATURE, chunk, decode, encode
from ticket import ticket

HERE = Path(__file__).resolve().parent

# Base differences per direction, identical slot counts, spatial passes out of
# four, missed pixels, extra pixels, passes by edited color counts alone.
EXPECTED = {
    "original": (0, "Yes", 4, 0, 0, 4),
    "swap":     (0, "Yes", 0, 216, 216, 4),
    "bank":     (0, "No", 4, 0, 0, 4),
    "merge":    (0, "No", 0, 0, 216, 0),
    "shared":   (0, "Yes", 2, 108, 108, 4),
    "wired":    (0, "Yes", 4, 0, 0, 4),
    "shift":    (2195, "No", 4, 0, 0, 0),
    "half":     (0, "Yes", 0, 108, 108, 4),
}


def require(condition, *where):
    if not condition:
        raise AssertionError(where)


def tiny_image():
    # Packed odd width, two IDATs, mixed filters, nonzero padding on row zero,
    # partial alpha table and two identical RGB values with different opacity.
    raw = bytes.fromhex("00 012f 01 121e 02 11e0 03 1f00 04 02f0")
    data = zlib.compress(raw)
    example = b"".join([SIGNATURE, chunk(b"IHDR", struct.pack(">IIBBBBB", 3, 5, 4, 3, 0, 0, 0)),
                        chunk(b"PLTE", bytes.fromhex("001122 001122 abcdef fedcba")),
                        chunk(b"tRNS", b"\0\x80"), chunk(b"IDAT", data[:4]),
                        chunk(b"IDAT", data[4:]), chunk(b"IEND", b"")])
    image = decode(example)
    require(image.slots == bytes(map(int, "012123231302321")), "unfilter")
    require(image.rgba()[:12] == bytes.fromhex("00112200 00112280 abcdefff"), "alpha")
    for n in (4, 8):
        require(decode(encode(image, n)) == image, "packing", n)
    damaged = bytearray(example)
    damaged[42] ^= 1
    try:
        decode(bytes(damaged))
    except ValueError as exc:
        require("checksum" in str(exc), "unexpected error", exc)
    else:
        raise AssertionError("bad CRC passed")


def read_files():
    plan, design = build()
    cases = json.loads((HERE / "wiring.json").read_text(encoding="utf-8"))
    require(cases == design, "control wiring changed")
    actual = {}
    for name, master in plan.items():
        binary = (HERE / "png" / name).read_bytes()
        expected_depth = 4 if len(master.colors) <= 16 else 8
        require(binary[24:29] == bytes([expected_depth, 3, 0, 0, 0]), "PNG format", name)
        pic = decode(binary)
        require(pic == master == decode(encode(pic)), "slot, palette or opacity changed", name)
        actual[name] = pic
    require(len(actual) == 11, "file count")
    return actual, cases


def lens(cx):
    # Independent geometric specification. The artist drew separate spans.
    glare = {(-2, -1), (-1, -1), (-1, -2)}
    return {(52+y)*113 + cx+x for y in range(-5, 6) for x in range(-5, 6)
            if x*x + y*y <= 17 and (x, y) not in glare}


def wanted(direction, role):
    return lens(100 if (direction == "east") == (role == "lead") else 12)


def identities(files):
    east, west = files["east.png"], files["west.png"]
    require((east.width, east.height) == (113, 77) and east.colors == west.colors,
            "master dimensions or palette")
    require(east.rgba() == west.rgba() and Counter(east.slots) == Counter(west.slots),
            "masters must match by appearance and slot counts")
    require(east.colors[14] == east.colors[15] == bytes.fromhex("ffdf38ff") and
            MINT == bytes.fromhex("48f1c8ff") and MINT not in east.colors, "probe color")
    require(east.colors[0][:3] == east.colors[1][:3] and east.colors[0][3] == 0 and
            east.colors[1][3] == 255, "opaque outline shares RGB")
    both = lens(12) | lens(100)
    require(len(both) == 108 and
            {n for n, (a, b) in enumerate(zip(east.slots, west.slots)) if a != b} == both,
            "where do the route masters differ?")
    for direction in DIRECTIONS:
        image = files[direction+".png"]
        for slot, role in ((14, "lead"), (15, "tail")):
            expected = wanted(direction, role)
            require(len(expected) == 54 and {i for i, s in enumerate(image.slots)
                                         if s == slot} == expected, "reference lens", role)
        shifted = files["shift-"+direction+".png"]
        require(deltas(image, shifted) == {i for i, s in enumerate(image.slots) if not s},
                "cutout", direction)
        require(image.slots.count(0) == 2195, "reserved clear cells")
    strip = files["preset.png"]
    require((strip.width, strip.height) == (14, 1) and strip.slots == bytes(range(14))
            and len(set(strip.colors)) == 14 and
            set(strip.colors) == {c for c in east.colors if c[3]}, "swatch inventory")
    require(Counter(east.colors)[east.colors[14]] == 2 and
            strip.colors.count(east.colors[14]) == 1, "duplicate retained in preset")


def measurements(files, cases):
    for name, expected in EXPECTED.items():
        hits = missing = extra = same = 0
        for direction in DIRECTIONS:
            mapping = cases[name][direction]
            baseline = files[mapping["source"]]
            source = files[direction + ".png"]
            for role in ROLES:
                sample = inspect(files, cases, name, direction, role)
                require((sample.base, "Yes" if sample.slot_counts_match else "No")
                        == expected[:2], name, "base")
                got = apply(files, mapping, role)
                changed = deltas(baseline, got)
                goal = wanted(direction, role)
                require({i for i, s in enumerate(got.slots) if got.colors[s] == MINT} == changed,
                        name, "edited color")
                require((sample.changed, sample.missing, sample.extra) ==
                        (len(changed), len(goal-changed), len(changed-goal)),
                        name, direction, role)
                hits += changed == goal
                missing += len(goal-changed)
                extra += len(changed-goal)
                same += sample.color_counts_match
            together = apply(files, mapping, "both")
            require(deltas(baseline, together) == lens(12) | lens(100), "joint test", name)
            require(len(deltas(together, source.paint(14, MINT).paint(15, MINT))) == expected[0],
                    "double edit image", name)
        require((hits, missing, extra, same) == expected[2:], "reported result", name)
    for direction in DIRECTIONS:
        require(cases["wired"][direction]["source"] == cases["shared"][direction]["source"]
                == "east.png", "shared frame control")


def sweep(files):
    good = total = 0
    for direction in DIRECTIONS:
        original = files[direction + ".png"]
        for k in range(55):
            altered = decode(encode(exchange(original, k)))
            require(original.rgba() == altered.rgba() and
                    Counter(original.slots) == Counter(altered.slots), "before", direction, k)
            for slot, role in ((14, "lead"), (15, "tail")):
                expected = wanted(direction, role)
                edited = altered.paint(slot, MINT)
                require(histogram(edited) == histogram(original.paint(slot, MINT)),
                        "color histogram", k)
                changed = deltas(altered, edited)
                require(len(changed) == 54 and len(expected-changed) == len(changed-expected) == k,
                        direction, role, k)
                total += 1
                good += changed == expected
    require((good, total) == (4, 220), "equal-area perturbations", good, total)


def two_trams(files, cases):
    # One stored frame, two simultaneous instances. Change only one instance.
    base = files["east.png"]
    for active, idle in (("west", "east"), ("east", "west")):
        for role, other in (("lead", "tail"), ("tail", "lead")):
            changed = apply(files, cases["wired"][active], role)
            goal = wanted(active, role)
            # Independent palettes leave the other vehicle untouched. Giving
            # both renderers the changed table repaints its opposite role.
            for shared in (False, True):
                other_image = changed if shared else base
                require(deltas(base, changed) == goal, "active tram", active, role)
                require(deltas(base, other_image) == (wanted(idle, other) if shared else set()),
                        "second tram", idle, other, shared)


def editions(html):
    data = json.loads(html.split('<script id="languages" type="application/json">')[1].split("</script>")[0])
    require(tuple(data) == ("en", "ko", "ja", "zh-Hans", "zh-Hant", "es", "pt-BR", "de", "fr"),
            "edition list")
    require(data["en"]["labels"] == LABELS, "English case names")
    for code, labels in data.items():
        require(f'<option value="{code}" lang="{code}">' in html and
                labels.keys() == data["en"].keys() and labels["labels"].keys() == LABELS.keys(),
                "missing edition or messages", code)
        require(len(set(labels["labels"].values())) == len(LABELS), "duplicate case", code)
        for key, message in labels.items():
            if key != "labels":
                require(message.strip() and sorted(re.findall(r"{[a-z]+}", message)) ==
                        sorted(re.findall(r"{[a-z]+}", data["en"][key])),
                        "message parameters", code, key)
    require('href="https://dlcksghl159.github.io/realism-lab/"' in html and
            'href="https://github.com/dlcksghl159/realism-lab/tree/main/studies/palette-roles/"' in html,
            "article links")


def evidence(files, cases):
    doc = (HERE / "README.md").read_text(encoding="utf-8").splitlines()
    for name, values in EXPECTED.items():
        line = "| " + " | ".join([LABELS[name]] + list(map(str, values))) + " |"
        require(line in doc, "README table", line)
    require((HERE / "results.tsv").read_text(encoding="utf-8") == report(files, cases),
            "stale trace table")
    html = (HERE / "index.html").read_text(encoding="utf-8")
    live = HERE.parents[1] / "docs/snowline/index.html"
    require((HERE / "index.html").read_bytes() == live.read_bytes(), "stale web copy")
    editions(html)
    require(body(html) == deck(files, cases), "stale browser payload")
    for name, label in LABELS.items():
        require(f'<option value="{name}">{label}</option>' in html, "missing option", name)
    require(decode((HERE / "ticket.png").read_bytes()) == ticket(files, cases),
            "stale illustration")


if __name__ == "__main__":
    tiny_image()
    images, board = read_files()
    identities(images)
    measurements(images, board)
    sweep(images)
    two_trams(images, board)
    evidence(images, board)
    print("11 indexed PNGs. 8 handoffs. 48 recorded edits.")
    print("220 equal-area probes passed both histograms. 4 kept the intended mask.")
    print("Palette, opacity, controls, article, viewer data and illustration checked.")
