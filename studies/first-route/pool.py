"""Group the results while keeping the method and position out of the review packets."""

import argparse
import csv
import hashlib
import json
from pathlib import Path
import subprocess
import sys

HERE = Path(__file__).resolve().parent
SKILL = HERE.parents[1] / "skills" / "realism-lab"
sys.path.insert(0, str(SKILL / "scripts"))
import notes

SEED = "saffron-19"
METHODS = ("notes", "prompts", "candidate", "without")
SOURCES = ("terms", "question")


def read(path):
    with path.open(encoding="utf-8-sig", newline="") as stream:
        return list(csv.DictReader(stream, delimiter="\t"))


def tsv(rows):
    lines = []
    for row in rows:
        if not all(isinstance(v, str) and not any(c in v for c in "\n\r\t") for v in row):
            raise ValueError(row)
        lines.append("\t".join(row))
    return "\n".join(lines) + "\n"


def run(questions):
    rows = notes.read_notes()
    payload = []
    for q in questions:
        for mode in SOURCES:
            s = q[mode]
            tag = q["edition"]
            matches = notes.find(rows, s, edition=tag)
            payload.append(dict(id=q["id"], edition=tag, query=s, mode=mode,
                                notes=["note/" + m["id"] for m in matches[:3]]))
    job = subprocess.run(["node", str(HERE / "rank.mjs")], input=json.dumps(payload),
                         capture_output=True, encoding="utf-8", cwd=HERE)
    if job.returncode:
        raise RuntimeError(job.stderr[:500])
    return json.loads(job.stdout)


def ordered(uid, items):
    def digest(item):
        return hashlib.sha256("\n".join((SEED, uid, *item)).encode("utf-8")).digest()

    return sorted(items, key=digest)


def pack(questions, output):
    assignments = [("case", "item", "title", "test")]
    answers = [("case", "query", "method", "rank", "item", "source")]
    for q in questions:
        uid = q["id"]
        runs = [(k, output[uid + "/" + k]) for k in SOURCES]
        items = {tuple(pair) for _, run in runs for pair in run["items"].values()}
        names = {pair: f"{uid}-{i:02d}" for i, pair in enumerate(ordered(uid, items), 1)}
        assignments.extend((uid, name, *pair) for pair, name in names.items())
        for k, run in runs:
            for method in METHODS:
                keys = run["result"][method]
                if not keys:
                    answers.append((uid, k, method, "0", "-", "-"))
                for rank, dest in enumerate(keys, 1):
                    name = names[tuple(run["items"][dest])]
                    answers.append((uid, k, method, str(rank), name, dest))
    return {"items.tsv": tsv(assignments), "runs.tsv": tsv(answers)}


def files(tasks):
    return pack(tasks, run(tasks))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--practice", action="store_true")
    parser.add_argument("--record", type=Path, help="Write only to an empty directory")
    args = parser.parse_args()
    inputs = HERE / ("../doors/probes.tsv" if args.practice else "questions.tsv")
    if not inputs.exists():
        raise SystemExit("Use --practice for the development set.")
    tasks = read(inputs)
    artifacts = files(tasks)
    if args.record:
        args.record.mkdir(parents=True, exist_ok=True)
        if any(args.record.iterdir()):
            raise SystemExit("Use an empty output directory")
        for name, text in artifacts.items():
            with (args.record / name).open("x", encoding="utf-8", newline="\n") as stream:
                stream.write(text)
    else:
        folder = HERE / "practice" if args.practice else HERE
        for name, text in artifacts.items():
            if (folder / name).read_text(encoding="utf-8") != text:
                raise SystemExit("Changed " + name)
    print(len(tasks), "questions and", len(artifacts["items.tsv"].splitlines()) - 1, "distinct judgments")


if __name__ == "__main__":
    main()
