"""Rebuild this study's small tables and figures only on explicit request."""

import sys
from pathlib import Path

sys.dont_write_bytecode = True

from figure import chart
from measure import measurements, tsv
from plate import artwork, png

HERE = Path(__file__).resolve().parent


def rebuild():
    rows, records = measurements()
    files = {name+".tsv": tsv(name, data) for name, data in rows.items()}
    files["sight.svg"] = chart(records)
    dial = png(*artwork(records))
    for path, content in files.items():
        (HERE/path).write_text(content, encoding="utf-8", newline="\n")
    (HERE/"dial.png").write_bytes(dial)


if __name__ == "__main__":
    if sys.argv[1:] != ["--write"]:
        raise SystemExit("Use --write to replace these five tables and two illustrations.")
    rebuild()
