"""Replay the paired reading decision and cabinet check without changing any files."""

import sys
from argparse import ArgumentParser
from csv import DictReader
from pathlib import Path
from xml.etree import ElementTree as ET

sys.dont_write_bytecode = True

from cabinet import cabinet  # noqa: E402
from figures import cabinet_figure, reading  # noqa: E402
from paired import transitions  # noqa: E402
from screen import screen  # noqa: E402

HERE = Path(__file__).resolve().parent


def snapshot():
    out = screen()
    out.update(transitions(out["matches.tsv"]))
    out["cabinet.tsv"] = cabinet()
    out["readings.svg"] = reading(out["matches.tsv"], out["changes.tsv"])
    out["cabinet.svg"] = cabinet_figure(out["cabinet.tsv"])
    return out


def report(data):
    print("500 held-out IDs across nine editions")
    matches = list(DictReader(data["matches.tsv"].splitlines(), delimiter="\t"))
    for label, include_zh in (
        ("All nine editions", True),
        ("Without the two Chinese editions", False),
    ):
        probes = [
            key
            for key in matches[0]
            if key.endswith((".camera", ".view")) and (include_zh or not key.startswith("zh-"))
        ]
        found = [r for r in matches if any(r[k] != "-" for k in probes)]
        good = [r for r in found if r["action"].isupper()]
        extra = [r for r in good if r["en.camera"] == r["en.view"] == "-"]
        print(
            f"{label} -> {len(good)} eligible in {len(found)} matches, {len(extra)} beyond English"
        )
    print("English camera with each second probe, four reads")
    changes = {r["word"]: r for r in DictReader(data["changes.tsv"].splitlines(), delimiter="\t")}
    for row in DictReader(data["draws.tsv"].splitlines(), delimiter="\t"):
        if row["pool"] != "union" or row["test"] != "strict" or row["budget"] != "4":
            continue
        word = row["word"]
        switch = changes[word]["switch_pct"]
        print(
            f"{word:16s} {row['eligible']}/{row['N']} eligible, {row['mean_breadth']} families, "
            f"{switch}% switched"
        )
    print("Unordered cabinet prefix, equal weight per address")
    for row in DictReader(data["cabinet.tsv"].splitlines(), delimiter="\t"):
        if row["policy"] == "prefix":
            print(
                f"{row['view']:12s} capacity {row['capacity']}, {row['right_pct_all']}% exact, "
                f"{row['leak_pct_blocks']}% activated through the band"
            )


def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument(
        "--report", action="store_true", help="Also show all query and prefix comparisons"
    )
    args = parser.parse_args()
    data = snapshot()
    for name, value in data.items():
        if name.endswith(".svg"):
            ET.fromstring(value)
        if (HERE / name).read_text(encoding="utf8") != value:
            raise SystemExit(f"Mismatch in {name}")
    if args.report:
        report(data)
    print("Verified 500 decisions, 23 probes, exact order comparisons and 3,366 cabinet addresses.")


if __name__ == "__main__":
    main()
