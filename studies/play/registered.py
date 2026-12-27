"""Read the registered acquisition data. Keep score replay independent of rendering."""

from hashlib import sha256
import json
import re
import sys

from angles import OUT, poses
from freeze import BASE, LOCK, ROOT, NAMES, verify, digest

SCRIPTS = ROOT / "skills" / "realism-lab" / "scripts"
SNAPSHOT = BASE / "snapshot"
sys.path.insert(0, str(SCRIPTS))
HEX = re.compile("[0-9a-f]{64}")
START = dict(
    crystal=1,
    coordinates=1,
    smoothing=2,
    patchVisibility=1,
    conform=1,
    contrastOcclusion=0.82,
    softShadows=1,
    dither=0,
    useFill=1,
    tableMap=1,
    proxy=1,
    parallax=1,
    localMirrors=1,
    ambientOcclusion=1,
    detail=1,
    lens=1,
)


def save(path, body):
    path.write_bytes(
        (json.dumps(body, indent=2, allow_nan=False) + "\n").encode("utf8")
    )


def acquisition(part, choice="isotropic"):
    folder = OUT / part
    meta = json.loads((folder / "webgl" / "manifest.json").read_bytes())
    angles = OUT / (part + ".json")
    assert meta["views"] == sha256(angles.read_bytes()).hexdigest()
    meta["views"] = digest(angles)
    meta["lock"] = digest(LOCK)
    inputs = {}
    for view in poses(part):
        label = view["id"]
        seeds = [113]
        if (
            part == "test"
            and label.endswith("-a")
            or part == "glint"
            and label.startswith("grate-")
        ):
            seeds.append(239)
        for seed in seeds:
            file = folder / "cycles" / f"{label}-{seed}.png"
            inputs[file.name] = digest(file)
    meta["references"] = inputs
    check_meta(meta, part, choice, live=True)
    for row in meta["rows"]:
        path = folder / "webgl" / f"{row['method']}-{row['n']}" / (row["id"] + ".png")
        assert digest(path) == row["sha256"]
    return meta


def check_meta(meta, part, choice="isotropic", live=False):
    lock = verify(choice) if live else json.loads(LOCK.read_bytes())
    assert meta["lock"] == digest(LOCK)
    assert meta["files"] == lock["assets"] and meta["views"] == lock["poses"][part]
    assert HEX.fullmatch(meta["js"]) and meta["gpu"] and meta["browser"]
    motion = part == "glint"
    methods = (
        {n: {"smoothing": i} for i, n in enumerate(NAMES)} if motion else lock["lights"]
    )
    samples = [0] if motion else [0, 16]
    assert meta["initial"] == dict(START, smoothing=NAMES.index(choice))
    assert meta["methods"] == methods and meta["samples"] == samples
    labels = [v["id"] for v in poses(part)]
    assert len(labels) == len(set(labels)) == {"dev": 5, "test": 10, "glint": 84}[part]
    keys = [(n, m, label) for n in samples for m in methods for label in labels]
    assert [(r["n"], r["method"], r["id"]) for r in meta["rows"]] == keys
    assert all(HEX.fullmatch(r["sha256"]) for r in meta["rows"])
    extras = [
        k
        for k in labels
        if (motion and k.startswith("grate-")) or (part == "test" and k.endswith("-a"))
    ]
    names = {k + "-113.png" for k in labels} | {k + "-239.png" for k in extras}
    assert set(meta["references"]) == names and all(
        HEX.fullmatch(d) for d in meta["references"].values()
    )
    assert len(set(meta["references"].values())) == len(names)


def reduction(control, candidate):
    if control <= 0:
        raise ValueError("Percentage needs a positive baseline")
    return 100 * (control - candidate) / control
