"""Run the trusted GDScript query in an isolated project with stock Godot 4.8."""

import argparse
from pathlib import Path
import shutil
import os
from subprocess import run
from tempfile import TemporaryDirectory
import json
from swing_cases import COUNT, HERE, load, save

SCRIPT = HERE.parents[1] / "skills/realism-lab/scripts/swing.gd"


def check(godot, write, mode):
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
        shutil.copy(HERE / "native.gd" if mode == "godot" else SCRIPT, path / "swing.gd")
        if mode == "expense":
            for name in ["expense.gd", "native.gd"]:
                shutil.copy(HERE / name, path)
            run(
                [godot, "--headless", "--path", path, "--script", "res://expense.gd"],
                timeout=120,
                check=True,
            )
            result = dict(version=version, rows=json.loads((path / "expense.json").read_bytes()))
            out = HERE / "expense.json" if write else HERE.parents[1] / ".local/impact/expense.json"
            out.parent.mkdir(exist_ok=True, parents=True)
            out.write_bytes((json.dumps(result, indent=2) + "\n").encode())
            print(result)
            return
        run(
            [godot, "--headless", "--path", path, "--script", "res://port.gd", "--", mode],
            timeout=50,
            check=True,
        )
        results = json.loads((path / "rows.json").read_bytes())
    if len(results) != COUNT * 2:
        raise ValueError("Row count")
    print(version, len(results))
    for i, key in enumerate(panels):
        obj = dict(version=version, rows=results[i * COUNT : (i + 1) * COUNT])
        p = HERE / (key + "-" + mode + ".json.gz")
        if write:
            save(p, obj)
        elif load(p) != obj:
            raise SystemExit("New engine or different results")


if __name__ == "__main__":
    cli = argparse.ArgumentParser()
    cli.add_argument("--godot", default=os.environ.get("GODOT", "godot"))
    cli.add_argument("--write", action="store_true")
    cli.add_argument("--mode", choices=("godot", "scalar", "vector", "expense"), default="godot")
    args = cli.parse_args()
    check(args.godot, args.write, args.mode)
