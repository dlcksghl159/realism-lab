"""Where does a cheap match make a sprite worse?

Use only the standard library and saved grids. Inspect the beads, the coat
buttons and the brass cap. Report when a region disappears from a score.
"""
from collections import Counter
import argparse
import csv
from io import StringIO
import json
from pathlib import Path
from zipfile import ZipFile
from zlib import decompress

HERE = Path(__file__).parent
NIGHT = [44, 58, 64]
ZONES = ["sky", "eye", "button", "cap", "face", "boots", "other"]
FRACTIONS = ["any", "quarter", "half", "whole"]
MAPPINGS = ["plain", "grade", "cloth"]


def curves(folder, n):
    lines = (folder/"tint.tsv").read_text("utf8").splitlines()
    abc = []
    for item in csv.DictReader(lines, delimiter="\t"):
        if int(item["px"]) != n:
            continue
        assert item["channel"] == "RGB"[len(abc)]
        x, y, xx, xy = [int(item["sum"+k])/int(item["count"]) for k in ("X","Y","XX","XY")]
        gain = (xy-x*y)/(xx-x*x)
        abc.append((gain, y-gain*x))
    assert len(abc) == 3
    return abc


def masks(raw, n):
    stride = 4*n*n
    alphas = [raw[k+3:k+stride:4] for k in range(0, len(raw), stride)]
    lo = bytes(map(min, zip(*alphas)))
    hi = bytes(map(max, zip(*alphas)))
    for i in range(n*n):
        x, y = i % n, i // n
        inside = 0 < x < n-1 and 0 < y < n-1
        core = inside and all(min(lo[j-1:j+2]) >= 254 for j in (i-n, i, i+n))
        yield hi[i] > 0, core


def footprint(zone, side, x, y):
    length = side*side
    j = y*side*384 + x*side
    counts = Counter()
    wool = 0
    for k in range(j, j+384*side, 384):
        for v in zone[k:k+side]:
            counts[v & 7] += 1
            wool += bool(v & 8)
    ratio = wool / max(1, length - counts[0])
    return counts, ratio


def grade(x, alpha, coeff, mask):
    # RGB arriving here already includes the matte. Keep its contribution.
    if mask == 0 or alpha == 0:
        return x
    corrected = []
    for value, bg, (gain, offset) in zip(x, NIGHT, coeff):
        premul = value - bg*(1-alpha/255)
        delta = (gain-1)*premul + offset*(alpha/255)
        corrected.append(max(0, min(255, round(value + mask*delta))))
    return corrected


def summarize(folder, n, panels=None):
    zones = decompress((folder/"parts.bin").read_bytes())
    assert len(zones) == 384*384*12
    assert set(zones) == {0, 1, 2, 3, 4, 5, 6, 12, 14}
    coeff = curves(folder, n)
    side = 384//n
    size = side*side
    # Thresholds are inclusive. A shared pixel can contribute to several groups.
    tests = [("all","any",0)] + [(name,f,t) for name in ZONES[1:]
                                  for f,t in zip(FRACTIONS,[1,size//4,size//2,size])]
    stats = {(name,f,area):Counter() for name,f,_ in tests for area in ("sprite","core")}
    with ZipFile(folder/"small.zip") as atlas:
        for j in range(12):
            slot = 2*j+1
            block = zones[j*384**2:(j+1)*384**2]
            raw = atlas.read(f"run{slot:02d}-0-{n}.rgba")
            assert len(raw) == n*n*16
            pixels = {}
            for i, (active, core) in enumerate(masks(raw, n)):
                if not active:
                    continue
                count, mask = footprint(block, side, i%n, i//n)
                start = n*n*8 + 4*i
                x = list(raw[start:start+3])
                alpha = raw[start+3]
                start += n*n*4
                y = list(raw[start:start+3])
                options = [x, grade(x, alpha, coeff, 1), grade(x, alpha, coeff, mask)]
                errors = [sum((a-b)**2 for a,b in zip(t,y)) for t in options]
                if panels is not None:
                    pixels[i] = [*options, y, int(core), count[1], count[2], count[3], mask]
                for name, frac, minimum in tests:
                    if minimum and count[ZONES.index(name)] < minimum:
                        continue
                    for area in ("sprite","core") if core else ("sprite",):
                        row = stats[name,frac,area]
                        row["pixels"] += 1
                        for key,err in zip(MAPPINGS, errors):
                            row[key] += err
                            if key != "plain":
                                row[key+"Worse"] += err > errors[0]
                                row[key+"Equal"] += err == errors[0]
            if panels is not None:
                panels[f"{n}/{slot}"] = pixels
    return stats


def compute(folder, panels=None):
    buf = StringIO()
    out = csv.writer(buf, delimiter="\t", lineterminator="\n")
    fields = "pixels plain grade cloth gradeWorse gradeEqual clothWorse clothEqual".split()
    out.writerow(["px","zone","minimum","area",*fields])
    for n in (48,96):
        data = summarize(folder, n, panels)
        for key, row in data.items():
            out.writerow([n,*key,*(row[k] for k in fields)])
    return buf.getvalue()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--data", type=Path, default=HERE)
    parser.add_argument("--panels", type=Path)
    parser.add_argument("--write", action="store_true")
    args = parser.parse_args()
    output = args.data/"regions.tsv"
    tiles = {} if args.panels else None
    result = compute(args.data, tiles).encode("utf8")
    if args.write:
        output.write_bytes(result)
    else:
        assert output.read_bytes() == result
    if args.panels:
        args.panels.write_text(json.dumps(tiles, separators=(",", ":")), encoding="ascii")
    print("Replayed region checks on 12 held poses at two sizes")
