"""Regenerate the court in .local or check a previous bake. Never update the public assets."""

import argparse
from hashlib import sha256
import json
import os
from pathlib import Path
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[2]
WORK = ROOT / ".local/court"
SITE = ROOT / "docs/court"


def bake():
    env = dict(os.environ, OPENBLAS_NUM_THREADS="1", PYTHONDONTWRITEBYTECODE="1", PYTHONUTF8="1")

    def run(*command):
        print(" ".join(command), flush=True)
        subprocess.run(command, env=env, cwd=ROOT, check=True)

    run(sys.executable, "studies/fetch.py", "court", "--check")
    for program in [
        "studies/court/swatches.py",
        "studies/court/yard.py",
        "studies/court/leaves.py",
        "studies/court/passes.py",
        "studies/court/player.py --samples 48",
        "studies/court/terrace.py --samples 36",
        "studies/court/pavilion.py --samples 52",
        "studies/court/outcrops.py --samples 28",
        "studies/court/grove.py --samples 24",
        "studies/court/meadow.py",
    ]:
        run(sys.executable, *program.split())
    run(
        "node",
        "studies/court/press.mjs",
        *"guards terrace pavilion crag crown timber meadow conifers granite-pass".split(),
    )
    run("node", "studies/court/lod-pack.mjs", "--generated")


def verify():
    records = json.loads((SITE / "manifest.json").read_bytes())["files"]
    status = []
    for path, record in records.items():
        if not path.startswith(("gear/", "small/")):
            continue
        base = Path(path).name
        if path == "gear/" + base:
            rebuilt = WORK / "site" / path
        elif path == "small/" + base:
            rebuilt = WORK / "tiers" / ("paint" if base == "caster.bin" else "fine") / base
        else:
            raise ValueError(path)
        digest = record["sha256"]
        if sha256((SITE / path).read_bytes()).hexdigest() != digest:
            raise ValueError(f"Stale public manifest for {path}")
        got = sha256(rebuilt.read_bytes()).hexdigest() if rebuilt.is_file() else "missing"
        status.append(got == digest)
        print(path, "same" if status[-1] else f"expected {digest}, got {got}")
    count = len(status)
    print(f"{sum(status)} of {count} release assets match")
    if count != 28 or not all(status):
        raise SystemExit(1)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--check",
        action="store_true",
        help="Compare existing local files without generating anything",
    )
    if not parser.parse_args().check:
        bake()
    verify()
