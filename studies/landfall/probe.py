"""Optional Godot reproduction. The installation stays outside the repository."""
import argparse
import json
import os
from pathlib import Path
import shutil
import subprocess

HERE = Path(__file__).resolve().parent
TMP = HERE.parents[1] / ".local" / "landfall" / "engine"
CONFIG = """config_version=5
[application]
config/name="Landfall engine probe"
[physics]
common/physics_ticks_per_second=60
common/physics_interpolation=true
[rendering]
renderer/rendering_method="gl_compatibility"
"""


def probe(binary, order=False):
    TMP.mkdir(exist_ok=True, parents=True)
    (TMP / "project.godot").write_text(CONFIG, encoding="utf-8")
    shutil.copyfile(HERE / "probe.gd", TMP / "probe.gd")
    if order:
        shutil.copyfile(HERE / "order.gd", TMP / "order.gd")
    script = "order.gd" if order else "probe.gd"
    environment = os.environ.copy()
    for key in ("APPDATA", "LOCALAPPDATA", "TEMP", "TMP", "XDG_DATA_HOME", "XDG_CACHE_HOME",
                "XDG_CONFIG_HOME"):
        environment[key] = str(TMP)
    result = subprocess.run([str(binary), "--headless", "--audio-driver", "Dummy", "--fixed-fps", "240",
                             "--log-file", str(TMP / "probe.log"), "--path", str(TMP),
                             "--script", "res://" + script], cwd=TMP, env=environment, capture_output=True,
                            encoding="utf-8", timeout=45)
    if result.returncode or "ERROR" in result.stderr or not result.stdout:
        raise SystemExit(result.stderr or result.stdout)
    header = "rig stage tick phase actor mount breast actor_x actor_z actor_seen breast_x breast_z breast_seen"
    rows = [header.replace(" ", "\t")]
    for line in result.stdout.splitlines():
        if line.startswith("LAND "):
            values = json.loads(line[5:])
            rows.append("\t".join(str(v) if i < 3 else f"{v:.6f}" for i, v in enumerate(values)))
        elif line.strip():
            print(line)
    if len(rows) <= 1:
        raise SystemExit("Godot emitted no transform samples.")
    return "\n".join(rows) + "\n"


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("binary", type=Path)
    parser.add_argument("--order", action="store_true", help="Repeat the combined order probe.")
    parser.add_argument("--print", action="store_true", dest="emit")
    args = parser.parse_args()
    observed = probe(args.binary.resolve(), args.order)
    saved = HERE / ("order.tsv" if args.order else "engine.tsv")
    if args.emit:
        print(observed, end="")
    elif observed != saved.read_text(encoding="utf-8"):
        raise SystemExit("Different engine output. Use --print to inspect version and samples.")
    else:
        print("Repeated the animation and interpolation probes.")
