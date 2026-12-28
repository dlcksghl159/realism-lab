"""Stage the timing instrument without changing the public project."""

from argparse import ArgumentParser
from hashlib import sha256
from reflect import export
from stage import ROOT, prepare_revision

CACHE = ROOT / ".local/docks/budget"


def build(exe):
    project = prepare_revision(
        CACHE / "project", "budget.gd", "6dc28ce859d98e28e1b85248f711430a1d077586"
    )
    path = project / "src/world.gd"
    source = path.read_text(encoding="utf8")
    marker = "\tvar size := reflected_size(get_window().size)"
    assert source.count(marker) == 1
    source = source.replace(
        marker,
        marker + '\n\tif get_meta("logical",false):\n'
        "\t\tvar screen := get_viewport().get_visible_rect().size\n"
        "\t\tsize = Vector2i((screen * minf(0.47,810.0/screen.x)).round())",
    )
    path.write_bytes(source.encode())
    site = CACHE / "web"
    export(exe, project, site, "cross.html")
    for name in ("cross.pck", "cross.wasm"):
        print(name, sha256((site / name).read_bytes()).hexdigest())


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--godot", default="godot")
    build(parser.parse_args().godot)
