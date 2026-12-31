"""Construct isolated reader inputs from frozen choices. No network or model calls."""
import csv
import json
from pathlib import Path

BASE = Path(__file__).resolve().parent
OUT = BASE.parents[1] / ".local" / "borrow" / "decision"
SLOTS = {"cedar": "ja-q", "moss": "ko-p", "iris": "ko-b",
         "sun": "ja-b", "finch": "ja-p", "stone": "ko-q"}
CELLS = ("AX", "AY", "BX", "BY")


def read(name):
    return json.loads((BASE / name).read_text(encoding="utf8"))


def table(name):
    with (BASE / name).open(encoding="utf8") as f:
        return list(csv.DictReader(f, delimiter="\t"))


def put(name, rows):
    OUT.mkdir(exist_ok=True, parents=True)
    path = OUT / (name + ".json")
    data = json.dumps(rows, ensure_ascii=False, indent=2) + "\n"
    if path.exists():
        if path.read_text(encoding="utf8") != data:
            raise ValueError(f"Packet changed for {name}")
    else:
        path.write_bytes(data.encode("utf8"))


def selected():
    saved = read("matches.json")["presentations"]
    pages = {}
    for group, batches in saved.items():
        votes = table(f"selections/{group}.tsv")
        if [v["id"] for v in votes] != list(batches):
            raise ValueError(f"Unexpected vote order in {group}")
        out = {}
        for row in votes:
            value = row["choice"]
            items = batches[row["id"]]
            if value == "-":
                continue
            match = [p["item"] for p in items if p["id"] == value]
            if len(match) == 1:
                out[row["id"]] = match[0]
            else:
                print(group, row["id"], "invalid, passage withheld")
        pages[group] = out
    return pages


def cards():
    pages = selected()
    for name, group in SLOTS.items():
        rows = table(f"cards/{group[:2]}.tsv")
        count = 0
        for row in rows:
            s = pages.get(group, {}).get(row["id"])
            if s is not None:
                row["passage"] = s["display"]
                count += 1
        put(name, rows)
        print(name, len(rows), "cards,", count, "passages")


if __name__ == "__main__":
    cards()
