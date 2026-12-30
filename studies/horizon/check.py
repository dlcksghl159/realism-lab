"""Check the selection decisions and replay the published classification offline."""

from collections import Counter
import csv
import json
import re

from issues import SOURCES, TOPICS, query
from screen import (
    HERE,
    YEARS,
    VENUES,
    STREAMS,
    load,
    notes,
    order,
    profile,
    report,
    rules,
    signals,
    table,
)


def check(condition, message):
    if not condition:
        raise ValueError(message)


def verify_audit(groups):
    with (HERE / "audit.tsv").open(encoding="utf8") as f:
        sample = list(csv.DictReader(f, delimiter="\t"))
    expected = []
    for k in STREAMS:
        year = 0 if k == "Access" else 2026
        pool = sorted(groups[k, year], key=order)
        for hit in (True, False):
            expected.extend(
                (k, year, t["ids"][0], int(hit))
                for t in [r for r in pool if bool(r["signals"]) == hit][:8]
            )
    check(len(sample) == len(expected) == 96, "audit count")
    counts = Counter()
    for row, key in zip(sample, expected, strict=True):
        x = row["stream"], int(row["year"]), row["lead"], int(row["matched"])
        check(key == x and row["reason"].strip(), row)
        counts[key[-1], row["choice"]] += 1
    check(
        counts
        == {
            (1, "T"): 25,
            (1, "I"): 13,
            (1, "P"): 10,
            (0, "T"): 8,
            (0, "I"): 19,
            (0, "P"): 21,
        },
        "audit coding",
    )


def verify_queries(groups):
    receipts = json.loads((HERE / "queries.json").read_bytes())
    sites = json.loads((HERE / "indexes.json").read_bytes())
    check(len(receipts) == 48 and len(sites) == 24, "receipt count")
    for key, url in sites.items():
        check(key in receipts and url.startswith("https://"), key)
    for year in SOURCES:
        for topic in TOPICS:
            key = f"issue-{year}-{topic}.json"
            r = receipts[key]
            check(
                r["query"] == query(topic, year) and r["count"] == min(100, r["total"]),
                key,
            )
    for k, r in receipts.items():
        check(re.fullmatch("[0-9a-f]{64}", r["sha256"]) and r["count"] > 0, k)
    check(sum(r["count"] for r in receipts.values()) == 3592, "record count")
    for (stream, year), rows in groups.items():
        key = {
            "GDC": "gdc",
            "CEDEC": "jp",
            "PLAY": "pac",
            "I3D": "i3d",
            "Access": "GAG",
            "Godot": "issue-",
        }[stream]
        if year:
            key += str(year) if stream == "Godot" else str(year % 100)
        expected = sum(r["count"] for k, r in receipts.items() if k.startswith(key))
        check(expected == sum(len(t["ids"]) for t in rows), key)
        if stream != "Godot":
            check(len({i for r in rows for i in r["ids"]}) == expected, "repeated id")
        else:
            check(all(len(set(r["ids"])) == 1 for r in rows), "mixed issue group")


def main():
    rows = load(HERE / "labels.tsv")
    check(
        table(rows) == (HERE / "labels.tsv").read_text(encoding="utf8"), "label format"
    )
    p = rules()
    check(len(p) == 30 and len(rows) == 3142, "dimensions")
    check(sum(not r["signals"] for r in rows) == 1631, "unmatched")
    check(
        len({(r["stream"], r["year"], r["ids"][0]) for r in rows}) == len(rows),
        "duplicate leads",
    )
    for r in rows:
        check(r["signals"] == [k for k in p if k in r["signals"]], r["signals"])
        check(
            r["stream"] in STREAMS
            and (r["year"] in YEARS if r["stream"] != "Access" else r["year"] == 0),
            r["stream"],
        )
    groups, counts, support = profile(rows)
    verify_queries(groups)
    verify_audit(groups)
    check(
        [len(groups[k, y]) for k in VENUES for y in YEARS]
        == [540, 374, 159, 168, 24, 19, 39, 80, 839, 788],
        "stream sizes",
    )
    check(len(groups["Access", 0]) == 112, "access list")
    check(
        report(rows) == (HERE / "matrix.md").read_text(encoding="utf8"),
        "regenerate matrix",
    )
    check(
        "sprites" in signals("TileMapLayer", p) and "text" in signals("フォント", p),
        "writing systems",
    )
    check("lighting" in signals("SpotLight3D shadow", p), "rendering rule")
    local = Counter(t for _, hits in notes() for t in hits)
    outside = Counter(t for r in rows for t in r["signals"])

    def rank(c):
        return sorted(p, key=lambda t: (-c[t], t))[:6]

    check(
        rank(local) == ["lighting", "timing", "camera", "reach", "contact", "motion"],
        "shelf ranking",
    )
    check(
        rank(outside)
        == ["timing", "audio", "contact", "immersion", "lighting", "reach"],
        "outside ranking",
    )
    scarce = sorted((k for k in p if min(support[k]) >= 3), key=lambda t: (local[t], t))
    check(
        [(k, local[k]) for k in scarce[:4]]
        == [("immersion", 4), ("point", 5), ("check", 15), ("form", 17)],
        "shortlist",
    )
    check(
        support["group"] == [1, 1] and counts["CEDEC", 2026]["group"] == 3,
        "negative control",
    )
    check(sum(1 for r in rows if r["stream"] == "Godot") == 1627, "engine IDs")
    routes = ["access", "attention", "edges", "icons", "studios"]
    for k in routes:
        check(
            (HERE / k / "README.md").is_file() and (HERE / k / "check.py").is_file(),
            "missing case",
        )
    print(
        "3,592 rows, 3,142 headings, 96 audit decisions, 30 signals and five applications verified."
    )


if __name__ == "__main__":
    main()
