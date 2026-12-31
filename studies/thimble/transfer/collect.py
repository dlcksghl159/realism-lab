"""Rebuild the GLBs or collect marker data in a NEW directory. Python 3.10+."""
from pathlib import Path
import argparse
import json
import shutil
import subprocess

from records import HERE, FILES, VERSIONS, EDITOR, freeze

SCRIPTS = HERE.parents[2] / "skills/realism-lab/scripts"
HELPER = SCRIPTS / "rigid_player.gd"
BUILDER = SCRIPTS / "rigid_tracks.gd"
NO_OPT = {"optimizer/enabled": False}
PRESENT = {"import_tracks/" + channel: 0 for channel in ("position", "rotation", "scale")}
FINE = {"optimizer/enabled": True, "optimizer/max_precision_error": 6}
EDITS = [
    ("Thimble", 30, True, {}),
    ("Thimble", 30, True, NO_OPT),
    ("Thimble", 60, True, {"optimizer/enabled": True}),
    ("Thimble", 60, True, NO_OPT),
    ("Thimble", 60, True, FINE),
    ("Thimble", 60, True, {**FINE, "optimizer/max_velocity_error": .000001,
                            "optimizer/max_angular_error": .000001}),
    ("sparse", 60, True, NO_OPT),
    ("sparse", 60, True, {**NO_OPT, **PRESENT}),
    ("sparse", 60, False, {**NO_OPT, **PRESENT}),
]


def call(*args):
    flags = getattr(subprocess, "CREATE_NO_WINDOW", 0)
    subprocess.run([str(x) for x in args], check=True, creationflags=flags)


def generate(dest, blender):
    for file in FILES:
        tracks = file if file in FILES[:4] else "both"
        cover = "rest" if file in FILES[:4] else ("run" if file == "cover-run" else "launch")
        rays = 64 if file == "Thimble" else 0
        call(blender, "-b", "--factory-startup", "--disable-autoexec", "--python-exit-code", "7",
             "-P", HERE / "export.py", "--", "--tracks", tracks, "--cover", cover,
             "--rays", rays, "--out", dest / (file + ".glb"))


def project(path):
    path.mkdir()
    (path / "project.godot").write_bytes(b'config_version=5\n[application]\nconfig/name="Thimble"\n')


def probe(exe, folder, mode, path, out, *helpers):
    call(exe, "--headless", "--path", folder, "--script", HERE / "probe.gd", "--",
         mode, path, out, *helpers)


def editor(exe, path):
    template = None
    for label, (file, hz, remove, settings) in zip(EDITOR, EDITS, strict=True):
        directory = path / ("project-" + label)
        project(directory)
        shutil.copyfile(path / (file + ".glb"), directory / "Thimble.glb")
        sidecar = directory / "Thimble.glb.import"
        if template:
            if not all(k in template for k in ("animation/fps=30", "_subresources={}",
                                              "animation/remove_immutable_tracks=true")):
                raise RuntimeError("Check this editor's defaults against README.md")
            sub = {"nodes": {"PATH:AnimationPlayer": settings}}
            text = template.replace("animation/fps=30", "animation/fps=" + str(hz))
            text = text.replace("_subresources={}", "_subresources=" + json.dumps(sub))
            if not remove:
                text = text.replace("animation/remove_immutable_tracks=true",
                                    "animation/remove_immutable_tracks=false")
            sidecar.write_bytes(text.encode())
        call(exe, "--headless", "--path", directory, "--import")
        if template is None:
            template = sidecar.read_text("utf-8")
        probe(exe, directory, "editor", path, path / (label + ".bin"))


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("out", type=Path, help="New directory for generated assets or raw samples")
    cli.add_argument("--blender", type=Path, help="Generate the seven models here")
    cli.add_argument("--models", type=Path, help="Or copy an existing set here")
    cli.add_argument("--godot", nargs="+", type=Path, help="Godot headless executables, in study order")
    cli.add_argument("--beetles", type=Path, help="Moonwinder kit Character directory")
    cli.add_argument("--single", action="store_true", help="Run just one runtime, without the editors")
    args = cli.parse_args()
    path = args.out.resolve()
    if bool(args.blender) == bool(args.models):
        cli.error("Choose either --blender or --models")
    if args.godot and len(args.godot) != (1 if args.single else len(VERSIONS)):
        cli.error("Use all five executables or --single with one")
    if args.godot and not (args.single or args.beetles):
        cli.error("The complete test needs the Moonwinder models")
    path.mkdir(parents=True)
    if args.blender:
        generate(path, args.blender.resolve(strict=True))
    else:
        for name in FILES:
            shutil.copyfile(args.models / (name + ".glb"), path / (name + ".glb"))
    if not args.godot:
        return
    temp = path / "runtime"
    project(temp)
    for version, program in zip(["single"] if args.single else VERSIONS, args.godot, strict=True):
        exe = program.resolve(strict=True)
        probe(exe, temp, "runtime", path, path / (version + ".bin"))
    if args.single:
        return
    # Use the last version, 4.8, for all follow-ups.
    probe(exe, temp, "again", path, path / "again.bin", HELPER)
    probe(exe, temp, "fill", path, path / "fill.bin", HELPER, BUILDER)
    call(exe, "--headless", "--path", temp, "--script", HERE / "guard.gd", "--", BUILDER)
    call(exe, "--headless", "--path", temp, "--script", HERE / "beetle.gd", "--",
         args.beetles.resolve(), HELPER, BUILDER, HERE / "beetle-marks.json", path / "beetle.json")
    editor(exe, path)
    freeze(path, path / "tables")


if __name__ == "__main__":
    main()
