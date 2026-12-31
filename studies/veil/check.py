"""Independent decimal and rational replay for bands.mjs. Python 3.10+. MIT."""

import argparse
from collections import Counter
from decimal import Decimal as D, ROUND_HALF_UP, localcontext
from fractions import Fraction as Q
from itertools import permutations, product
import json
from pathlib import Path
import shutil
import subprocess
import sys
from xml.etree import ElementTree

sys.dont_write_bytecode = True
from figure import chart

HERE = Path(__file__).resolve().parent
W, H, FOCAL, FPS = 960, 540, 480, 60
DEPTHS = (4, 8, 16)
ROWS = H // len(DEPTHS)
MODES = ("clear", "uniform", "depth", "permuted")
CASES = (("screen", 4), ("world", 4), ("world", Q(1, 2)), ("screen", 30))
PHASES = tuple(product((Q(0), Q(1, 8), Q(1, 4), Q(5, 16)), (Q(0), Q(1, 4), Q(1, 2), Q(3, 4))))


def require(test, reason):
    if not test:
        raise ValueError(reason)


def encode(y):
    v = (D("12.92") * y if y <= D("0.0031308")
         else D("1.055") * y ** (D(5) / 12) - D("0.055"))
    return int((v * 255).to_integral_value(rounding=ROUND_HALF_UP))


def decode(byte):
    v = D(byte) / 255
    if v <= D("0.04045"):
        return v / D("12.92")
    return ((v + D("0.055")) / D("1.055")) ** D("2.4")


def moments(levels):
    mean = sum(levels) / len(levels)
    variance = sum((x - mean) ** 2 for x in levels) / len(levels)
    return mean, variance.sqrt() / mean


def table(header, rows):
    def cell(value):
        return f"{value:.9f}" if isinstance(value, D) else str(value)
    return header.replace(" ", "\t") + "\n" + "".join(
        "\t".join(map(cell, row)) + "\n" for row in rows
    )


def palette():
    """Each of the six equally weighted samples represents 86,400 pixels."""
    curve = [(-D("0.08") * z).exp() for z in DEPTHS]
    uniform = (sum(t * t for t in curve) / 3).sqrt()
    controls = ([D(1)] * 3, [uniform] * 3, curve, curve[::-1])
    rows, pairs, jumps, histograms = [], {}, {}, {}
    for mode, ts in zip(MODES, controls, strict=True):
        ideal, codes = [], []
        pairs[mode], jumps[mode] = {}, {}
        for z, t in zip(DEPTHS, ts, strict=True):
            levels = [D("0.25") + sign * D("0.12") * t for sign in (-1, 1)]
            lo, hi = map(encode, levels)
            dark, light = decode(lo), decode(hi)
            ideal.extend(levels)
            codes.extend((lo, hi))
            jumps[mode][z] = light - dark
            pairs[mode][z] = [float(t), lo, hi]
            rows.append((mode, z, t, lo, hi, light - dark,
                         *moments(levels), *moments([dark, light])))
        mean, contrast = moments(ideal)
        require(mean == D("0.25"), "Mean before encoding")
        target = D("0.48") * (1 if mode == "clear" else uniform)
        require(abs(contrast - target) < D("1e-35"), "Global contrast before encoding")
        rows.append((mode, "all", "", "", "", "", mean, contrast, *moments(list(map(decode, codes)))))
        histograms[mode] = {code: count * ROWS * W // 2 for code, count in Counter(codes).items()}
    require(histograms["depth"] == histograms["permuted"], "Histogram changed")
    require(histograms["depth"] == dict.fromkeys((112, 120, 128, 145, 152, 157), 86_400),
            "Histogram codes or areas")
    require(len(histograms["uniform"]) == 2, "Uniform code count")
    require(all(encode(decode(i)) == i for i in range(256)), "Byte round trip")
    header = "mode z_m T dark_byte light_byte jump ideal_mean ideal_rms_over_mean mean rms_over_mean"
    return table(header, rows), pairs, jumps


def masks(pitch, speed, z):
    """Intersect the leftmost pixel ray with a plane. Use exact rational times."""
    pitch_m = Q(1) if pitch == "world" else Q(60 * z, FOCAL)
    period = Q(FOCAL, z) * pitch_m
    require(period.denominator == 1 and W % period == 0 and period % 2 == 0, "Tiling")
    p = int(period)
    cycle = bytes(p // 2) + bytes([1]) * (p // 2)
    offsets, changes = [], []
    for phase, frame_phase in PHASES:
        starts, counts = [], []
        previous = None
        for n in range(FPS + 1):
            world_x = speed * (n + frame_phase) / FPS + Q((1 - W) * z, 2 * FOCAL)
            start = int(((phase + world_x / pitch_m) % 1) * p)
            starts.append(start)
            row = (cycle[start:] + cycle[:start]) * (W // p)
            require(row.count(0) == W // 2, "Unbalanced strip")
            if previous is not None:
                counts.append(ROWS * sum(a != b for a, b in zip(previous, row)))
            previous = row
        offsets.append(starts)
        changes.append(counts)

    step = Q(speed * FOCAL, z * FPS)
    shift = step % p
    fraction = 2 * min(shift, p - shift) / p
    for counts in changes:
        require(sum(counts) == W * ROWS * FPS * fraction, "Shift formula disagrees with raster")
    spec = dict(period=p, step=float(step), offsets=offsets)
    return spec, (p, float(step), float(speed / pitch_m)), changes


def temporal(jumps):
    rows, runs, scores = [], [], {}
    for pitch, speed in CASES:
        strips, motion, changes = {}, {}, {}
        for z in DEPTHS:
            strips[z], motion[z], changes[z] = masks(pitch, speed, z)
        runs.append(dict(pitch=pitch, speed=float(speed), strips=strips))
        scores[pitch, speed] = {}
        for region in (*DEPTHS, "all"):
            zs = DEPTHS if region == "all" else (region,)
            pixels = W * ROWS * len(zs) * FPS
            counts = [[sum(changes[z][k][n] for z in zs) for n in range(FPS)]
                      for k in range(len(PHASES))]
            require(len({(sum(c), c.count(0)) for c in counts}) == 1, "Phase affected summary")
            first = [c[0] for c in counts]
            if speed == Q(1, 2) and region == "all":
                require((min(first), max(first)) == (2_880, 14_400), "First transition")
            if speed == Q(1, 2) and region == 16:
                require(counts[0].count(0) == 45, "Fractional step holds")
            # A pixel toggles between its two luminances or remains unchanged.
            mad = {m: sum(jumps[m][z] * sum(changes[z][0]) for z in zs) / pixels
                   for m in MODES}
            scores[pitch, speed][region] = mad
            rows.append((pitch, float(speed), region, *motion.get(region, ("", "", "")),
                         sum(counts[0]), pixels, counts[0].count(0), min(first), max(first),
                         *mad.values()))

        global_mad = scores[pitch, speed]["all"]
        gap = global_mad["depth"] - global_mad["permuted"]
        p_diff = Q(sum(changes[4][0]) - sum(changes[16][0]), W * ROWS * FPS)
        j_diff = jumps["depth"][4] - jumps["depth"][16]
        expected = j_diff * p_diff.numerator / (3 * p_diff.denominator)
        require(abs(gap - expected) < D("1e-35"), "Contrast swap identity")
        if pitch == "world":
            require(abs(gap) < D("1e-35"), "World pitch should tie")
        elif speed == 4:
            require(global_mad["depth"] > global_mad["uniform"] > global_mad["permuted"],
                    "Main comparison")
        else:
            require(gap < 0 and sum(changes[4][0]) == 0, "Aliased comparison")
    header = ("pitch speed_m_s z_m period_px left_px_step cycles_s changed comparisons "
              "held_steps first_min first_max clear uniform depth permuted")
    return table(header, rows), runs, scores


def snapshots(pairs, strips):
    """A second comparison changes the strip order as well as the fog."""
    def raster(mode, order, n):
        rows = []
        for z in order:
            _, lo, hi = pairs[mode][z]
            start = strips[z]["offsets"][0][n]
            tile = bytes([lo]) * 30 + bytes([hi]) * 30
            rows.append((tile[start:] + tile[:start]) * (W // 60))
        return b"".join(rows)

    errors = []
    for n in range(FPS + 1):
        a = raster("depth", DEPTHS, n)
        b = raster("permuted", DEPTHS[::-1], n)
        require(Counter(a) == Counter(b), "Snapshot histogram changed")
        errors.append(ROWS * sum(x != y for x, y in zip(a, b)))
    require([i for i, count in enumerate(errors) if count == 0] == list(range(0, 61, 10)),
            "Snapshot cadence")
    require(errors[1] == 69_120 and errors[5] == max(errors) == 345_600, "Different pixels")
    return errors


def article(scores):
    """Keep the printed comparison in sync with the unrounded results."""
    notes = (HERE / "bands.md").read_text(encoding="utf-8")
    actual = [[cell.strip() for cell in line.split("|")[1:-1]]
              for line in notes.splitlines() if line.startswith("|") and "m/s" in line]
    expected = []
    for (pitch, speed), values in scores.items():
        repeat = "60 px" if pitch == "screen" else "1 m"
        results = [f"{values['all'][mode]:.6f}" for mode in MODES]
        expected.append([repeat, f"{float(speed):g} m/s", *results])
    require(actual == expected, "Summary in bands.md differs from replay")


def verify_js(pairs, runs, required):
    node = shutil.which("node")
    if not node:
        require(not required, "Node.js required for the module replay")
        print("No Node.js found. Skipping only the JavaScript replay.")
        return
    ref = dict(pairs=pairs, runs=runs, orders=list(permutations(DEPTHS)),
               phases=[(float(a), float(b)) for a, b in PHASES],
               decoded=[float(decode(i)) for i in range(256)])
    subprocess.run([node, str(HERE / "verify.mjs")], input=json.dumps(ref).encode("ascii"),
                   cwd=HERE, check=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--write", action="store_true", help="regenerate the two tables and SVG")
    parser.add_argument("--require-node", action="store_true", help="fail if Node.js is unavailable")
    args = parser.parse_args()
    with localcontext() as ctx:
        ctx.prec = 45
        palette_tsv, pairs, jumps = palette()
        motion_tsv, runs, scores = temporal(jumps)
        errors = snapshots(pairs, runs[0]["strips"])
        article(scores)
        verify_js(pairs, runs, args.require_node)
        svg = chart(pairs, jumps, scores)
        ElementTree.fromstring(svg)
        for name, output in (("palette.tsv", palette_tsv), ("motion.tsv", motion_tsv),
                             ("bands.svg", svg)):
            path = HERE / name
            if args.write:
                path.write_bytes(output.encode("utf-8"))
            require(path.read_bytes() == output.encode("utf-8"), f"{name} differs from replay")
        for (pitch, speed), data in scores.items():
            values = "  ".join(f"{k} {v:.6f}" for k, v in data["all"].items())
            print(f"{pitch:6s} {float(speed):4.1f} m/s  {values}")
        print("Pixel mismatches after reordering, frames 0 through 10")
        print(*errors[:11])
        print("Verified palette, motion and figure.")


if __name__ == "__main__":
    main()
