"""Rebuild Yuja House, compare engine imports or record the in-game film."""

import argparse
import hashlib
import json
import os
from pathlib import Path
import subprocess
import sys

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
SITE = ROOT / "docs/tea"
LAB = ROOT / ".local/tea"
GLB = ROOT / "dist/yuja-house.glb"


def run(*args):
    print("+", *args, flush=True)
    subprocess.run(args, cwd=ROOT, check=True)


def python(name, *args):
    run(sys.executable, "-B", HERE / f"{name}.py", *args)


def node(name, *args):
    run("node", HERE / f"{name}.mjs", *args)


def blender(exe, name, *args):
    run(
        exe,
        "-b",
        "--factory-startup",
        "-noaudio",
        "--python-exit-code",
        "2",
        "--python",
        HERE / f"{name}.py",
        "--",
        *args,
    )


def bake(exe):
    # Only the separate fetch command downloads the locked CC0 inputs.
    run(sys.executable, "-B", "-S", HERE.parent / "fetch.py", "tea", "--check")
    (SITE / "art").mkdir(parents=True, exist_ok=True)
    for name in ("inlay", "juice", "mint"):
        python(name)
    blender(exe, "atelier", "--pack", "--fit", "--device", "CPU")
    python("light", "--samples", "192", "--size", "896")
    for name in ("stream", "infuse", "surfaces", "flatten"):
        python(name)
    node("glaze")
    blender(exe, "tokens", "--samples", "88", "--device", "CPU")
    node("stills", "--save")
    run("node", ROOT / "web/build-tea.mjs")
    node("flow")


def compare(exe, godot):
    # The intentionally faulty export is isolated from the playable files.
    node("glaze", "--before")
    blender(exe, "readback", "--before")
    blender(exe, "readback")
    project = LAB / "platform"
    project.mkdir(parents=True, exist_ok=True)
    cfg = project / "project.godot"
    if not cfg.exists():
        cfg.write_bytes(b"config_version=5\n")
    run(
        godot,
        "--headless",
        "--audio-driver",
        "Dummy",
        "--path",
        project,
        "--script",
        HERE / "readback.gd",
        "--",
        GLB,
    )
    node("engines")


def film(exe):
    node("reel", "--render")
    run(
        exe,
        "-hide_banner",
        "-loglevel",
        "error",
        "-y",
        "-framerate",
        "60",
        "-i",
        LAB / "movie/frames/frame%04d.jpg",
        "-vf",
        "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p",
        "-vcodec",
        "libx264",
        "-preset",
        "medium",
        "-crf",
        "16",
        "-an",
        "-colorspace",
        "bt709",
        "-color_primaries",
        "bt709",
        "-color_trc",
        "bt709",
        "-movflags",
        "+faststart",
        "-frames:v",
        "840",
        "-metadata",
        "title=Yuja House | A tea service in WebGL",
        "-metadata",
        "artist=Realism Lab",
        "-metadata",
        "comment=WebGL camera study · CC BY 4.0 · https://github.com/dlcksghl159/realism-lab",
        LAB / "movie/yuja.mp4",
    )


def expected(build, movie):
    files = {}
    if build:
        manifest = json.loads((SITE / "manifest.json").read_bytes())
        for path, row in manifest["files"].items():
            if path.startswith("art/"):
                files[SITE / path] = row["sha256"]
        files[GLB] = json.loads((HERE / "service.json").read_bytes())["sha256"]
    if movie:
        # This driver rebuilds the 1080p60 edition. The site now streams 720p60.
        # See studies/web-film/editions.tsv and the v0.19.0 Yuja download.
        files[LAB / "movie/yuja.mp4"] = (
            "4ed8bdd924b53e337d4570e2ab8f2fc3d3e6f776e377e8562a2f701990434df0"
        )
    return files


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--build",
        action="store_true",
        help="Regenerate tracked game assets and service.json in this checkout",
    )
    parser.add_argument(
        "--compare",
        action="store_true",
        help="Check Blender and Godot readbacks after a local build",
    )
    parser.add_argument(
        "--film",
        action="store_true",
        help="Overwrite the local 840-frame movie in .local/tea/movie",
    )
    parser.add_argument(
        "--exact",
        action="store_true",
        help="Fail if rebuilt art or film differs from the pre-run hashes",
    )
    parser.add_argument("--blender", default="blender")
    parser.add_argument("--godot", default="godot")
    parser.add_argument("--ffmpeg", default="ffmpeg")
    args = parser.parse_args()
    if not (args.build or args.film or args.compare):
        parser.print_help()
        return
    if args.exact and not (args.build or args.film):
        parser.error("Use --exact with --build or --film")
    if args.compare and not args.build and not (LAB / "play/glaze.bin").is_file():
        parser.error("Use --build with --compare on the first run")
    os.environ["OPENBLAS_NUM_THREADS"] = "1"
    before = expected(args.build, args.film)
    if args.build:
        bake(args.blender)
    if args.compare:
        compare(args.blender, args.godot)
    if args.film:
        film(args.ffmpeg)
    changed = [
        p for p, h in before.items() if hashlib.sha256(p.read_bytes()).hexdigest() != h
    ]
    if before:
        print(
            len(before) - len(changed),
            "of",
            len(before),
            "matched the pre-run SHA-256 hashes",
        )
    for p in changed:
        print("Different bytes in", p.relative_to(ROOT))
    if args.exact and changed:
        raise SystemExit(1)


if __name__ == "__main__":
    main()
