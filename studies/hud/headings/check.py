"""Recheck the measured line breaks and integrity of the nine short examples."""

from collections import Counter
import csv
from pathlib import Path
import struct


HERE = Path(__file__).resolve().parent
LABEL = {"long": "Forschungsnotizen.", "short": "Feldnotizen.", "break": "Feldnotizen."}
RUNTIMES = {"chromium": "145.0.7632.6", "firefox": "146.0.1", "webkit": "26.0"}


def validate():
    counts, mismatches, splits = Counter(), Counter(), Counter()
    keys = set()
    widths = set()
    for name, version in RUNTIMES.items():
        with (HERE / (name + ".tsv")).open(encoding="utf8") as source:
            for row in csv.DictReader(source, delimiter="\t"):
                kind, a, b = row["case"], row["lines"], row["union"]
                w, scale = int(row["width"]), int(row["font"])
                key = name, w, scale, kind
                assert key not in keys
                keys.add(key)
                widths.add(w)
                assert (name, version) == (row["browser"], row["version"])
                assert a.replace("|", "") == b.replace("|", "") == LABEL[kind]
                assert scale in (100, 200) and int(row["spill"]) == 0
                if kind == "break":
                    assert a in ("Feldnotizen.", "Feld|notizen.")
                counts[kind] += len(a.split("|")[-1]) < 3
                splits[kind] += "|" in a
                mismatches[name, kind] += a != b
                if (w, scale) == (320, 200):
                    blob = (HERE / (name + "-" + kind + ".png")).read_bytes()
                    assert blob.startswith(b"\x89PNG\r\n\x1a\n")
                    px, py = struct.unpack(">II", blob[16:24])
                    assert px == 288 and abs(py - 72.864 * len(a.split("|"))) < 4
    assert len(keys) == 468 and len(widths) == 26
    assert [counts[t] for t in LABEL] == [45, 24, 0]
    assert [splits[t] for t in LABEL] == [108, 39, 39]
    assert [mismatches[n, "break"] for n in RUNTIMES] == [13, 0, 13]
    print("Verified 468 heading layouts and nine captures")


if __name__ == "__main__":
    validate()
