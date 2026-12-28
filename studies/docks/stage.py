"""Prepare an isolated project for replay, without editing the game directory."""

from argparse import ArgumentParser
from pathlib import Path
import shutil
import subprocess

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
GAME = ROOT / "examples/harbor"
CACHE = ROOT / ".local/docks/reel"


def prepare(location=None, script="record.gd"):
    location = location or CACHE / "project"
    location.mkdir(parents=True, exist_ok=True)
    for item in GAME.rglob("*"):
        relative = item.relative_to(GAME)
        if (
            not item.is_file()
            or ".godot" in relative.parts
            or item.name.startswith(".")
        ):
            continue
        if item.suffix not in (
            ".gd",
            ".tscn",
            ".glb",
            ".png",
            ".webp",
            ".gdshader",
            ".import",
            ".json",
            ".wav",
            ".mp3",
            ".ogg",
            ".godot",
            ".woff2",
            ".uid",
            ".cfg",
            ".tres",
        ):
            continue
        if item.name == "export_credentials.cfg":
            continue
        target = location / relative
        target.parent.mkdir(parents=True, exist_ok=True)
        if item.name == "project.godot":
            data = item.read_text(encoding="utf8").replace(
                "Farwater • Realism Lab", "Farwater Recording Fixture"
            )
            target.write_bytes(data.encode())
        elif item.name == "main.tscn":
            data = item.read_text(encoding="utf8").replace(
                "res://main.gd", "res://" + script
            )
            target.write_bytes(data.encode())
        elif not target.exists() or target.read_bytes() != item.read_bytes():
            shutil.copyfile(item, target)
    for name in (script, "passage.gd"):
        shutil.copyfile(HERE / name, location / name)
    return location


def build(godot, web=False):
    binary = str(Path(shutil.which(godot) or godot).resolve(strict=True))
    project = prepare()

    def run(*args):
        r = subprocess.run(
            [binary, "--headless", "--path", str(project), *args],
            stdout=subprocess.PIPE,
            stderr=subprocess.STDOUT,
            timeout=210,
        )
        log = r.stdout.decode("utf8", "replace")
        if r.returncode or "ERROR" in log:
            raise RuntimeError(log[:1800] + log[-560:])
        return log

    run("--import", "--quit")
    if web:
        site = CACHE / "web"
        site.mkdir(parents=True, exist_ok=True)
        run("--export-release", "Web", str(site / "cross.html"))
    output = run("--fixed-fps", "60", "--quit-after", "760")
    for line in output.splitlines():
        if line.startswith("EFFECTS "):
            (CACHE / "effects.json").write_bytes(line[8:].encode())
        if line.startswith("PATH_DATA "):
            (CACHE / "native.json").write_bytes(line[10:].encode())
        elif line.startswith(("CUE ", "END ")):
            print(line)
    assert "END 3 3 0 0" in output


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--godot", default="godot")
    parser.add_argument("--web", action="store_true")
    a = parser.parse_args()
    build(a.godot, a.web)
