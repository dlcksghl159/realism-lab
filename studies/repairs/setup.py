"""Make fresh, offline work folders from a full Git clone. Does not run a solver."""

import argparse
import csv
import io
from pathlib import Path
import subprocess
import zipfile

HERE = Path(__file__).resolve().parent
SNAPSHOT = "5e3841d31ed30439b9301610842eed47edde6b5e:skills/realism-lab"
EXPECTED = "d1832ffb3443dbb10ba4ca6e8950fd06daad55ad"
PROJECT = ("request.md", "game.mjs", "example.mjs")


def git(*args):
    # Git can narrow the archive to the working subdirectory.
    return subprocess.check_output(["git", *args], cwd=HERE.parents[1])


def install(folder):
    if git("rev-parse", SNAPSHOT).decode().strip() != EXPECTED:
        raise ValueError("Different skill tree")
    archive = git("archive", "--format=zip", SNAPSHOT)
    with zipfile.ZipFile(io.BytesIO(archive)) as z:
        contents = {n: z.read(n) for n in z.namelist() if not n.endswith("/")}
    if len(contents) != 228 or 'SKILL.md' not in contents:
        raise ValueError('Incomplete skill archive')
    if folder.exists():
        names = {p.relative_to(folder).as_posix() for p in folder.rglob("*") if p.is_file()}
        if names != set(contents) or any((folder / f).read_bytes() != b for f, b in contents.items()):
            raise ValueError("The skill folder already exists and differs from the frozen copy")
    else:
        for name, data in contents.items():
            path = folder / name
            if not path.resolve().is_relative_to(folder.resolve()):
                raise ValueError(name)
            path.parent.mkdir(parents=True, exist_ok=True)
            with path.open("xb") as stream:
                stream.write(data)
    print("Verified", len(contents), "guide files from", EXPECTED)


def instruction(root, task):
    item = task["item"]
    folder = (root / "work" / item).as_posix()
    if task["condition"] == "guided":
        guide = (root / "guide" / "SKILL.md").as_posix()
        access = f"Also read {guide} and use any relevant material inside that read-only skill folder."
    else:
        access = "Use the project alone without a guide or skill."
    return (
        f"Implement a game repair in a user-requested parallel study. Work offline in {folder} "
        f"(Windows PowerShell, UTF-8, Node 22). Use absolute paths or set workdir for each command. "
        f"Read request.md and the supplied project, then repair game.mjs. {access} "
        "Only use the files just authorized. You can add and run scratch checks inside your work folder. "
        "Change only game.mjs among the supplied files. No internet, Git, external packages, other "
        "assistants or unrelated files. Your submitted game.mjs is intended for public release under MIT. "
        "Keep private paths and personal details out of it. Return a brief list of changes, checks run and "
        "relative paths of any guide material consulted. I handle user communication."
    )


def prepare(root):
    with (HERE / "dispatch.tsv").open(encoding="utf8") as f:
        tasks = list(csv.DictReader(f, delimiter="\t"))
    assert len(tasks) == 36 and len({r["item"] for r in tasks}) == 36
    install(root / "guide")
    work = root / "work"
    work.mkdir()
    prompts = root / "prompts"
    prompts.mkdir()
    for task in tasks:
        case, item = task["case"], task["item"]
        assert case in {a + b for a in "ABC" for b in "123"}
        assert item in {f"R{i:02}" for i in range(1, 37)}
        folder = work / item
        folder.mkdir()
        for name in PROJECT:
            data = (HERE / "cases" / case / name).read_bytes().replace(b"\r\n", b"\n")
            (folder / name).write_bytes(data)
        (prompts / (item + ".txt")).write_bytes(instruction(root, task).encode("utf8"))
    print("Prepared", len(tasks), "projects. Supply one prompt per fresh context in dispatch order.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("folder", type=Path)
    args = parser.parse_args()
    if not __debug__:
        raise SystemExit("Run without -O")
    prepare(args.folder.resolve())
