"""Capture support and character transforms from Godot without an editor session."""

import argparse
from gzip import GzipFile
from hashlib import sha256
import json
from pathlib import Path
import shutil
import subprocess
from tempfile import TemporaryDirectory

HERE = Path(__file__).resolve().parent
CACHE = HERE.parents[1] / ".local/landing"
RATES = (24, 30, 60, 90, 120, 144)
ENGINES = {
    "jolt": ("Jolt Physics", "JoltPhysicsDirectBodyState3D"),
    "godot": ("GodotPhysics3D", "GodotPhysicsDirectBodyState3D"),
}
CONFIG = """config_version=5
[application]
config/name="Realism Lab landing"
[physics]
common/physics_ticks_per_second={rate}
common/physics_interpolation=false
3d/physics_engine="{backend}"
[rendering]
renderer/rendering_method="gl_compatibility"
"""


def signature():
    return {
        p: sha256((HERE / p).read_bytes().replace(b"\r\n", b"\n")).hexdigest()
        for p in ("ride.gd", "acquire.py", "ride-plan.md")
    }


def acquire(bin_path, key, rate):
    backend, state = ENGINES[key]
    with TemporaryDirectory(dir=CACHE, prefix="ride-") as tmp:
        work = Path(tmp)
        (work / "project.godot").write_bytes(
            CONFIG.format(rate=rate, backend=backend).encode()
        )
        shutil.copyfile(HERE / "ride.gd", work / "ride.gd")
        cmd = [
            str(bin_path),
            "--headless",
            "--path",
            str(work),
            "--script",
            "res://ride.gd",
            "--fixed-fps",
            str(rate),
            "--quit-after",
            str(38 * (3 * rate + 20)),
        ]
        run = subprocess.run(
            cmd, check=True, timeout=180, stdout=subprocess.PIPE, stderr=subprocess.PIPE
        )
        if run.stderr:
            print(run.stderr.decode("utf8", errors="replace")[:1000])
            if b"ERROR" in run.stderr:
                raise RuntimeError("Engine reported errors")
        raw = (work / "trace.jsonl").read_bytes()
    lines = raw.splitlines()
    assert len(lines) == 37 * (1 + 12 + 3 * rate) + 1
    meta = json.loads(lines[-1])
    assert meta["state"] == state and meta["rate"] == rate
    target = CACHE / "traces" / f"{key}-{rate}.jsonl.gz"
    target.parent.mkdir(parents=True, exist_ok=True)
    with (
        target.open("wb") as out,
        GzipFile(filename="", fileobj=out, mode="wb", compresslevel=6, mtime=0) as gz,
    ):
        gz.write(raw)
    print(
        key,
        rate,
        meta["version"]["string"],
        len(lines),
        target.stat().st_size,
        sha256(raw).hexdigest()[:12],
        flush=True,
    )


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument(
        "--godot",
        default="godot",
        help="Godot 4.8 standard executable, console variant on Windows",
    )
    p.add_argument("--backend", choices=list(ENGINES))
    p.add_argument("--rate", choices=RATES, type=int)
    args = p.parse_args()
    exe = shutil.which(args.godot)
    if not exe:
        raise FileNotFoundError(args.godot)
    CACHE.mkdir(parents=True, exist_ok=True)
    print("Inputs", signature(), flush=True)
    for name in [args.backend] if args.backend else ENGINES:
        for rate in [args.rate] if args.rate else RATES:
            acquire(Path(exe).resolve(), name, rate)


if __name__ == "__main__":
    main()
