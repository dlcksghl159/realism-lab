"""Replay a return pan. The default command reads the published files only."""
# SPDX-License-Identifier: MIT

from collections import Counter
from fractions import Fraction
from math import ceil
from pathlib import Path
import sys
from xml.etree import ElementTree

from quay import HEIGHT, LEFT, PAD_X, PAD_Y, PAINT, SIDE, TOP, WIDTH, scene, tile
from strip import figure

HERE = Path(__file__).resolve().parent
SCALES = (2, Fraction(5, 2), 3)
MAP = ("star", "fish", "star")
REPLAYS = ("lift", "lookup", "paint", "twins", "numbered", "numbered-twins")


def camera(tick):
    step = min(tick, 16 - tick) - 4
    return Fraction(3 * step, 2), Fraction(step, 2)


def capture(tick, scale, case):
    """Draw from map requests, then sample each output pixel at its center."""
    requests = list(MAP)
    if case == "lookup":
        requests[0], requests[1] = requests[1], requests[0]
    plates = []
    for index, name in enumerate(requests):
        if name == "fish" and (tick // 4) % 2:
            name = "blink"
        plates.append(tile(name, index + 1 if case.startswith("numbered") else 0))
    if case == "paint":
        plates[0], plates[1] = plates[1], plates[0]
    if case in ("twins", "numbered-twins"):
        plates.reverse()
    world = scene(plates, case == "lift")

    def samples(length, offset):
        return [int(offset + Fraction(2 * i + 1, 2) / scale)
                for i in range(int(length * scale))]

    cx, cy = camera(tick)
    xs = samples(WIDTH, PAD_X + cx)
    ys = samples(HEIGHT, PAD_Y + cy)
    frame = ["".join(world[y][x] for x in xs) for y in ys]
    return requests, frame


def edges(tick, scale):
    # Project the authored grid forward independently of the raster sampler.
    def boundary(start, offset, size):
        return [ceil((start + i - offset) * scale - Fraction(1, 2))
                for i in range(size + 1)]
    cx, cy = camera(tick)
    return boundary(LEFT, cx, SIDE * 3), boundary(TOP, cy, SIDE)


def landmarks(frame):
    """Find actual painted anchors, including every fastener."""
    sole = [(x, y) for y, line in enumerate(frame) if "k" in line
            for x, pixel in enumerate(line) if pixel == "k"]
    ledge = next(y for y, line in enumerate(frame) if "e" in line)
    row = next(y for y, line in enumerate(frame) if "j" in line)
    bolts = tuple(x for x, pixel in enumerate(frame[row])
                  if pixel == "j" and frame[row][x - 1] != "j")
    assert len(bolts) == 3
    return min(x for x, y in sole), max(y for x, y in sole), ledge, row, bolts


def read_tiles(frame, tick, scale):
    """Reconstruct all 20 by 20 samples per cell and verify the entire crop."""
    xs, ys = edges(tick, scale)
    library = {tile(motif, digit): motif + (str(digit) if digit else "")
               for motif in ("star", "fish", "blink") for digit in range(4)}
    result = []
    for i in range(3):
        xx = xs[i * SIDE:(i + 1) * SIDE + 1]
        patch = tuple("".join(frame[y][x] for x in xx[:-1]) for y in ys[:-1])
        result.append(library.get(patch, "?"))
        for y, line in enumerate(patch):
            expanded = "".join(ink * (xx[k + 1] - xx[k]) for k, ink in enumerate(line))
            assert all(frame[j][xx[0]:xx[-1]] == expanded for j in range(ys[y], ys[y + 1]))
    return result


def difference(frame, ref):
    assert len(frame) == len(ref) and all(len(a) == len(b) for a, b in zip(frame, ref))
    return sum(a != b for line, other in zip(frame, ref) if line != other
               for a, b in zip(line, other))


def measure():
    records = ["zoom\ttick\tcamera_x\tcamera_y\tcase\tmap_read\texpected_art\tseen_art"
               "\tsole_x\tsole_bottom\tledge_y\tgap_px\tbolt_y\tbolt_xs"
               "\twrong_cells\tchanged_output_px\tfixed_sample_rgb\tvs_outward_px"]
    panels = {}
    for zoom in SCALES:
        xs, ys = edges(0, zoom)
        # Remain at the initial screen position of the middle plate's center.
        px, py = xs[30], ys[10]
        fixed = []
        outward = {}
        for tick in range(17):
            cx, cy = camera(tick)
            xs, ys = edges(tick, zoom)
            middle = "blink" if tick in (4, 5, 6, 7, 12, 13, 14, 15) else "fish"
            expected = ["star", middle, "star"]
            controls = {}
            cases = ("reference",) + (REPLAYS if tick == 9 else ())
            for case in cases:
                requests, frame = capture(tick, zoom, case)
                marked = case.startswith("numbered")
                if case in ("reference", "numbered"):
                    controls[marked] = frame
                ref = controls[marked]
                observed = read_tiles(frame, tick, zoom)
                wanted = ["star1", "fish2", "star3"] if marked else expected
                wrong = [str(i) for i, (a, b) in enumerate(zip(observed, wanted), 1)
                         if a != b]
                x, bottom, ledge, row, bolts = landmarks(frame)
                gap = ledge - bottom - 1
                changed = difference(frame, ref)
                assert ledge == ys[0] and row == ys[3] and x == xs[30]
                assert bolts == (xs[2], xs[22], xs[42])
                foot = TOP - 1 if case == "lift" else TOP
                assert bottom + 1 == ceil((foot - cy) * zoom - Fraction(1, 2))
                assert ("?" not in observed) and sorted(observed) == sorted(wanted)
                assert (tuple(requests) != MAP) == (case == "lookup")
                assert wrong == {"lookup": ["1", "2"], "paint": ["1", "2"],
                                 "numbered-twins": ["1", "3"]}.get(case, [])
                assert (changed > 0) == bool(wrong or gap)
                if case != "lift":
                    assert landmarks(frame) == landmarks(ref)
                vs_outward = "-"
                if case == "reference":
                    fixed.append(frame[py][px])
                    if tick < 8:
                        outward[tick] = frame
                    if tick > 8:
                        assert camera(tick) == camera(16 - tick)
                        vs_outward = difference(frame, outward[16 - tick])
                        assert (vs_outward > 0) == (tick % 4 != 0)
                if case == "lookup":
                    earlier = frame
                if case == "paint":
                    assert frame == earlier
                    assert Counter("".join(frame)) == Counter("".join(ref))
                if tick == 9 and zoom == Fraction(5, 2):
                    panels[case] = frame
                values = (zoom, tick, cx, cy, case, ",".join(requests), ",".join(wanted),
                          ",".join(observed), x, bottom, ledge, gap, row,
                          ",".join(map(str, bolts)), ",".join(wrong) or "-",
                          changed, PAINT[frame[py][px]], vs_outward)
                records.append("\t".join(map(str, values)))
        assert sum(ink != fixed[0] for ink in fixed) == 13
        assert fixed[0] != fixed[8] and fixed[0] == fixed[16]
        turn_x, turn_y = edges(8, zoom)
        assert turn_x[40] <= px < turn_x[-1] and turn_y[0] <= py < turn_y[-1]
    return {"trace.tsv": "\n".join(records) + "\n",
            "quay.svg": figure(panels, *edges(9, Fraction(5, 2)))}


if __name__ == "__main__":
    if not __debug__ or sys.argv[1:] not in ([], ["--build"]):
        sys.exit("Run python -B -S studies/tile-swap/check.py [--build]")
    assert len(set(PAINT.values())) == len(PAINT)
    files = measure()
    svg = ElementTree.fromstring(files["quay.svg"])
    assert all(svg.find(f"{{*}}{tag}").text for tag in ("title", "desc"))
    for filename, data in files.items():
        path = HERE / filename
        if "--build" in sys.argv:
            path.write_bytes(data.encode("utf-8"))
        if path.read_text(encoding="utf-8") != data:
            sys.exit(f"{filename} differs from the replay")
    print("Verified 51 reference frames, 18 return frames, trace.tsv and quay.svg.")
