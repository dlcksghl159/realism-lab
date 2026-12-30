"""Check the coupler traces offline, or repeat both views with a local Godot 4.8."""

import argparse
import hashlib
import json
import math
import os
from pathlib import Path
import shutil
import struct
import subprocess
import tempfile


HERE = Path(__file__).resolve().parent
SCRATCH = HERE.parents[1] / ".local" / "distant"
PROJECT = """config_version=5
[application]
config/name="Coupler inspection"
[physics]
common/physics_ticks_per_second=60
[rendering]
renderer/rendering_method="gl_compatibility"
"""


def run_engine(view):
    program = os.environ.get("GODOT", "godot")
    exe = shutil.which(program)
    if not exe:
        raise FileNotFoundError("Set GODOT to the Godot 4.8 executable.")
    SCRATCH.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=SCRATCH) as folder:
        work = Path(folder)
        (work / "project.godot").write_text(PROJECT, encoding="utf-8")
        shutil.copyfile(HERE / "probe.gd", work / "probe.gd")
        env = os.environ.copy()
        for key in ("APPDATA", "LOCALAPPDATA", "TEMP", "TMP", "HOME",
                    "XDG_CONFIG_HOME", "XDG_DATA_HOME", "XDG_CACHE_HOME"):
            env[key] = folder
        command = [
            str(Path(exe).resolve()), "--headless", "--path", folder,
            "--script", "res://probe.gd", "--log-file", str(work / "run.log"),
            "--fixed-fps", "60", "--quit-after", "2000", "--", view,
        ]
        result = subprocess.run(command, cwd=folder, env=env, capture_output=True, timeout=60)
        trace = work / "trace.jsonl"
        if result.returncode or b"ERROR" in result.stderr or not trace.is_file():
            raise RuntimeError((result.stdout + result.stderr).decode("utf-8", "replace")[:2500])
        return trace.read_bytes().replace(b"\r\n", b"\n")


HASHES = {
    "plan.md": "d7f71f7039a2fb87aa28a92fd3eefa295a8b29fa5816cf33139a1ab64bb28f50",
    "probe.gd": "f4b2b3e6062aeca67e9cf7facc9eef8850ae297a0775794c867d2b2ac12a0b3b",
    "close.jsonl": "d0777341412326d0b56e6b3c9d5d71419957e193e356af420c52b8bf6564168d",
    "wide.jsonl": "880ab3a60b34f9886e23bc7b80bd53f69bbda85426ddabd42f37ea45777732ea",
}


def require(ok, *context):
    if not ok:
        raise ValueError(context)


def saved(name):
    data = (HERE / name).read_bytes().replace(b"\r\n", b"\n")
    require(hashlib.sha256(data).hexdigest() == HASHES[name], "changed file", name)
    return data


def single(value):
    return struct.unpack("<f", struct.pack("<f", value))[0]


def coordinate(mm, anchor, path):
    # Begin with an integer absolute position. Change where the storage rounding occurs.
    metres = mm / 1000
    if path == "early":
        return single(metres - anchor)
    world = single(metres)
    return single(world - anchor) if path == "late" else world


def trials(view):
    for x in ([0, 4000, 20000, 40000, 1000000] if view == "close" else [0, 40000]):
        for path in (["world", "early", "late"] if x >= 40000 else ["world"]):
            if view == "close":
                for gap in (2, 0, 125):
                    yield x, path, gap, True
            else:
                for whole in (True, False):
                    yield x, path, 2, whole


def verify(view, key, height, camera, starts, samples):
    x, path, gap, whole = key
    require(camera == (x if path == "world" else 0) and len(samples) == 61, key)
    for n, sample in enumerate(samples):
        left, right, a, b, edge_l, edge_r, lit = sample
        target = (1000 * x + n, 1000 * x + n + gap)
        nodes = [coordinate(mm, x, path) for mm in target]
        require(nodes == [left, right], key, n, "3D position", nodes, sample)
        # Orthographic scale depends on the measured vertical field.
        pixels = [single(640 + (v - camera) * 720 / height) for v in nodes]
        require(pixels == [a, b], key, n, "projection", pixels, sample)
        edges = [math.floor(v + 0.5) for v in pixels] if whole else pixels
        require(edges == [edge_l, edge_r], key, n, "canvas layout", edges, sample)
        require(lit is (edge_l >= edge_r), key, n, "lamp", sample)
        if gap != 2:
            require(lit is (target[0] >= target[1]) and edge_r - edge_l == gap,
                    key, n, "control", sample)
    lights = [row[6] for row in samples]
    require(starts == sum(on and not prev for prev, on in zip([False] + lights, lights)),
            key, "visibility signal", starts)
    if gap != 2:
        return
    steps = [b[4] - a[4] for a, b in zip(samples, samples[1:])]
    merged = sum(a == b for a, b, *_ in samples)
    summary = (merged, sum(lights), starts, steps.count(0), max(steps))
    if view == "close":
        expected = {
            20000: (0, 0, 0, 29, 2), 40000: (29, 29, 15, 45, 4),
            1000000: (59, 59, 2, 59, 63),
        }.get(x if path != "early" else 0, (0, 0, 0, 0, 1))
    elif x == 0 or path == "early":
        expected = (0, 30, 15, 45, 1) if whole else (0, 0, 0, 0, 0.25)
    else:
        expected = (29, 29, 15, 45, 1 if whole else 0.9765625)
    require(summary == expected, view, key, summary, expected)
    print(f"{view:5} {x:7} {path:5} {'whole' if whole else 'free':5}"
          f" {merged:6} {sum(lights):4} {starts:6} {steps.count(0):5} {max(steps):10g}")


def replay(view, engine):
    raw = saved(view + ".jsonl")
    header, *rows = map(json.loads, raw.splitlines())
    height = single(0.72 if view == "close" else 2.88)
    revision = "6b1d9928daae3867beddb1110a99468b4b09cf34"
    require(header == [view, "4.8-stable (official)", revision, 60, 1280, 720, height, False],
            "fixture", header)
    require([tuple(row[:4]) for row in rows] == list(trials(view)), view, "trial list")
    records = {}
    for row in rows:
        key = tuple(row[:4])
        verify(view, key, height, *row[4:])
        records[key] = row[-1]
    for (x, path, gap, whole), samples in records.items():
        if path == "world":
            continue
        match = records[0 if path == "early" else x, "world", gap, whole]
        require(all(a[2:] == b[2:] for a, b in zip(samples, match)), x, path, "overlay")
    if engine:
        fresh = run_engine(view)
        if fresh != raw:
            index = next((i for i, pair in enumerate(zip(fresh, raw)) if pair[0] != pair[1]),
                         min(len(fresh), len(raw)))
            raise ValueError(f"Godot differs in {view} at byte {index}. Saved data unchanged.")
    return records


def diagram(wide):
    from xml.etree import ElementTree

    svg = ElementTree.parse(HERE / "coupler.svg")
    panels = svg.find(".//*[@id='tips']")
    require(len(panels) == 2, "diagram panels")
    for panel, x, name, y in zip(panels, [0, 40000], ["near", "far"], [436, 478]):
        bars = panel.findall("{*}rect")
        lamps = panel.findall("{*}circle")
        for i, whole in enumerate((False, True)):
            *_, left, right, lit = wide[x, "world", 2, whole][2]
            drawn = [int(bars[2*i].get("width")), int(bars[2*i+1].get("x"))]
            require(drawn == [224 + 128 * (v - 641) for v in (left, right)], x, "bars")
            require(lamps[i].get("class") == ("on" if lit else "off"), x, "drawn lamp")
        # Each sample occupies twelve drawing units.
        active = [s[6] for s in wide[x, "world", 2, True]]
        start = None
        pieces = []
        for n, lit in enumerate(active + [False]):
            if lit and start is None:
                start = n
            if not lit and start is not None:
                pieces.append(f"M{148 + 12*start} {y}h{12*(n-start)}")
                start = None
        line = svg.find(f".//*[@id='{name}']")
        require(line.get("d") == " ".join(pieces), name, "timeline")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--engine", action="store_true", help="Compare fresh GODOT traces")
    args = parser.parse_args()
    saved("plan.md")
    saved("probe.gd")
    print("2 mm gap, 61 poses per trial")
    print("view  x_metres path  bars  merged  lit starts holds max_px")
    close = replay("close", args.engine)
    wide = replay("wide", args.engine)
    far = close[40000, "world", 2, True]
    require(next(n for n, s in enumerate(far) if s[6]) == 2, "first false light")
    gaps = [s[5] - s[4] for s in close[20000, "world", 2, True]]
    require(sorted(gaps) == [1, 1] + [2] * 58 + [4], "20 km bar gaps")
    stress = close[1000000, "early", 2, True]
    local = close[0, "world", 2, True]
    require(sum(a[j] != b[j] for a, b in zip(stress, local) for j in (0, 1)) == 4,
            "local precision at 1000 km")
    near = wide[0, "world", 2, True]
    away = wide[40000, "world", 2, True]
    differences = [n for n, (a, b) in enumerate(zip(near, away)) if a[4:] != b[4:]]
    require(differences == list(range(43, 60, 2)), "different HUD ticks", differences)
    diagram(wide)
    print("Checked 35 trials, including all 18 close-view controls, and the diagram.")
    if args.engine:
        print("Godot reproduced both complete traces.")


if __name__ == "__main__":
    main()
