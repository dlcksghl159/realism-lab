"""Check the figure against saved Godot transforms, Blender matrices and studio measurements."""

import argparse
from hashlib import sha256
import json
from math import cos, dist, radians, sin
from pathlib import Path
import sys

HERE = Path(__file__).resolve().parent
MODES = ("plain", "restart", "full")
FIELDS = "joint head tip near far nearBack farBack nearToward farToward".split()


def apply(flat, point, translate=True):
    return [
        flat[k] * translate + sum(point[j] * flat[3 + 3 * j + k] for j in range(3))
        for k in range(3)
    ]


def studio(values):
    x, y, z = values
    return x, -z, y


def point(pose, key, x=0, y=0):
    v = apply(pose[key][2], (x * 0.001, y * 0.001, 0))
    return tuple(1000 * k for k in studio(v))


def check_chain(pose, baked=None):
    assert len(pose) == 28
    worst = 0
    for name, (parent, local, world) in pose.items():
        if parent:
            for i in (0, 3, 6, 9):
                expected = apply(pose[parent][2], local[i : i + 3], i == 0)
                assert dist(expected, world[i : i + 3]) < 0.000001
        else:
            assert name == "Motion" and world == local
        if not baked:
            continue
        # Test the joint's origin and three points one cm from it.
        for x, y, z in ((0, 0, 0), (0.01, 0, 0), (0, 0.01, 0), (0, 0, 0.01)):
            target = studio(apply(world, (x, z, -y)))
            actual = [
                sum(a * b for a, b in zip(row, (x, y, z, 1))) for row in baked[name][:3]
            ]
            worst = max(worst, dist(target, actual) * 1000)
    assert worst < 0.0001
    return worst


def markers(pose):
    keys = ["Boot Near", "Boot Far"]
    xyz = [point(pose, "Hips"), point(pose, "Head"), point(pose, "Head", 25.04, -4.86)]
    xyz.extend(point(pose, boot, x) for x in (3.12, -5.07, 11.31) for boot in keys)
    chest = tuple(1000 * t for t in studio(pose["Chest"][1][:3]))
    lengths = [
        dist(point(pose, "Knee " + s, 0, -10.84), point(pose, "Boot " + s, 0, 6.86))
        for s in ("Near", "Far")
    ]
    return dict(zip(FIELDS, xyz)), chest, lengths


def compare_old(folder, mode, values):
    # Optional independent probe.gd dumps. Index 0 is cold. Leave 11 is block 12.
    sys.path.insert(0, str(HERE.parent))
    from records import READING

    key, route = {
        "plain": ("test-4.8", "seek"),
        "restart": ("follow1", "restore"),
        "full": ("filled1", "fill"),
    }[mode]
    with (folder / (key + ".bin")).open("rb") as f:
        while line := f.readline():
            meta = json.loads(line)
            rows = f.read(1200 * READING.size)
            if (
                meta["file"] == "sparse"
                and meta["hz"] == 60
                and meta["trim"]
                and meta["mode"] == route
            ):
                truth = READING.unpack_from(rows, 12 * 24 * READING.size)
                assert (
                    len(values) == len(truth) == 32
                    and max(abs(x - y) for x, y in zip(values, truth)) < 0.00002
                )
                return
    raise ValueError(f"Missing {route} measurement")


def guides(info, pose, center, goal, near_gap):
    # Independent projection through the 8-degree horizontal lens.
    x, y, z = point(pose, "Chest")
    angle = radians(8)
    cx = center + 4.5 * ((x + 7) * cos(angle) + y * sin(angle))
    cy = 219 + 4.5 * (103 - z)
    assert dist(info["chest"], (cx, cy)) < 0.001
    assert abs(info["target"] - (219 + 4.5 * (103 - goal))) < 0.001
    assert (
        abs(info["drop"] - (goal - z)) < 0.0001 and abs(info["gap"] - near_gap) < 0.0001
    )
    profile = dict(
        knee=point(pose, "Knee Near"),
        shin=point(pose, "Knee Near", 0, -10.84),
        socket=point(pose, "Boot Near", 0, 6.86),
        heel=point(pose, "Boot Near", -5.07),
        front=point(pose, "Boot Near", 11.31),
        base=point(pose, "Boot Near"),
    )
    for k, (x, _, z) in profile.items():
        assert dist(info["profile"][k], (center - 76 + 6.5 * x, 993 - 6.5 * z)) < 0.001
    assert (
        abs(dist(info["profile"]["shin"], info["profile"]["socket"]) - 6.5 * near_gap)
        < 0.001
    )


def main():
    if not __debug__:
        raise RuntimeError("Run without -O")
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--probe", type=Path, help="Optional original probe files")
    args = parser.parse_args()

    def read(path):
        return json.loads((HERE / path).read_bytes())

    traces = read("poses.json")
    worlds = read("worlds.json")
    panel = read("guides.json")
    assert traces["engine"] == "4.8-stable (official)"
    assert (
        traces["model"]
        == "8a123b8847cc151e08b87c2f082a79daae5b7dcdcb86e4c7777bbaf09916e1f1"
    )
    assert worlds["view"] == [8, 0, [-7, 0, 47], 112.0] and worlds["size"] == 1120
    assert worlds["fibers"] == 119745 and worlds["samples"] == 64
    refs = {(p["action"], p["step"]): p for p in read("../../studio/poses.json")}
    run, rest = refs["run", 11], refs["rest", 0]
    largest = check_chain(traces["plain"]["run"], worlds["frames"]["run"]["joints"])
    for i, mode in enumerate(MODES):
        record = traces[mode]
        assert record["tracks"] == ([60, 60] if mode == "full" else [25, 14])
        check_chain(record["run"])
        start, _, _ = markers(record["run"])
        assert all(dist(start[k], run[k]) < 0.0001 for k in FIELDS)
        pose = record["entry"]
        largest = max(largest, check_chain(pose, worlds["frames"][mode]["joints"]))
        readout, chest, gaps = markers(pose)
        drop = 4 if mode != "full" else 0
        for key in FIELDS:
            expected = rest[key].copy()
            if key in ("head", "tip"):
                expected[2] -= drop
            if mode == "plain" and key.startswith(("near", "far")):
                expected = run[key]
            assert dist(readout[key], expected) < 0.0001, (mode, key)
        assert dist(chest, (0, 0, 4 - drop)) < 0.0001
        sole = dist(readout["near"], rest["near"])
        heel = dist(readout["nearBack"], rest["nearBack"])
        assert abs(sole - (20.66719 if mode == "plain" else 0)) < 0.0001
        assert abs(heel - (20.75381 if mode == "plain" else 0)) < 0.0001
        assert dist(gaps, (19.49043, 12.23664) if mode == "plain" else (0, 0)) < 0.0001
        guides(panel[mode], pose, 268 + i * 512, rest["joint"][2] + 4, gaps[0])
        if args.probe:
            compare_old(
                args.probe,
                mode,
                [v for k in FIELDS for v in readout[k]] + list(chest) + gaps,
            )
        print(
            f"{mode:8} chest drop {drop}   near sole error {sole:.5f}   near socket distance {gaps[0]:.7f} mm"
        )
    data = (HERE / "return.webp").read_bytes()
    assert data[8:16] == b"WEBPVP8L" and sha256(data).hexdigest() == panel["sha256"]
    size = int.from_bytes(data[21:25], "little")
    assert (size & 16383, (size >> 14) & 16383) == (1559, 1031)
    print(
        f"Max transfer discrepancy at tested points {largest:.8f} mm. Figure verified."
    )


if __name__ == "__main__":
    main()
