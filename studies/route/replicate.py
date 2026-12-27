"""Acquire and compare all locked depot camera runs from a clean checkout.

The delivered geometry suffices for the later camera studies. The original
forecast trial used an earlier quantisation path, so it needs the source
geometry as well. Build that geometry from make.mjs, or pass the samples ZIP.
"""

import argparse
import gzip
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
from archive import HERE, ROOT, WORK, LOCK, read, fingerprint


def run(*args):
    command = [
        sys.executable if args[0].endswith(".py") else "node",
        str(HERE / args[0]),
        *args[1:],
    ]
    env = {
        k: v
        for k, v in os.environ.items()
        if not k.startswith("LEAD") and k != "LAB_CELL_MM"
    }
    print("Running", *args, flush=True)
    subprocess.run(command, check=True, cwd=ROOT, env=env)


def compare(expected, observed, name):
    if expected == observed:
        print(name, "matches")
        return
    if isinstance(observed, dict):
        print(
            "Different fields", [k for k in observed if expected.get(k) != observed[k]]
        )
    raise ValueError(
        name + " differs from the recorded run. Compare the local data and environment."
    )


def source_geometry(file):
    material = read(file) if file else {}
    for name in ("geometry.bin", "geometry.json"):
        path = WORK / name
        if not path.exists() and file:
            with path.open("xb") as f:
                f.write(material[name])
        if (
            not path.exists()
            or fingerprint(path.read_bytes())["sha256"] != LOCK["sha256"][name]
        ):
            raise ValueError(
                "Missing or different source geometry. Use a fresh checkout and --file or run make.mjs."
            )


def forecast(data, file):
    from ledger import rays

    source_geometry(file)
    run("travel.mjs")
    compare(
        data["development"],
        json.loads((WORK / "development.json").read_bytes()),
        "development",
    )
    for key, stem, extra in [
        ("control", "trial-control", ["--baseline-sight"]),
        ("preview", "holdout", []),
    ]:
        run("travel.mjs", "--trial", "--sight", *extra)
        compare(
            data["forecast"],
            json.loads((WORK / "holdout.json").read_bytes()),
            "forecast",
        )
        run("sight.py")
        for prefix, suffix in [
            ("sight", ".json"),
            ("sight", ".npz"),
            ("marches", ".bin"),
        ]:
            shutil.copyfile(
                WORK / (prefix + suffix), WORK / (prefix + "-" + stem + suffix)
            )
        compare(data[key], rays(stem), key)


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument(
        "--file",
        type=Path,
        help="Optional verified depot samples for the early forecast trial",
    )
    p.add_argument(
        "--stage", choices=["forecast", "decoded", "both"], default="decoded"
    )
    args = p.parse_args()
    WORK.mkdir(exist_ok=True, parents=True)
    data = json.loads(gzip.decompress((HERE / "shots.json.gz").read_bytes()))
    if args.stage in ("forecast", "both"):
        forecast(data, args.file)
    if args.stage == "forecast":
        return
    run("oracle.py")
    run("cameras.mjs", "--fresh")
    fresh = json.loads((WORK / "oracle.json").read_bytes())
    reference = json.loads(gzip.decompress((HERE / "camera.json.gz").read_bytes()))
    for key in ("contact", "overlap", "finite", "checked", "programs"):
        compare(reference[key], fresh[key], key)
    assert (
        max(
            abs(a - b)
            for a, b in zip(reference["length"], fresh["length"], strict=True)
        )
        <= 1e-5
    )
    run("guard.mjs")
    run("proof.py")
    run("coverage.mjs")
    run("decode.py")
    run("coverage.mjs", "--challenge")
    run("decode.py", "--challenge")
    run("rays.py")
    run("tuning.mjs", "--trial")
    run("judge.py")
    for key, filename in [
        ("proof", "proof"),
        ("repeat", "repeat-checked"),
        ("challenge", "challenge-checked"),
        ("turns", "reserve-checked"),
        ("decision", "decision"),
    ]:
        compare(data[key], json.loads((WORK / (filename + ".json")).read_bytes()), key)


if __name__ == "__main__":
    main()
