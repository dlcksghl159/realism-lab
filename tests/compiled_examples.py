"""Compile self-contained trusted examples with the installed skill scripts."""

import argparse
from pathlib import Path
import re
import subprocess
from tempfile import TemporaryDirectory

SKILL = Path(__file__).resolve().parents[1] / "skills/realism-lab"


def example(text, lang):
    snippets = re.findall(r"^```" + lang + r"\n([\s\S]+?)^```$", text, re.M)
    if len(snippets) != 1:
        raise ValueError("Expected one sample for " + lang)
    return snippets[0]


def run(args):
    for guide, dependency in [("strike", "StrikeLedger.cs"), ("visible", "VisibleId.cs")]:
        check_one(args, guide, dependency)


def check_one(args, guide, dependency):
    root = args.skill.resolve()
    md = (root / "references" / (guide + ".md")).read_text(encoding="utf8")
    if not (args.csc or args.cxx or args.zig):
        raise ValueError("Pass --cxx or --zig for C++17 or --csc for csc.exe on Windows")
    with TemporaryDirectory() as folder:
        dest = Path(folder)
        if args.cxx or args.zig:
            compiler = [args.cxx] if args.cxx else [args.zig, "c++"]
            src = dest / "sample.cpp"
            src.write_text(example(md, "cpp"), encoding="utf8")
            exe = dest / "sample-cpp.exe"
            subprocess.run(
                [
                    *compiler,
                    "-std=c++17",
                    "-pedantic",
                    "-Wall",
                    "-Wextra",
                    "-Werror",
                    "-I",
                    root,
                    src,
                    "-o",
                    exe,
                ],
                timeout=180,
                check=True,
            )
            subprocess.run([exe], timeout=8, check=True)
            print(guide, "C++17 sample passed")
        if args.csc:
            src = dest / "sample.cs"
            src.write_text(example(md, "csharp"), encoding="utf8")
            exe = dest / "sample-cs.exe"
            subprocess.run(
                [
                    args.csc,
                    "/nologo",
                    "/warnaserror",
                    "/out:" + str(exe),
                    src,
                    root / "scripts" / dependency,
                ],
                timeout=50,
                check=True,
            )
            subprocess.run([exe], timeout=8, check=True)
            print(guide, "C# sample passed")


if __name__ == "__main__":
    cli = argparse.ArgumentParser()
    cli.add_argument("--skill", default=SKILL, type=Path)
    cli.add_argument("--cxx")
    cli.add_argument("--zig")
    cli.add_argument("--csc")
    run(cli.parse_args())
