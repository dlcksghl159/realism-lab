"""Read the assignment sheets only. Python 3.10 or newer."""
import csv
import sys
from pathlib import Path


def check(path):
    with path.open(encoding="utf-8", newline="") as file:
        choices = [row["primary"] for row in csv.DictReader(file, delimiter="\t")
                   if row["status"] == "matched"]
    if not all(choice in {"T", "G"} for choice in choices):
        raise ValueError(f"Unknown choice in {path}")
    # Only a different question can contribute a point over a fixed question.
    versus_type = choices.count("G")
    versus_symbols = choices.count("T")
    best = max(0, min(versus_type, versus_symbols) - 1)
    print(path.parent.name, "games", len(choices), "differ from always type", versus_type,
          "differ from always symbols", versus_symbols, "best joint lead after deletion", best)
    if best == 0:
        print("Cannot clear the deletion test even with ideal complete reports.")


if __name__ == "__main__":
    here = Path(__file__).resolve().parent
    paths = [Path(p) for p in sys.argv[1:]]
    for source in paths or [here.parent / "portable" / "choices.tsv", here / "choices.tsv"]:
        check(source)
