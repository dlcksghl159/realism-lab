"""Quantify a new light bake against the release pixels without changing study inputs."""

import argparse
import json
from pathlib import Path
from statistics import median
from zipfile import ZipFile
from io import BytesIO

import archives
import displays
from angles import OUT
from registered import HEX, SNAPSHOT, reduction, save
from freeze import ROOT, digest, verify

TARGET = SNAPSHOT / "rebake.json"
N = 1280 * 720 * 3


def acquire(bake, frames):
    import numpy as np
    from measure import load

    verify("engine")
    folder = bake / "images/test/webgl"
    meta = json.loads((folder / "manifest.json").read_bytes())
    source, files, _ = archives.manifest("test")
    canonical = source["acquisition"]
    for k in ["initial", "methods", "samples"]:
        assert canonical[k] == meta[k]
    assert meta["views"] == digest_bytes(bake / "images/test.json")
    assert canonical["views"] == digest(bake / "images/test.json")
    assert meta["files"].keys() == canonical["files"].keys()
    for name, value in meta["files"].items():
        assert digest(bake / "bake" / name) == value
    out = []
    assert len(meta["rows"]) == len(canonical["rows"])
    with ZipFile(frames) as z:

        def original(name):
            return load(BytesIO(archives.validated(name, z.read(name), files)))

        for row, prior in zip(meta["rows"], canonical["rows"]):
            label, n, m = [prior[k] for k in ("id", "n", "method")]
            assert (row["id"], row["n"], row["method"]) == (label, n, m)
            name = f"{m}-{n}/{label}.png"
            assert digest(folder / name) == row["sha256"]
            now = load(folder / name)
            truth = original("cycles/" + label + "-113.png")
            then = original("webgl/" + name)
            diff = abs(now - then)
            tile = (now - truth).reshape(45, 16, 80, 16, 3).sum((1, 3))
            out.append(
                dict(
                    **row,
                    current=int(abs(now - truth).sum()),
                    tile=int(abs(tile).sum()),
                    drift=int(diff.sum()),
                    peak=int(diff.max()),
                    changed=int(np.count_nonzero(diff)),
                )
            )
    return dict(
        origin=digest(displays.TARGET),
        files=meta["files"],
        browser=meta["browser"],
        gpu=meta["gpu"],
        js=meta["js"],
        rows=out,
    )


def digest_bytes(file):
    from hashlib import sha256

    return sha256(file.read_bytes()).hexdigest()


def summarize(report):
    assert report["origin"] == digest(displays.TARGET)
    doc = json.loads(displays.TARGET.read_bytes())
    meta = doc["acquisition"]
    assert (
        report["files"].keys() == meta["files"].keys()
        and report["browser"]
        and report["gpu"]
    )
    assert all(HEX.fullmatch(v) for v in [report["js"], *report["files"].values()])
    changed = [k for k, v in meta["files"].items() if report["files"][k] != v]
    original = {
        (r["view"], r["n"], r["method"]): r["absolute"]
        for r in doc["rows"]
        if r["seed"] == 113
    }
    changes = []
    rows = {}
    assert len(report["rows"]) == len(meta["rows"]) == 200
    for row, prev in zip(report["rows"], meta["rows"]):
        k = tuple(prev[s] for s in ("id", "n", "method"))
        assert k == tuple(row[s] for s in ("id", "n", "method")) and k not in rows
        assert HEX.fullmatch(row["sha256"])
        assert all(
            type(row[s]) is int for s in ("tile", "current", "drift", "changed", "peak")
        )
        assert 0 <= row["tile"] <= row["current"] <= N * 255 and 0 <= row["peak"] <= 255
        assert (
            0 <= row["changed"] <= N
            and row["changed"] <= row["drift"] <= row["peak"] * row["changed"]
        )
        assert abs(row["current"] - original[k]) <= row["drift"]
        if row["sha256"] == prev["sha256"]:
            assert row["drift"] == 0
        changes.append(row["drift"] / N)
        rows[k] = row
    labels = [k for k, n, m in rows if n == 16 and m == "full"]
    assert len(labels) == 10
    values = {m: [rows[k, 16, m] for k in labels] for m in ("full", "room")}
    gains = [
        reduction(r["current"], f["current"])
        for r, f in zip(values["room"], values["full"])
    ]
    tile = {k: median(x["tile"] for x in v) / N for k, v in values.items()}
    wins = sum(x > 0 for x in gains)
    passed = wins >= 8 and median(gains) >= 15 and tile["full"] <= tile["room"]
    worst = report["rows"][changes.index(max(changes))]
    return dict(
        changed=changed,
        matching=sum(x == 0 for x in changes),
        medianDrift=median(changes),
        worstDrift=max(changes),
        worst=[worst[k] for k in ("id", "n", "method")],
        peak=max(x["peak"] for x in rows.values()),
        wins=wins,
        gain=median(gains),
        tile=tile,
        passed=passed,
    )


def check(path=TARGET):
    report = json.loads(path.read_bytes())
    result = summarize(report)
    if report["result"] != result:
        raise ValueError("Unexpected rebuild result")
    return result


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--capture", action="store_true")
    p.add_argument(
        "--root",
        type=Path,
        default=OUT.parent,
        help="Path to the alternative .local/bar-play",
    )
    p.add_argument("--file", type=Path, default=ROOT / "dist/light-frames.zip")
    args = p.parse_args()
    path = TARGET
    if args.capture:
        study = acquire(args.root, args.file)
        study["result"] = summarize(study)
        path = args.root / "rebake.json"
        save(path, study)
    print(json.dumps(check(path), indent=2))
