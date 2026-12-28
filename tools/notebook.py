"""Pack the public notebook for offline lookup inside the installed skill."""

import argparse
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
INPUT = ROOT / "docs" / "notebook.json"
OUTPUT = ROOT / "skills" / "realism-lab" / "references" / "field-notes.jsonl"


def packed():
    notes = json.loads(INPUT.read_bytes())
    return "".join(
        json.dumps(note, ensure_ascii=False, separators=(",", ":")) + "\n" for note in notes
    )


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    data = packed()
    if parser.parse_args().check:
        if OUTPUT.read_text(encoding="utf8") != data:
            raise SystemExit("Notebook mismatch. Run python tools/notebook.py")
    else:
        OUTPUT.write_bytes(data.encode())
    print(f"{data.count(chr(10))} notes in {OUTPUT.relative_to(ROOT)}")
