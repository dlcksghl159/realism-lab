"""Build the planar diagnostic in an isolated project."""

from argparse import ArgumentParser
from pathlib import Path
from shutil import which
import subprocess

from stage import ROOT, prepare

CACHE = ROOT / ".local/docks/reflect"


def export(exe, project, site, filename):
    binary = Path(which(exe) or exe).resolve(strict=True)
    site.mkdir(exist_ok=True, parents=True)
    for args in (
        ["--import", "--quit"],
        ["--export-release", "Web", str(site / filename)],
    ):
        p = subprocess.run(
            [str(binary), "--headless", "--path", str(project), *args],
            stdout=subprocess.PIPE,
            stderr=subprocess.STDOUT,
            timeout=210,
        )
        log = p.stdout.decode("utf8", "replace")
        if p.returncode or "ERROR" in log:
            print(
                "\n".join(v for v in log.splitlines() if "Error" in v or "ERROR" in v)[
                    :1300
                ]
            )
            raise RuntimeError(log[-500:])


if __name__ == "__main__":
    flags = ArgumentParser(description=__doc__)
    flags.add_argument("--godot", default="godot")
    args = flags.parse_args()
    project = prepare(CACHE / "project", "reflect.gd")
    path = project / "src/world.gd"
    match = "\t\tmirror.size = size"
    source = path.read_text(encoding="utf8")
    assert source.count(match) == 1
    source = source.replace(
        "\tvar size := reflected_size(get_window().size)",
        "\tvar screen := get_viewport().get_visible_rect().size\n"
        "\tvar size := Vector2i((screen * minf(0.47,810.0/screen.x)).round())",
    )
    source = source.replace(
        "\tif mirror.size != size",
        '\tvar study_at := int(get_meta("trial",0))\n'
        "\tif study_at>=43:\n\t\tsize = Vector2i((Vector2(get_window().size)*.47).round())\n"
        "\telif study_at>=31:\n\t\tsize = get_window().size\n"
        "\telif study_at>=19:\n\t\tsize = Vector2i(screen)\n\tif mirror.size != size",
    )
    path.write_bytes(source.encode())
    export(args.godot, project, CACHE / "web", "cross.html")
