"""Exercise the four installed visible-ID helpers against a separate distance oracle."""

import argparse
from collections import Counter
from itertools import product
from math import hypot
from pathlib import Path
import random
import shutil
import subprocess
import tempfile

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
SCRIPTS = ROOT / "skills" / "realism-lab"


def oracle(width, height, pitch, x, y, reach, lead, capture, request, samples):
    if (
        capture < 0
        or capture != request
        or pitch < width
        or not (0 <= x < width and 0 <= y < height)
        or not (0 <= reach <= 64 and 0 <= lead <= 64)
        or len(samples) < pitch * height
    ):
        return -3
    centre = samples[x + pitch * y]
    if centre:
        return max(-1, centre)
    distances = {}
    # Group every pixel by ID, including blockers. No cropped search in this reader.
    for j in range(height):
        for i in range(width):
            item = max(-1, samples[pitch * j + i])
            if item:
                d = hypot(x - i, y - j)
                distances[item] = min(d, distances.get(item, float("inf")))
    ranks = sorted((d, item) for item, d in distances.items())
    if not ranks or ranks[0][0] > reach:
        return 0
    if len(ranks) > 1 and ranks[1][0] - ranks[0][0] <= lead + 1e-12:
        return -2
    return ranks[0][1]


def fixtures():
    # Padding, tie, close runner-up beyond reach, split target, large token and stale image.
    for r, margin in product([0, 1, 3, 64], [0, 1, 2, 64]):
        for ids in [
            [1, 1, 0, 0, 2],
            [0, 7, 0, -7, 0],
            [0, 5, 0, 5, 0],
            [0, 1, 0, 0, -2],
            [0, 0, -7, 3, 0],
            [0, 4, 0, 0, 0],
        ]:
            yield 5, 1, 7, 2, 0, r, margin, 7, 7, ids + [888, 888]
    for i in (127, 128):
        ids = [0] * 195
        ids[0] = 44
        ids[64 + i] = 39
        yield 195, 1, 195, 64, 0, 64, 64, 11, 11, ids
    for row in [
        (2, 2, 2, 0, 0, 0, 0, 7, 8),
        (2, 2, 2, 0, 0, 1, 0, -1, -1),
        (2, 2, 2, -1, 1, 1, 0, 8, 8),
        (2, 2, 2, 2, 0, 1, 0, 8, 8),
        (2, 2, 1, 0, 1, 1, 1, 2, 2),
        (2, 2, 2, 1, 1, 65, 1, 2, 2),
        (2, 2, 2, 1, 1, 1, -1, 2, 2),
        (2, 2, 2, 0, 1, 9, 9, 4294967299, 4294967299),
        (3, 3, 3, 1, 1, 0, 0, 2, 2),
    ]:
        yield (*row, [5, 7, 0, 15])
    for i, around in enumerate(product([0, 1, 2, -1], repeat=8)):
        yield 3, 3, 3, 1, 1, 1 + i % 2, i % 3, 12, 12, [*around[:4], 0, *around[4:]]
    r = random.Random(4431)
    for _ in range(6400):
        width, height = r.randint(1, 30), r.randint(1, 17)
        pitch = width + r.randint(0, 4)
        x = r.randrange(width)
        y = r.randrange(height)
        cells = r.choices([0, 3, -1, 9, 17, 2147483647], [100, 3, 1, 1, 4, 2], k=height * pitch)
        for j in range(height):
            for start in range(width, pitch):
                cells[start + j * pitch] = 17171
        request = r.randrange(2**45)
        age = int(r.random() < 0.04)
        yield (
            width,
            height,
            pitch,
            x,
            y,
            r.randrange(12),
            r.randrange(6),
            request + age,
            request,
            cells,
        )


def run(args):
    with tempfile.TemporaryDirectory() as t:
        d = Path(t)
        counts = Counter()
        with (d / "cases.txt").open("w", encoding="ascii", newline="\n") as out:
            for record in fixtures():
                expected = oracle(*record)
                counts[expected] += 1
                print(expected, *record[:-1], *record[-1], file=out)
        n = sum(counts.values())
        assert set(counts).issuperset([0, -1, -2, -3, 1, 2])
        print(n, "requests including", {k: counts[k] for k in range(-3, 1)})
        for name in ["visible.mjs", "VisibleId.cs", "visible_id.hpp", "visible_id.gd"]:
            shutil.copyfile(args.skill / "scripts" / name, d / name)

        def invoke(tool, *params, verbose=False):
            cmd = [tool, *params]
            p = subprocess.run(
                cmd,
                cwd=d,
                text=True,
                stdout=subprocess.PIPE,
                stderr=subprocess.STDOUT,
                timeout=180,
                encoding="utf8",
                errors="replace",
            )
            if (
                p.returncode
                or (not verbose and f"passed {n}" not in p.stdout)
                or "SCRIPT ERROR" in p.stdout
            ):
                raise ValueError((str(tool), p.returncode, p.stdout[:1200]))
            if not verbose:
                print(p.stdout.strip().splitlines()[-1])

        ports = HERE / "ports"
        shutil.copyfile(ports / "test.mjs", d / "test.mjs")
        invoke("node", "test.mjs")
        if args.csc:
            invoke(
                args.csc,
                "/nologo",
                "/warnaserror",
                "/out:test-cs.exe",
                ports / "test.cs",
                "VisibleId.cs",
                verbose=True,
            )
            invoke(d / "test-cs.exe")
        if args.cxx or args.zig:
            compiler = [args.cxx] if args.cxx else [args.zig, "c++"]
            invoke(
                *compiler,
                "-Wall",
                "-Wextra",
                "-Werror",
                "-std=c++17",
                "-I.",
                ports / "test.cpp",
                "-o",
                "test-cpp.exe",
                verbose=True,
            )
            invoke(d / "test-cpp.exe")
        if args.godot:
            (d / "project.godot").write_bytes(
                b'config_version=5\n[application]\nconfig/name="Shutter test"\n'
            )
            shutil.copyfile(ports / "test.gd", d / "test.gd")
            invoke(args.godot, "--headless", "--script", "test.gd", "--quit-after", "3")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--skill", type=Path, default=SCRIPTS)
    for option in ["--csc", "--cxx", "--zig", "--godot"]:
        parser.add_argument(option, type=Path)
    selected = parser.parse_args()
    for key, value in vars(selected).items():
        if value:
            # Respect compiler names on PATH as well as explicit paths.
            setattr(selected, key, Path(shutil.which(str(value)) or value).absolute())
    run(selected)
