"""Launch a local print and measure it without replacing published observations."""

import argparse
from pathlib import Path
import subprocess
import sys

from decode import EXTRA, SAMPLES, require


def run(*args):
    print(" ".join(map(str, args)), flush=True)
    subprocess.run(args, check=True)


def record(folder, only, gpu, *args):
    flags = ["--d3d11"] if gpu else []
    run(
        "node",
        "studies/wake/film/record.mjs",
        f"--out={folder}",
        "--scale=2",
        "--samples=5",
        "--only=" + ",".join(map(str, sorted(only))),
        *flags,
        *args,
    )


def windows(folder, gpu):
    frames = [510, 1410, 1490, 1548, 1589, 1635]
    for percent in (0, 32, 48, 64, 80):
        record(
            folder / f"disk{percent}",
            frames,
            gpu,
            "--lang=en",
            "--pilot",
            f"--disk={percent / 100}",
        )
    for treatment in ("wash", "tone"):
        levels = [50, 25, 0, -50] if treatment == "wash" else [0, -50]
        flags = [] if treatment == "wash" else ["--tone"]
        for percent in levels:
            record(
                folder / f"{treatment}{percent}",
                frames,
                gpu,
                "--lang=en",
                f"--chroma={percent}",
                *flags,
            )
    for mode in ([], ["--wash"], ["--tone"]):
        run(sys.executable, "-B", "studies/wake/film/chroma.py", folder, *mode)


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("version", choices=["pilot", "windows", "second", "final"])
    cli.add_argument("out", type=Path)
    cli.add_argument("--d3d11", action="store_true")
    args = cli.parse_args()
    require(not args.out.exists(), "Choose a fresh output directory")
    if args.version == "windows":
        windows(args.out, args.d3d11)
        return
    pilot = args.version == "pilot"
    flags = ["--pilot", "--crf=16"] if pilot else ["--tone", "--chroma=-50", "--crf=19"]
    scoring = []
    if args.version == "second":
        scoring.append("--extra")
    if args.version == "final":
        flags.append("--zones")
        scoring.append("--zones")
    record(args.out, SAMPLES + ([] if pilot else EXTRA), args.d3d11, "--record", *flags)
    run(sys.executable, "-B", "studies/wake/film/decode.py", args.out, *scoring)


if __name__ == "__main__":
    main()
