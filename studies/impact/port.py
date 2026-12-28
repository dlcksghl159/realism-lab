"""Run the trusted GDScript query in an isolated project with stock Godot 4.8."""

import argparse
from pathlib import Path
import shutil
import os
from subprocess import run
from tempfile import TemporaryDirectory
import json
from moving import COUNT, HERE, load, save

SCRIPT = HERE.parents[1] / "skills/realism-lab/scripts/swing.gd"


def check(godot, write):
    panels = ("moving", "fresh")
    items = []
    for name in panels:
        items += load(HERE / (name + "-cases.json.gz"))
    version = run([godot, "--version"], capture_output=True, text=True, check=True).stdout.strip()
    with TemporaryDirectory() as dest:
        path = Path(dest)
        (path / "project.godot").write_text(
            'config_version=5\n[application]\nconfig/name="Swing"\n', encoding="utf8"
        )
        (path / "cases.json").write_text(json.dumps(items), encoding="utf8")
        shutil.copy(HERE / "port.gd", path)
        shutil.copy(SCRIPT, path)
        run([godot, "--headless", "--path", path, "--script", "res://port.gd"], timeout=50, check=True)
        results = json.loads((path / "rows.json").read_bytes())
    if len(results) != COUNT * 2:
        raise ValueError("Row count")
    print(version, len(results))
    for i, key in enumerate(panels):
        obj = dict(version=version, rows=results[i * COUNT : (i + 1) * COUNT])
        p = HERE / (key + "-godot.json.gz")
        if write:
            save(p, obj)
        elif load(p) != obj:
            raise SystemExit("New engine or different results")


if __name__ == "__main__":
    cli = argparse.ArgumentParser()
    cli.add_argument("--godot", default=os.environ.get("GODOT", "godot"))
    cli.add_argument("--write", action="store_true")
    args = cli.parse_args()
    check(args.godot, args.write)
