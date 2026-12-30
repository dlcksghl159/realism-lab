"""Measure a local copy of the old script on a known-item panel."""

import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
if __name__ == "__main__":
    sys.dont_write_bytecode = True
    sys.path.insert(0, str(HERE.parents[1] / "skills" / "realism-lab" / "scripts"))
    import notes

    rows = notes.read_notes()
    first = getattr(notes, "original", notes.find)
    data = (HERE / "needs.tsv").read_text(encoding="utf-8").splitlines()
    tags = data[0].split("\t")[2:]
    print("goal", "edition", "count", "rank", "first_four", sep="\t")
    for line in data[1:]:
        key, _, *terms = line.split("\t")
        for tag, q in zip(tags, terms, strict=True):
            matches = [r["id"] for r in first(rows, q)]
            rank = matches.index(key) + 1 if key in matches else "-"
            print(key, tag, len(matches), rank, ",".join(matches[:4]) or "-", sep="\t")
