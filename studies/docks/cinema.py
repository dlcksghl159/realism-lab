"""A separate Godot build for camera scouting and the short film."""

from argparse import ArgumentParser
from stage import ROOT, prepare
from reflect import export

CACHE = ROOT / ".local/docks/cinema"

if __name__ == "__main__":
    flags = ArgumentParser(description=__doc__)
    flags.add_argument("--godot", default="godot")
    exe = flags.parse_args().godot
    folder = prepare(CACHE / "project", "cinema.gd")
    export(exe, folder, CACHE / "web", "cross.html")
