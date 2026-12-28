"""Verify the evaluated GLB animation end poses, overlap witnesses and coupling continuity."""

from itertools import product
from math import dist, cos, sin, radians
from pathlib import Path
from hashlib import sha256
import gzip
import json
import sys

HERE = Path(__file__).resolve().parent


def expected(tag, progress, fit):
    side = -1 if tag == "WingL" else 1
    y = 18.55 + (7.2 * progress if fit else 0)
    angle = radians(32 * progress * side)
    yaw = radians(48 * progress * side)
    x = 10 * cos(angle) - 5 * sin(angle)
    dy = 10 * sin(angle) + 5 * cos(angle)
    origin = [1.76 * side, y, -4.13]
    point = [
        origin[0] + x * cos(yaw) + 10 * sin(yaw),
        y + dy,
        origin[2] - x * sin(yaw) + 10 * cos(yaw),
    ]
    return origin, point


def score(data, model_dir=None):
    assert data["blender"].startswith("4.5.11")
    pairs = {p["label"]: p for p in data["pairs"]}
    assert len(pairs) == 9
    todo = set(product(range(3), ("Sweep", "Open", "Ease")))
    stats = []
    for take in data["runs"]:
        name = take["clip"]
        level = take["level"]
        todo.remove((level, name))
        if model_dir is not None:
            assert (
                sha256((model_dir / f"{name}{level}.glb").read_bytes()).hexdigest()
                == take["sha256"]
            )
        assert take["fps"] == 60
        samples = take["samples"]
        assert [f["frame"] for f in samples] == [i / 4 for i in range(241)]
        for sample in samples:
            for label, hits in sample["hits"].items():
                assert hits
                for a, b, count, ta, tb in hits:
                    assert a in pairs[label]["a"] and b in pairs[label]["b"]
                    assert count >= 1 and min(ta, tb) >= 0
        needed = set(product((0, 240), ("WingL", "WingR")))
        errors = []
        for m in take["markers"]:
            needed.remove((m["sample"], m["part"]))
            start, tip = expected(m["part"], m["sample"] / 240, name != "Sweep")
            errors.extend((dist(m["pivot"], start), dist(m["beacon"], tip)))
        assert not needed and max(errors) < 0.01
        cross = {}
        for label in ("lids", "leg", "body", "clock"):
            cross[label] = [
                i
                for i, sample in enumerate(samples)
                if any(k.startswith(label) for k in sample["hits"])
            ]
        loose = [
            i
            for i, sample in enumerate(samples)
            if not {"postL", "postR"} <= sample["hits"].keys()
        ]
        if name == "Sweep":
            assert cross["leg"] and min(cross["leg"]) > 0 and max(cross["leg"]) < 240
        else:
            assert not any(cross.values()) and not loose
        stats.append(
            dict(
                level=level,
                clip=name,
                pose_error_mm=round(max(errors), 8),
                **{k: len(v) for k, v in cross.items()},
                uncoupled=len(loose),
                leg_interval=[cross["leg"][0], cross["leg"][-1]] if cross["leg"] else [],
            )
        )
    assert not todo
    return stats


if __name__ == "__main__":
    data = json.loads(gzip.decompress((HERE / "imported.json.gz").read_bytes()))
    directory = HERE.parents[1] / ".local/moon" if "--models" in sys.argv else None
    result = score(data, directory)
    target = HERE / "imported.json"
    form = (json.dumps(result, indent=2) + "\n").encode()
    if "--write" in sys.argv:
        target.write_bytes(form)
    assert target.read_bytes() == form
    for row in result:
        print(*row.values())
