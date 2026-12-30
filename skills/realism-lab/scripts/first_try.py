"""Read one anonymous panel of opportunity counts. Python 3.10+, standard library."""

import argparse
import csv
from dataclasses import dataclass
from fractions import Fraction
from pathlib import Path
import re
from typing import Iterable


HEADER = ["history", "parcel", "assigned", "accepted", "late", "silent", "unknown"]
HISTORIES = ("A", "B", "AA", "BB", "AB", "BA")
PARCELS = ("match", "other")
PAIRS = (("First", "A", "B"), ("Repeat", "AA", "BB"), ("Switch", "BA", "AB"))


@dataclass(frozen=True)
class Counts:
    assigned: int
    accepted: int
    late: int
    silent: int
    unknown: int

    def __post_init__(self):
        parts = (self.accepted, self.late, self.silent, self.unknown)
        if any(type(x) is not int or x < 0 for x in (*parts, self.assigned)):
            raise ValueError("Expected nonnegative whole counts")
        if self.assigned != sum(parts):
            raise ValueError("Outcome counts must sum to assigned")

    def bounds(self) -> tuple[Fraction, Fraction]:
        if not self.assigned:
            raise ValueError("No assigned opportunities")
        return (
            Fraction(self.accepted, self.assigned),
            Fraction(self.accepted + self.unknown, self.assigned),
        )


def difference(a: Counts, b: Counts) -> tuple[Fraction, Fraction]:
    """Possible B minus A rates over all binary completions. No sampling model."""
    a0, a1 = a.bounds()
    b0, b1 = b.bounds()
    return b0 - a1, b1 - a0


def parse(lines: Iterable[str]) -> dict[tuple[str, str], Counts]:
    table = csv.reader(lines, delimiter="\t", quoting=csv.QUOTE_NONE)
    if next(table, None) != HEADER:
        raise ValueError("Keep the header from first_try.tsv")
    result = {}
    for row in table:
        if len(row) != len(HEADER):
            raise ValueError(f"Line {table.line_num} needs {len(HEADER)} fields")
        history, parcel, *parts = row
        if history not in HISTORIES or parcel not in PARCELS:
            raise ValueError(f"Unknown history or parcel on line {table.line_num}")
        if (history, parcel) in result:
            raise ValueError(f"Repeated history and parcel on line {table.line_num}")
        if not all(re.fullmatch(r"[0-9]+", x) for x in parts):
            raise ValueError(f"Expected integer counts on line {table.line_num}")
        try:
            result[history, parcel] = Counts(*map(int, parts))
        except ValueError as exc:
            raise ValueError(f"Line {table.line_num} — {exc}") from exc
    if len(result) != len(HISTORIES) * len(PARCELS):
        raise ValueError("Keep every row of first_try.tsv, including unused rows of zeros")
    for first in ("A", "B"):
        starts = sum(result[first, p].assigned for p in PARCELS)
        returns = sum(result[first + v, p].assigned for v in ("A", "B") for p in PARCELS)
        if returns > starts:
            raise ValueError(f"More follow-ups than first opportunities for {first}")
    return result


def rate(c: Counts) -> str:
    if not c.assigned:
        return "no assignments"
    top = f"{c.accepted}..{c.accepted + c.unknown}" if c.unknown else str(c.accepted)
    return f"{top}/{c.assigned}"


def compare(table: dict[tuple[str, str], Counts]) -> str:
    lines = [
        "Accepted / assigned. On other parcels an acceptance is an error.",
        "Ranges cover unknown outcomes only. They do not measure sampling uncertainty.",
    ]
    for label, ah, bh in PAIRS:
        for p in PARCELS:
            a, b = table[ah, p], table[bh, p]
            diff = "no comparison"
            if a.assigned and b.assigned:
                lo, hi = difference(a, b)
                diff = str(lo) if lo == hi else f"[{lo}, {hi}]"
            lines.append(
                f"{label:6}  {p}  {ah} {rate(a)}  {bh} {rate(b)}  {bh} minus {ah} {diff}"
            )
    return "\n".join(lines)


def main():
    parser = argparse.ArgumentParser(description="Compare one panel of anonymous counts.")
    parser.add_argument("file", type=Path, help="Filled copy of first_try.tsv")
    args = parser.parse_args()
    try:
        with args.file.open(encoding="utf-8-sig", newline="") as stream:
            print(compare(parse(stream)))
    except (ValueError, OSError, csv.Error) as exc:
        parser.error(str(exc))


if __name__ == "__main__":
    main()
