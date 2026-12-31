"""Replay one site without network access, or verify its five annual files."""
import argparse
from collections import Counter
from datetime import date
from hashlib import sha256
import re

from archive import (CENTRES, DATA_HEADER, SOURCE_HEADER, STATIONS, TABLES,
                     address, extract, nearest, parse, pathname)
from comparison import get_fields, outputs
from strip import reproduce


def require(condition, message):
    if not condition:
        raise ValueError(message)


def structural_checks():
    """Exercise the extraction rules without introducing any extra field observations."""
    header = "#YY MM DD hh mm " + " ".join(str(c / 10000) for c in CENTRES)
    zero = " ".join(["0"] * 46)
    test = [header] + ["2023 01 01 " + t + " " + zero for t in
                       ("11 14", "11 15", "11 15", "12 45", "12 46")]
    times, status = parse("\n".join(test).encode("ascii"))
    keys = times["2023-01-01"]
    require(status == ("ok", 5, 0, 3, 2) and nearest(keys) == "11:15"
            and len(keys["11:15"]) == 2, "Window, tie or duplicate rule")
    require(parse(b"#YY MM DD hh mm .0200\n")[1][0] == "frequency", "Frequency guard")
    record = {key: zero for key in TABLES}
    record["swden"] = "1 " + zero[2:]
    record["swdir"] = record["swdir2"] = "!missing"
    require(get_fields(record, Counter())[2] is not None, "Zero radius")
    record["swr2"] = "!duplicate"
    require(get_fields(record, Counter())[2] is None, "Second moment dependency")
    record["swr1"] = "999 " + zero[2:]
    require(get_fields(record, Counter()) is None, "Positive-density missing radius")
    record["swr1"] = "0 999 " + zero[4:]
    require(get_fields(record, Counter()) is not None, "Zero-density exception")


def receipts(station, text):
    first, *lines = text.splitlines()
    require(first.split("\t") == list(SOURCE_HEADER), "Source header")
    result = {}
    for key, line in zip(TABLES, lines, strict=True):
        fields = dict(zip(SOURCE_HEADER, line.split("\t"), strict=True))
        require(fields["table"] == key, "Table order")
        date.fromisoformat(fields["retrieved_utc"])
        attempt = int(fields["attempt"])
        require(attempt in (1, 2, 3), "Retrieval attempt")
        require(fields["source"] == address(station, key)[int(attempt == 3)], "Source address")
        if fields["status"] == "download":
            require(fields["bytes"] == "0", "Absent file")
        else:
            for column in ("sha256", "payload_sha256"):
                require(re.fullmatch("[0-9a-f]{64}", fields[column]), "Source digest")
        # Recompressed downloads and new retrieval dates can share a payload.
        result[key] = tuple(fields[k] for k in SOURCE_HEADER[6:])
    return result


def validate(station, read_annual=False, fetch=False, write=False):
    if read_annual or fetch:
        sources, selected = extract(station, fetch)
    else:
        sources = pathname(station, "sources").read_text(encoding="utf-8")
        selected = pathname(station, "extract").read_text(encoding="utf-8")
    receipt = receipts(station, sources)
    require(selected.startswith("\t".join(DATA_HEADER) + "\n"), "Selection header")
    results = outputs(selected)
    files = {"sources": sources, "extract": selected, **results}
    for key, text in files.items():
        path = pathname(station, key)
        if write and not path.exists():
            path.write_text(text, encoding="utf-8", newline="\n")
        else:
            published = path.read_text(encoding="utf-8")
            if key == "sources":
                require(receipt == receipts(station, published), "Source payload changed")
            else:
                require(text == published, "Mismatch in " + path.name)
    print(station, "selected SHA256", sha256(selected.encode("utf-8")).hexdigest())
    for row in results["counts"].splitlines():
        if row.split("\t")[0] in ("measure", "scheduled", "fixed_clear", "fixed_reversal",
                                 "one_error", "two_error", "two_exact_flip", "both_clear",
                                 "camera_gained", "camera_lost", "split_site_rule", "camera_site_rule"):
            print(row)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("station", choices=STATIONS, nargs="?", default="41002")
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--annual", action="store_true", help="re-extract the local annual files")
    mode.add_argument("--fetch", action="store_true", help="get missing annual files for this site")
    parser.add_argument("--write", action="store_true", help="save missing tables, never overwrite")
    args = parser.parse_args()
    structural_checks()
    reproduce(refine=True)
    validate(args.station, args.annual, args.fetch, args.write)


if __name__ == "__main__":
    main()
