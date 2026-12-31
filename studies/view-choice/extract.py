"""Read only the indicators sheet of the pinned public DEMOS summary workbook.

Data by Mingming Zhang et al., https://osf.io/83fst/, CC BY 4.0.
See method.md for the changes made to the table and full credit.
"""
from __future__ import annotations

import argparse
import hashlib
import io
from pathlib import Path
import re
from xml.etree import ElementTree as ET
from zipfile import ZipFile

HERE = Path(__file__).resolve().parent
SOURCE_SHA256 = "6a23fb5ac1457dd0f01e01b8c729ece91174cb892438165fcfa69e5620cf34e1"
NS = "{http://schemas.openxmlformats.org/spreadsheetml/2006/main}"
FIELDS = ("filename actor_ID actor_gender view emotion scenario_ID version "
          "accuracy_mean intensity_mean subj_move_mean obj_move_mean").split()
HEADER = ("take", "actor", "emotion", "view", *FIELDS[7:])
CODES = {"Happiness": "H", "Sadness": "SA", "Anger": "A",
         "Fear": "F", "Disgust": "D", "Neutral": "N"}


def record(cells):
    name, actor, _, view, emotion, scene, repeat, *means = cells
    if (not re.fullmatch("[FM][0-9]{2}", actor) or emotion not in CODES
            or not re.fullmatch("[0-5]", scene) or not re.fullmatch("[1-9][0-9]*", repeat)
            or view not in ("0", "45", "90")):
        raise ValueError(f"Unknown recording code in {name}")
    take = f"{actor}{CODES[emotion]}{scene}V{repeat}"
    if name != f"{take}_{view}.mp4":
        raise ValueError(f"Name disagrees with recording key in {name}")
    return (take, actor, emotion, view, *means)


def extract(raw):
    if len(raw) != 185827 or hashlib.sha256(raw).hexdigest() != SOURCE_SHA256:
        raise ValueError("Expected the DEMOS_data.xlsx version in search.md")
    with ZipFile(io.BytesIO(raw)) as book:
        workbook = ET.fromstring(book.read("xl/workbook.xml"))
        if [s.get("name") for s in workbook.iter(NS + "sheet")] != ["indicators"]:
            raise ValueError("Expected only the indicators sheet")
        strings = ["".join(s.itertext()) for s in
                   ET.fromstring(book.read("xl/sharedStrings.xml")).iter(NS + "si")]
        sheet = ET.fromstring(book.read("xl/worksheets/sheet1.xml"))
    rows = sheet.find(NS + "sheetData").findall(NS + "row")
    if len(rows) != 2666 or sheet.find(".//" + NS + "f") is not None:
        raise ValueError("Unexpected row count or formula")
    out = []
    for n, row in enumerate(rows[1:], 2):  # row 1 explains the numbering
        cells = []
        for cell in row.findall(NS + "c"):
            ref = cell.get("r")
            if ref != f"{chr(65 + len(cells))}{n}":
                raise ValueError(f"Missing or misplaced cell near {ref}")
            value = cell.findtext(NS + "v")
            if not value or cell.get("t", "n") not in ("s", "n"):
                raise ValueError(f"Empty cell or unknown type at {ref}")
            cells.append(strings[int(value)] if cell.get("t") == "s" else value)
        if len(cells) != len(FIELDS) or (n == 2 and cells != FIELDS):
            raise ValueError(f"Unexpected columns at row {n}")
        if n > 2:
            out.append(record(cells))
    # Keep source numeric strings, including their last decimal places.
    return "".join("\t".join(row) + "\n" for row in [HEADER, *sorted(out)])


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("workbook", type=Path)
    parser.add_argument("--write", action="store_true", help="regenerate ratings.tsv")
    args = parser.parse_args()
    text = extract(args.workbook.read_bytes())
    table = HERE / "ratings.tsv"
    if args.write:
        table.write_text(text, encoding="utf-8", newline="\n")
    elif table.read_text(encoding="utf-8") != text:
        raise SystemExit("Source and ratings.tsv differ")
    print(f"Verified {len(text.splitlines()) - 1} DEMOS summary rows from version 1.")
