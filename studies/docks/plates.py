"""Compare matched WebGL views. Only the separate capture build has an extra HUD branch."""

from argparse import ArgumentParser
from stage import ROOT, prepare
from reflect import export


if __name__ == "__main__":
    flags = ArgumentParser(description=__doc__)
    flags.add_argument("--godot", default="godot")
    args = flags.parse_args()
    cache = ROOT / ".local/docks/plates"
    folder = prepare(cache / "project", "plates.gd")
    script = folder / "src/dashboard.gd"
    source = script.read_text(encoding="utf8")
    before = "var c := Waypoint.place(bounds,target,clipped,avoid,last_centre)"
    assert source.count(before) == 1
    source = source.replace(
        before, before + '\n\tif get_meta("plain", false):\n\t\tc = target'
    )
    script.write_bytes(source.encode())
    export(args.godot, folder, cache / "web", "cross.html")
