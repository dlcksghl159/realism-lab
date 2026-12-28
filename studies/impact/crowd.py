"""Generate two matched arrangements and compare five filters on the full query."""

from itertools import islice
from random import Random
import argparse
import json
import os
import shutil
from subprocess import run
from tempfile import TemporaryDirectory
from pathlib import Path
from swing_cases import HERE, fixtures, reference, load, save
from digits import quantize

PAIRS = 24
LEVELS = (1, 8, 32, 128)
GROUPS = ("tight", "open")


def groups():
    setups = list(islice(fixtures(192937), 0, 4 * PAIRS, 4))
    panel = []
    for extent in (1.5, 8.0):
        rng = Random(192939)
        rows = []
        for item in setups:
            row = item.copy()
            others = [row.pop("target")]
            x, y, z = row["hub"]

            def field(limit):
                return rng.uniform(-limit, limit)

            for _ in range(127):
                a = x + field(extent)
                b = y + field(0.65)
                c = z + field(extent)
                d = rng.uniform(0.10, 0.53)
                other = dict(
                    a=[a, b - d, c],
                    b=[a, b + d, c],
                    radius=rng.uniform(0.06, 0.24),
                    move=[field(1.2), 0.0, field(1.2)],
                )
                others.append(other)
            rows.append(dict(attack=row, others=others))
        panel.append(rows)
    return panel


def truth(panel):
    return [
        [
            [reference(quantize(dict(row["attack"], target=other))) for other in row["others"]]
            for row in group
        ]
        for group in panel
    ]


def launch(godot, panel):
    version = run([godot, "--version"], text=True, capture_output=True, check=True).stdout.strip()
    with TemporaryDirectory() as dest:
        root = Path(dest)
        (root / "project.godot").write_text(
            'config_version=5\n[application]\nconfig/name="Arc"\n', encoding="utf8"
        )
        for k in ("swing.gd", "swing_gate.gd"):
            shutil.copy(HERE.parents[1] / "skills/realism-lab/scripts" / k, root)
        shutil.copy(HERE / "crowd.gd", root)
        (root / "cases.json").write_text(json.dumps(panel), encoding="utf8")
        run(
            [godot, "--headless", "--path", root, "--script", "res://crowd.gd"], timeout=150, check=True
        )
        rows = json.loads((root / "crowd.json").read_bytes())
    return dict(version=version, rows=rows)


if __name__ == "__main__":
    cli = argparse.ArgumentParser()
    cli.add_argument("--godot", default=os.environ.get("GODOT", "godot"))
    cli.add_argument("--write", action="store_true")
    args = cli.parse_args()
    cases = groups()
    data = launch(args.godot, cases)
    answers = truth(cases)
    template = HERE / "crowd-truth.json.gz"
    out = HERE / "crowd-runs.json.gz"
    if args.write:
        save(template, answers)
    else:
        if answers != load(template):
            raise ValueError("Reference changed")
        out = HERE.parents[1] / ".local/impact/crowd-runs.json.gz"
        out.parent.mkdir(exist_ok=True, parents=True)
    save(out, data)
    print(out.name, data["version"])
