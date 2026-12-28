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
    root = args.skill.resolve()
    md = (root / "references/strike.md").read_text(encoding="utf8")
    if not (args.csc or args.cxx):
        raise ValueError("Pass --cxx for a C++17 compiler or --csc for csc.exe on Windows")
    with TemporaryDirectory() as folder:
        dest = Path(folder)
        if args.cxx:
            src = dest / "sample.cpp"
            src.write_text(example(md, "cpp"), encoding="utf8")
            exe = dest / "sample-cpp.exe"
            subprocess.run([args.cxx, "-std=c++17", "-pedantic", "-Wall", "-Wextra", "-Werror",
                            "-I", root, src, "-o", exe], timeout=50, check=True)
            subprocess.run([exe], timeout=8, check=True)
            print("C++17 sample passed")
        if args.csc:
            src = dest / "sample.cs"
            src.write_text(example(md, "csharp"), encoding="utf8")
            exe = dest / "sample-cs.exe"
            subprocess.run([args.csc, "/nologo", "/warnaserror", "/out:" + str(exe), src,
                            root / "scripts/StrikeLedger.cs"], timeout=50, check=True)
            subprocess.run([exe], timeout=8, check=True)
            print("C# sample passed")


if __name__ == "__main__":
    cli = argparse.ArgumentParser()
    cli.add_argument("--skill", default=SKILL, type=Path)
    cli.add_argument("--cxx")
    cli.add_argument("--csc")
    run(cli.parse_args())
