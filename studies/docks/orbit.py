"""Run Farwater's actual HUD code with command submission stripped in a private copy."""

from argparse import ArgumentParser
from pathlib import Path
import re
from shutil import which
import subprocess

from stage import ROOT, prepare_revision

CACHE = ROOT / ".local/docks/orbit"


def silence(text):
    # Only drawing commands. Keep measurements, transforms used for hit boxes,
    # local layout, projections, reservations and returned marker coordinates.
    result = []
    depth = 0
    for row in text.splitlines():
        if depth == 0:
            command = re.match(r"^(\s*)draw_[a-z_]+\(", row)
            if command is None:
                result.append(row)
                continue
            result.append(command[1] + "pass")
        depth += row.count("(") - row.count(")")
        assert depth >= 0
    assert depth == 0
    return "\n".join(result) + "\n"


def project_for_test():
    project = prepare_revision(
        CACHE / "project", "orbit.gd", "f1e2f7be35f0ee3f08b885e49066c497ee46f143"
    )
    path = project / "src/panel.gd"
    data = silence(path.read_text(encoding="utf8"))
    line = "var pixels := Vector2(get_window().size)"
    assert data.count(line) == 1
    data = data.replace(line, "var pixels := pixels_for_test")
    path.write_bytes((data + "\nvar pixels_for_test := Vector2(1280.,720.)\n").encode())
    path = project / "src/dashboard.gd"
    data = silence(path.read_text(encoding="utf8"))
    line = "\tvar clipped := weight>1. or behind"
    assert data.count(line) == 1
    data = data.replace(line, line + "\n\tclipped_for_test = clipped")
    path.write_bytes((data + "\nvar clipped_for_test := false\n").encode())
    return project


def invoke(godot, folder, *args):
    p = subprocess.run(
        [
            str(Path(which(godot) or godot).resolve(strict=True)),
            "--headless",
            "--path",
            str(folder),
            *args,
        ],
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        timeout=240,
    )
    log = p.stdout.decode("utf8", "replace")
    if p.returncode or "ERROR" in log:
        print(
            "\n".join(
                x
                for x in log.splitlines()
                if "Error" in x or "ERROR" in x or " at: " in x
            )[:1700]
        )
        raise RuntimeError(log[-610:])
    for x in log.splitlines():
        if x.startswith(("STATION ", "RESULT ")):
            print(x)


def take(exe, which_set):
    folder = project_for_test()
    invoke(exe, folder, "--import", "--quit")
    output = CACHE / (which_set + ".jsonl")
    invoke(
        exe,
        folder,
        "--fixed-fps",
        "60",
        "--quit-after",
        "420",
        "--",
        str(output),
        which_set,
    )
    count = {"held": 288, "initial": 144, "revisit": 432, "reverse": 216}[which_set]
    rows = output.read_bytes().splitlines()
    print(output.name, len(rows), output.stat().st_size)
    assert len(rows) == count


if __name__ == "__main__":
    cli = ArgumentParser(description=__doc__)
    cli.add_argument("--godot", default="godot")
    cli.add_argument("--held", action="store_true")
    cli.add_argument("--bearing", choices=("revisit", "reverse"))
    args = cli.parse_args()
    take(args.godot, args.bearing or ("held" if args.held else "initial"))
