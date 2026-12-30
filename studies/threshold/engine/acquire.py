"""Run a local Godot build in temporary projects. Never replace the reference files."""

import argparse
import hashlib
import json
from pathlib import Path
import shutil
import subprocess
import tempfile

HERE = Path(__file__).resolve().parent
CACHE = HERE.parents[2] / ".local" / "gate-engine"
ENGINES = {
    "2d": "GodotPhysics3D",  # Only the 2D world is queried in this run.
    "3d": "GodotPhysics3D",
    "jolt": "Jolt Physics",
}
PROJECT = """config_version=5
[application]
config/name="Threshold probe"
[physics]
common/physics_ticks_per_second=60
2d/physics_engine="GodotPhysics2D"
3d/physics_engine="{backend}"
[rendering]
renderer/rendering_method="gl_compatibility"
"""


def fingerprint():
    parts = ["plan.md", "follow.md", "probe.gd", "acquire.py"]
    return {
        name: hashlib.sha256((HERE / name).read_bytes().replace(b"\r\n", b"\n")).hexdigest()
        for name in parts
    }


def run(exe, engine, part):
    with tempfile.TemporaryDirectory(dir=CACHE) as temp:
        work = Path(temp)
        (work / "project.godot").write_text(
            PROJECT.format(backend=ENGINES[engine]), encoding="utf-8"
        )
        shutil.copyfile(HERE / "probe.gd", work / "probe.gd")
        cmd = [
            exe, "--headless", "--path", temp, "--script", "res://probe.gd",
            "--fixed-fps", "60", "--quit-after", "10", "--log-file", str(work / "run.log"),
            "--", engine, part,
        ]
        result = subprocess.run(cmd, cwd=temp, capture_output=True, timeout=90)
        if result.returncode or b"ERROR" in result.stderr or not (work / "trace.jsonl").is_file():
            raise RuntimeError((result.stdout + result.stderr).decode("utf-8", "replace")[:2500])
        return [json.loads(row) for row in (work / "trace.jsonl").read_bytes().splitlines()]


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--godot", default="godot")
    cli.add_argument("--part", choices=("main", "challenge"))
    cli.add_argument("--capture", action="store_true", help="Save only in .local/gate-engine")
    opts = cli.parse_args()
    exe = shutil.which(opts.godot)
    if not exe:
        raise FileNotFoundError(opts.godot)
    CACHE.mkdir(parents=True, exist_ok=True)
    for part in [opts.part] if opts.part else ["main", "challenge"]:
        rows = [fingerprint()]
        for engine in ENGINES:
            data = run(str(Path(exe).resolve()), engine, part)
            print(part, engine, len(data), data[0])
            rows.extend([engine, *row] for row in data)
        trace = "".join(json.dumps(row, separators=(",", ":")) + "\n" for row in rows)
        name = part + ".jsonl"
        if opts.capture:
            (CACHE / name).write_bytes(trace.encode())
        elif trace != (HERE / name).read_text(encoding="utf-8"):
            raise ValueError(f"{name} differs. Run with --capture to inspect the new data.")


if __name__ == "__main__":
    main()
