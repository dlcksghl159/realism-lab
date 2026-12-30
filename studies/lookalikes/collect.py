"""After reviewing the scripts, retain the exact changes as non-overlapping line replacements."""

import argparse
import csv
import difflib
import hashlib
import json
from pathlib import Path
import subprocess

HERE = Path(__file__).resolve().parent


def text(path):
    return path.read_bytes().decode("utf8").replace("\r\n", "\n")


def collect(root, folder):
    # Generate an independent, pristine copy for comparison.
    subprocess.run(["node", str(HERE / "setup.mjs"), str(root), "--check"], check=True)
    subprocess.run(["node", str(HERE / "setup.mjs"), str(folder)], check=True)
    with (HERE / "dispatch.tsv").open(encoding="utf8") as f:
        queue = list(csv.DictReader(f, delimiter="\t"))
    saved = {}
    for job in queue:
        item = job["item"]
        path = Path("work", item, "game.js")
        before = text(folder / path).split("\n")
        result = text(root / path)
        after = result.split("\n")
        edits = [
            [i, j, after[a:b]]
            for op, i, j, a, b in difflib.SequenceMatcher(None, before, after, autojunk=False).get_opcodes()
            if op != "equal"
        ]
        test = before[:]
        for i, j, new in reversed(edits):
            test[i:j] = new
        if test != after:
            raise ValueError(item)
        saved[item] = {"sha256": hashlib.sha256(result.encode()).hexdigest(), "changes": edits}
    data = json.dumps(saved, ensure_ascii=False, indent=2)
    with (HERE / "submissions.json").open("x", newline="\n", encoding="utf8") as f:
        f.write(data + "\n")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("work", type=Path)
    parser.add_argument("pristine", type=Path)
    args = parser.parse_args()
    collect(args.work.resolve(), args.pristine.resolve())
