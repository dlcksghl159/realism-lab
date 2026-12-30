"""Recount the saved mask and color samples and check the independent camera math."""
import argparse
import base64
import csv
import hashlib
import json
import math
from pathlib import Path
import zlib

ROOT = Path(__file__).resolve().parent
N = 96
AREA = N * N


def require(value, detail):
    if not value:
        raise ValueError(detail)


def read_table(name):
    with (ROOT / name).open(encoding="ascii", newline="") as stream:
        rows = list(csv.DictReader(stream, delimiter="\t"))
    require(rows and all(None not in r and None not in r.values() for r in rows), name)
    return rows


def unpack(encoded, count):
    block = base64.b64decode(encoded, validate=True)
    decoder = zlib.decompressobj()
    raw = decoder.decompress(block, count * AREA + 1)
    require(len(raw) == count * AREA and decoder.eof and not decoder.unused_data, "bad tile length")
    return tuple(raw[i:i + AREA] for i in range(0, len(raw), AREA))


def counts(mask):
    return tuple(mask.count(x) for x in (1, 3, 7))


def totals(mask):
    a, b, c = counts(mask)
    return a + b + c, b + c, c


def inside(mask, x, y, w, h):
    clipped = bytearray(AREA)
    start, end = max(0, -x), min(N, w - x)
    if end > start:
        for j in range(max(0, -y), min(N, h - y)):
            i = j * N
            clipped[i + start:i + end] = mask[i + start:i + end]
    return bytes(clipped)


def verify_masks(row, data):
    name = row["id"]
    tile, frame, seen = data
    for mask in data:
        require(set(mask) <= {0, 1, 3, 7}, name + " channels")
        require(not any(mask[:N] + mask[-N:] + mask[::N] + mask[N - 1::N]), name + " patch too small")
    bounds = [row[k] for k in ("left", "top", "w", "h")]
    inner = inside(tile, *bounds)
    require(inside(frame, *bounds) == frame, name + " clipped pixels")
    require(all(v == 0 or v == f for v, f in zip(seen, frame)), name + " depth support")
    mismatch = bytes(a ^ b for a, b in zip(inner, frame))
    for i, key in enumerate("sgt"):
        out = totals(tile)[i] - totals(inner)[i]
        xor = sum(bool(d & (1 << i)) for d in mismatch)
        got = [out, totals(frame)[i], totals(seen)[i], xor]
        expected = [row[key + suffix] for suffix in ("Out", "Frame", "Seen", "Xor")]
        require(got == expected, (name, key, got, expected))


def fixtures(held):
    # Independent specification of the ordered cases, including the
    # limiting instant for a turn that begins before this crossing.
    rate = math.pi / 3
    limit = -(math.atan2(.2, .6) + math.acos(.62 / math.sqrt(.4))) / rate - math.sqrt(.4 - .62**2)
    for h in (180, 360):
        issued = {}

        def item(group, t, side=0, offset=0., lens=48, near=.25, narrow=False, dx=0., dy=0.):
            if held:
                group = "held-" + group
            idx = issued.get(group, 0)
            issued[group] = idx + 1
            return dict(id=f"{group}-{h}-{idx:02d}", group=group,
                        w=h * (12 if narrow else 16) // 9, h=h, offset=offset,
                        side=side, t=t, lens=lens, narrow=int(narrow), near=near, dx=dx, dy=dy)

        for s in (-1, 1):
            if held:
                for t in (-1.55, -1.49, -1.40, -1):
                    yield item("peek", t, s, -.55*s, 72, .10, True)
            else:
                for t in (-1, -.85, -.82, -.78, -.70, limit, -.54, -.50):
                    yield item("peek", t, s, -.35*s)
        if held:
            for near in (.10, .45):
                yield item("near", 2.32, -1, -.55, 72, near, True)
        else:
            for t in (2.1, 2.3, 2.4):
                for near in (.10, .25, .45):
                    yield item("near", t, 1, .55, near=near)
            for narrow in (False, True):
                for t in (-1, -.69, -.65, limit, .95):
                    yield item("frame", t, -1, .55, narrow=narrow)
        for angle in ([72] if held else [48, 72]):
            for phase in range(16):
                dx, dy = (phase % 4) / 4, (phase // 4) / 4
                shift = .125 if held else 0
                yield item("repeat", -2.5, lens=angle, narrow=held, dx=dx+shift, dy=dy+shift)


def verify_camera(r, fixture):
    name = r["id"]
    for key, expected in fixture.items():
        require(r[key] == expected if isinstance(expected, str) else abs(r[key] - expected) < 1e-11,
                (name, key, expected))
    w, h = r["w"], r["h"]
    d = 2.6 - r["t"]
    distance = d + 3.2
    x = r["side"] * 1.52
    a = r["offset"]
    focal = (8 * h / 9) / math.tan(math.radians(r["lens"] / 2))
    px = w/2 + (x - a)*focal/distance - r["dx"]
    py = h/2 - .30*focal/distance - r["dy"]
    require((math.floor(px) - N//2, math.floor(py) - N//2) == (r["left"], r["top"]), name + " origin")

    # The wall crossing height stays between the eye and the square.
    # Phase shifts occur only in the repeat grids. Their margins
    # are large enough to preserve the original framing test.
    def clear(radius):
        return d < 0 or abs(3.2*a + d*x) + d*radius < .62*distance

    def fits(radius):
        span = radius*focal/distance
        return min(px, py, w-px, h-py) >= span and distance >= r["near"]

    flags = [clear(0) and fits(0), clear(.09), fits(.09), clear(.09) and fits(.09)]
    require(flags == [r[k] for k in ("center", "clear", "fits", "full")], name + " projection")


def choose_colors(rows):
    chosen = set()
    grid = {}
    for r in rows:
        if r["side"] == 0:
            grid.setdefault((r["group"], r["lens"], r["h"]), []).append(r)
        elif r["t"] in (-.78, -1.49, -.65) or (r["t"] in (2.3, 2.32) and r["near"] != .25):
            chosen.add(r["id"])
    for batch in grid.values():
        for select in (min, max):
            chosen.add(select(batch, key=lambda r: r["gSeen"])["id"])
        chosen.add(batch[0]["id"])
    return [(r["id"], samples) for samples in (0, 4) for r in rows
            if r["id"] in chosen and (samples == 0 or not r["side"])]


def verify_color(r, data):
    for key, diff in zip(("pen", "order"), data):
        require(max(diff) == r[key + "Max"], r["id"] + " " + key)
        for limit in (1, 8, 32):
            require(sum(d >= limit for d in diff) == r[key + str(limit)], (r["id"], key, limit))

def findings(rows, rgb, blocks):
    # The narrower film crops whole columns at fixed vertical angle.
    by_id = {r["id"]: r for r in rows}
    for h in [180, 360]:
        for i in range(5):
            a = f"frame-{h}-{i:02d}"
            b = f"frame-{h}-{i+5:02d}"
            tile, frame, seen = blocks[a, "id"]
            sub = by_id[b]
            bounds = [sub[k] for k in ("left", "top", "w", "h")]
            require(blocks[b, "id"] == (tile, inside(frame, *bounds), inside(seen, *bounds)), a + " crop")
    panel = [r for r in rows if r["sSeen"] == r["sFrame"] > 0 and not r["sOut"]]
    glyph = [r for r in rows if r["gSeen"] == r["gFrame"] > 0 and not r["gOut"]]
    require(all(r in panel for r in rows if r["full"]), "an ideal pass lost panel pixels")
    require(sum(r["full"] for r in rows) == 122 and len(panel) == 131 and len(glyph) == 140, "support")
    require(not any(r[k + "Xor"] for r in rows for k in "sgt"), "padded and native masks differ")
    require(all(r["gFrame"] + r["gOut"] > 0 for r in rows), "empty arrow")
    for i, tip, pen in [("03", 9, 32), ("11", 0, 37)]:
        item = by_id["peek-360-" + i]
        require((item["sSeen"], item["tSeen"], item["gSeen"]) == (240, tip, pen), "post")
    for b, after in [("near-360-03", "near-360-05"), ("held-near-360-00", "held-near-360-01")]:
        require(not by_id[b]["sSeen"] and by_id[after] in panel and not by_id[after]["full"], "near")
    # Evaluate the rendered differences pixel by pixel, including
    # background support. Equal counts alone could shift a stroke.
    lookup = {(r["id"], r["samples"]): r for r in rgb}
    for r in rgb:
        name = r["id"]
        if r["samples"]:
            require(r["pen8"] > lookup[name, 0]["pen8"], name + " multisample")
        else:
            pen = blocks[name, "rgb0"][0]
            visible = blocks[name, "id"][2]
            require(all((d >= 8) == bool(v & 2) for d, v in zip(pen, visible)), name + " support mismatch")
    for group, h, lens, low, high, zeros in [
        ("repeat", 180, 48, 5, 10, 1), ("repeat", 180, 72, 2, 5, 8),
        ("repeat", 360, 48, 29, 40, 0), ("repeat", 360, 72, 11, 14, 0),
        ("held-repeat", 180, 72, 1, 5, 7), ("held-repeat", 360, 72, 11, 16, 0),
    ]:
        batch = [r for r in rows if (r["group"], r["h"], r["lens"]) == (group, h, lens)]
        pens = [r["gSeen"] for r in batch]
        require(all(r in panel for r in batch) and len(batch) == 16, group)
        require((min(pens), max(pens), sum(not r["tSeen"] for r in batch)) == (low, high, zeros), group)


def use_sources():
    # Check only the explicitly named input files. The archived readbacks
    # still work when a user has a different edition of the live scene.
    receipt = json.loads((ROOT / "run.json").read_text(encoding="utf-8"))
    names = ["plan.md", "cases.mjs", "pass.mjs", "measure.mjs", "../../citrus/specimen.mjs",
             "../../../skills/realism-lab/scripts/rolling.mjs"]
    names += ["../../../web/glass/" + p for p in
              ("render.mjs", "lens.mjs", "motion.mjs", "cart.mjs", "house.mjs", "garden.mjs", "mill.mjs",
               "grade.frag", "surface.vert", "surface.frag")]
    three = ["build/three.core.js", "build/three.module.js", "examples/jsm/geometries/RoundedBoxGeometry.js"]
    for key, root, files in [("hashes", ROOT, names), ("threeHashes", ROOT / "../../../node_modules/three", three)]:
        require(set(receipt[key]) == set(files), key + " source list")
        for name in files:
            require((root / name).is_file(), "missing capture source " + name)
            text = (root / name).read_bytes().replace(b"\r\n", b"\n")
            require(hashlib.sha256(text).hexdigest() == receipt[key][name], name + " changed since capture")


def parsed(row):
    return {key: (v if key in ("id", "group") else float(v) if key in ("t", "near", "offset", "dx", "dy")
                  else int(v)) for key, v in row.items()}


def main():
    from figure import mirror, samples

    parser = argparse.ArgumentParser()
    parser.add_argument("--sources", action="store_true", help="require the exact capture sources")
    options = parser.parse_args()
    if options.sources:
        use_sources()
    data = {}
    digest = hashlib.sha256()
    for entry in read_table("pixels.tsv"):
        key = (entry["id"], entry["pass"])
        require(key not in data and key[1] in ("id", "rgb0", "rgb4"), key)
        data[key] = unpack(entry["bytes"], 3 if key[1] == "id" else 2)
        digest.update(b"".join(data[key]))
    require(digest.hexdigest() == "4cba79ceeae153b8d03953b4c8a46e814a9b79f33908343c629f771a52ce463b",
            "decoded samples changed")
    rows, rgb = ([parsed(r) for r in read_table(p)] for p in ("masks.tsv", "color.tsv"))
    spec = [*fixtures(False), *fixtures(True)]
    require(len(rows) == len(spec) == 186 and len(data) == 240, "missing cases")
    for r, fixture in zip(rows, spec):
        verify_camera(r, fixture)
        verify_masks(r, data[r["id"], "id"])
    require([(r["id"], r["samples"]) for r in rgb] == choose_colors(rows), "RGB selection")
    for r in rgb:
        verify_color(r, data[r["id"], "rgb" + str(r["samples"])])
    findings(rows, rgb, data)
    for name, draw in [("mirror.svg", mirror), ("samples.svg", samples)]:
        require((ROOT / name).read_text(encoding="utf-8") == draw(data), name + " changed")
    print("186 camera checks, 186 mask triples, 54 RGB comparisons and two drawings passed.")


if __name__ == "__main__":
    main()
