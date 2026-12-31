"""Optional comparison of the manual transcript with the text layer of PLOS Table S1."""
from __future__ import annotations

import argparse
import csv
import hashlib
import io
from pathlib import Path
import re


def from_pdf(path):
    from pypdf import PdfReader

    raw = path.read_bytes()
    if len(raw) != 124401 or hashlib.sha256(raw).hexdigest() != (
            "75d39e683649fc68b364dce646879d7c5b5ee998affe43a57d3819ee8af8e05f"):
        raise ValueError("Unexpected Table S1 file")
    pages = [page.extract_text() for page in PdfReader(io.BytesIO(raw)).pages]
    if len(pages) != 2:
        raise ValueError("Expected two pages")
    intro = " ".join(pages[0].split())
    tail = " ".join(pages[1].split())
    columns = ("PLD Action Emotion Model Perspective *Action Recognition Test "
               "*Gender Recognition Test **Biological Motion Recognition Test "
               "***Emotion Recognition Test 1 Walk")
    if columns not in intro or "***Sample of 32 participants" not in tail:
        raise ValueError("Check the header and sample note")
    result = {}
    for line in "\n".join(pages).splitlines():
        if not re.match(r"^\s*\d", line):
            continue
        pld, action, state, actor, view, _, _, _, emotion = line.split()
        number = int(pld)
        if number in result:
            raise ValueError(f"Repeated PLD {number}")
        result[number] = (actor, action, state, view, int(emotion))
    if set(result) != set(range(1, 73)):
        raise ValueError("Expected PLDs 1 to 72")
    return result


def from_tsv():
    result = {}
    with Path(__file__).with_name("s1.tsv").open(encoding="utf-8", newline="") as f:
        for row in csv.DictReader(f, delimiter="\t"):
            for offset, view in enumerate(("Front", "Medium", "Side")):
                number = int(row["first_pld"]) + offset
                if number in result:
                    raise ValueError(f"Duplicate PLD {number} in transcript")
                result[number] = (row["actor"], row["action"], row["state"],
                                  view, int(row[view.lower() + "_pct"]))
    return result


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("pdf", type=Path)
    reference = from_pdf(parser.parse_args().pdf)
    transcript = from_tsv()
    if reference != transcript:
        bad = sorted(k for k in reference.keys() | transcript.keys()
                     if reference.get(k) != transcript.get(k))
        raise ValueError(f"Mismatched PLDs {bad}")
    print("Verified the PDF identity, sample note and all 72 labelled emotion percentages.")
