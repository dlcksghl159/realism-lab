"""Rebuild workshop assets locally. Never downloads or changes the shipped game."""

import argparse
from hashlib import sha256
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
OUT = ROOT / ".local/moon/bake"
RECIPE = [
    ("vault.py", "--level", "1", "--samples", "64"),
    ("table.py", "--samples", "48"),
    ("table.py", "--globe", "--samples", "48"),
    ("atelier.py", "--samples", "36"),
    ("chime.py",),
    ("engrave.py",),
    ("silver.py",),
    ("surfaces.py",),
]


def compare():
    paths = json.loads((ROOT / "docs/moon/manifest.json").read_bytes())["files"]
    files = {Path(k).name: v for k, v in paths.items() if k.startswith("workshop/")}
    if len(files) != 15:
        raise ValueError("Workshop manifest changed")
    different = []
    for name, spec in files.items():
        data = (OUT / name).read_bytes()
        same = spec["bytes"] == len(data) and sha256(data).hexdigest() == spec["sha256"]
        print("Match" if same else "Review", name, len(data))
        if not same:
            different.append(name)
    if different:
        raise SystemExit("Different assets. Inspect locally before publishing. " + ", ".join(different))


def build():
    node = shutil.which("node")
    if not node or not (ROOT / "node_modules/meshoptimizer").exists():
        raise SystemExit("Install Node and run npm ci --ignore-scripts first")
    env = {**os.environ, "OPENBLAS_NUM_THREADS": "1", "PYTHONDONTWRITEBYTECODE": "1"}

    def run(*args):
        subprocess.run(args, env=env, cwd=ROOT, check=True)

    run(sys.executable, "-S", "studies/fetch.py", "moon", "--check")
    OUT.mkdir(parents=True, exist_ok=True)
    for name, *args in RECIPE:
        run(sys.executable, str(HERE / name), *args)
    # Generate both candidate atlases locally. The reference archive stays untouched.
    run(sys.executable, "-c", "import sys; sys.path.insert(0, 'studies/moon'); import turn; turn.run()")
    shutil.copyfile(OUT / "turn8.webp", OUT / "twist.webp")
    run(node, "studies/moon/pack.mjs", "wings", "stage", "globe", "room", "chime")


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--check", action="store_true", help="Compare the existing local output only")
    args = cli.parse_args()
    if not args.check:
        build()
    compare()
