"""Replay installed rankings alongside the recorded browser orders. No network or data packages."""

import csv
from hashlib import sha256
from pathlib import Path
import re
import sys

HERE = Path(__file__).resolve().parent
BASE = HERE.parents[1] / "skills" / "realism-lab"
sys.path.insert(0, str(BASE / "scripts"))
import notes


def require(condition, label):
    if not condition:
        raise ValueError(label)


def table(filename):
    lines = (HERE / filename).read_text(encoding="utf8").splitlines()
    return list(csv.reader(lines, delimiter="\t"))


def verify_locks():
    count = 0
    for name in ("decision.md", "choice.md"):
        locks = re.findall(
            r"^([\w.-]+)\s+([a-f0-9]{16})$", (HERE / name).read_text(encoding="utf8"), re.M
        )
        for file, expected in locks:
            path = (BASE / "references" if file == "phrases.tsv" else HERE) / file
            digest = sha256(path.read_bytes().replace(b"\r\n", b"\n")).hexdigest()
            require(digest.startswith(expected), file)
            count += 1
    blind = (HERE / "queries.tsv").read_bytes().replace(b"\r\n", b"\n")
    require(count == 11 and sha256(blind).hexdigest().startswith("615956907b8a9b98"), count)


def rank(ids, key):
    return str(ids.index(key) + 1) if key in ids else "-"


def four(ids):
    return ",".join(ids[:4]) or "-"


def main():
    verify_locks()
    rows = notes.read_notes()

    def first(q, tag):
        return [r["id"] for r in notes.find(rows, q, edition=tag)]

    def extra(q, tag):
        return [r["id"] for r, words in notes.partial(rows, q, edition=tag) if words]

    old = table("installed.tsv")[1:]
    tags = notes.EDITIONS[1:]
    for panel, orders, count in [("needs", "orders", 70), ("other-words", "reserve", 10)]:
        header, *tasks = table(panel + ".tsv")
        require(tuple(header[2:]) == tags, header)
        measured = table(orders + ".tsv")[1:]
        hit = 0
        for i, (goal, _, *questions) in enumerate(tasks):
            for j, (tag, q) in enumerate(zip(tags, questions, strict=True)):
                slot = len(tags) * i + j
                if panel == "needs":
                    prior = [r["id"] for r in notes.original(rows, q)]
                    require(old[slot] == [goal, tag, str(len(prior)), rank(prior, goal), four(prior)], q)
                ids = first(q, tag)
                m = measured[slot]
                require((m[0], m[1], m[4], m[6], m[8]) == (goal, tag, rank(ids, goal), four(ids), q), m)
                hit += goal in ids[:4]
        require(len(measured) == 80 and hit == count, (orders, hit))

    attempts = table("fragments.tsv")[1:]
    empty = recovered = stray = 0
    for key, tag, q, raw, _, rare, *_ in attempts:
        require(raw == four(first(q, tag)), q)
        ids = extra(q, tag) if raw == "-" else []
        require(rare == four(ids), (q, rare, ids))
        recovered += key in ids
        empty += key != "-" and raw == "-"
        stray += key == "-" and bool(ids)
    require((len(attempts), empty, recovered, stray) == (112, 64, 25, 29), "Second decision")

    report = []
    for key, symptom, concept, _ in table("queries.tsv")[1:]:
        for label, q in (("symptom", symptom), ("concept", concept)):
            ids = first(q, "ko")
            loose = [] if ids else extra(q, "ko")
            report.append([key, label, four(ids), four(loose), rank(ids, key), rank(loose, key)])
    require(report == table("korean.tsv")[1:] and len(report) == 24, "Independent wording")
    hits = [(row[1], row[-1]) for row in report if row[-1] != "-"]
    require(len(hits) == 8 and sum(a == "symptom" for a, _ in hits) == 3, hits)
    print("80 original terms · 80 other wordings · 32 controls · 24 independent prompts")


if __name__ == "__main__":
    main()
