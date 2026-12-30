"""A heading screen. Run on a local cache to produce labels without redistributing titles."""

from argparse import ArgumentParser
from collections import Counter
import csv
from hashlib import sha256
import json
from pathlib import Path
import re
import unicodedata

HERE = Path(__file__).resolve().parent
NOTES = HERE.parents[1] / "docs/notebook.json"
VENUES = ("GDC", "CEDEC", "I3D", "PLAY", "Godot")
STREAMS = (*VENUES, "Access")
YEARS = (2025, 2026)


def rules():
    lines = (HERE / "signals.tsv").read_text("utf8").splitlines()[1:]
    return {
        key: (name, re.compile(pattern))
        for key, name, pattern in (r.split("\t") for r in lines)
    }


def signals(text, patterns):
    base = unicodedata.normalize("NFKC", text)
    words = re.sub(r"([a-z])([A-Z])", r"\1 \2", base.replace("_", " "))
    haystack = (base + "\n" + words).casefold()
    return [k for k, (_, p) in patterns.items() if p.search(haystack)]


def order(r):
    raw = "|".join(["lab-1", r["stream"], str(r["year"]), min(r["ids"])])
    return sha256(raw.encode("utf8")).hexdigest()


def table(rows):
    header = "stream\tyear\tids\tsignals"
    return (
        header
        + "\n"
        + "".join(
            "\t".join(
                (
                    r["stream"],
                    str(r["year"]),
                    ",".join(r["ids"]),
                    ",".join(r["signals"]) or "-",
                )
            )
            + "\n"
            for r in rows
        )
    )


def load(path):
    with path.open(encoding="utf8") as f:
        return [
            dict(
                stream=r["stream"],
                year=int(r["year"]),
                ids=r["ids"].split(","),
                signals=[] if r["signals"] == "-" else r["signals"].split(","),
            )
            for r in csv.DictReader(f, delimiter="\t")
        ]


def classify(rows):
    p = rules()
    result = []
    for row in rows:
        result.append(
            dict(
                stream=row["stream"],
                year=row["year"],
                ids=sorted(row["ids"]),
                signals=signals(row["title"], p),
            )
        )
    return sorted(result, key=lambda r: (r["stream"], r["year"], order(r)))


def notes():
    p = rules()
    data = json.loads(NOTES.read_bytes())
    return [
        (n["id"], signals(" ".join([n["tag"], n["en"], n.get("keywords", "")]), p))
        for n in data
    ]


def profile(rows):
    counts = {}
    groups = {}
    for r in rows:
        groups.setdefault((r["stream"], r["year"]), []).append(r)
    for (key, y), group in groups.items():
        counts[(key, y)] = Counter(t for r in group for t in r["signals"])
    support = {
        t: [sum(counts[k, y][t] > 0 for k in VENUES) for y in YEARS] for t in rules()
    }
    return groups, counts, support


def report(rows):
    groups, counts, support = profile(rows)
    local = notes()
    count = Counter(t for _, sig in local for t in sig)
    lines = [
        "# Signals in the indexes",
        "",
        "Each cell in a dated column shows **2025 / 2026**. Each count represents a matching heading within one stream after grouping. Access counts distinct guidance links. The shelf uses longer text and keywords from our own exercises. The last column gives the number of dated streams with a match out of five in each year.",
        "",
        "**Use a row to find leads.** A zero can mean different wording. One heading may match many rows. Neither a term count nor its change measures how common a problem is or whether a technique works. [Sampling](design.md) · [Search rules](signals.tsv) · [Inspect the decisions](README.md)",
        "",
        "| Index | Records seen | Grouped entries | No match |",
        "| --- | ---: | ---: | ---: |",
    ]
    for stream in STREAMS:
        for year in YEARS if stream in VENUES else (0,):
            g = groups[stream, year]
            lines.append(
                f"| {stream} {year or 'list'} | {sum(len(r['ids']) for r in g)} | {len(g)} | {sum(not r['signals'] for r in g)} |"
            )
    n = sum(len(r["ids"]) for r in rows)
    lines.extend(
        [
            f"| **All outside indexes** | **{n:,}** | **{len(rows):,}** | **{sum(not r['signals'] for r in rows):,}** |",
            "",
            "| Heading signal | GDC | CEDEC | I3D | CHI PLAY | Godot | Access | Shelf | Streams |",
            "| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |",
        ]
    )
    for t, (label, _) in rules().items():
        cells = [" / ".join(str(counts[k, y][t]) for y in YEARS) for k in VENUES]
        cells += [
            str(counts["Access", 0][t]),
            str(count[t]),
            " / ".join(map(str, support[t])),
        ]
        lines.append("| " + " | ".join([label, *cells]) + " |")
    lines += [
        "",
        "## What changes if one stream disappears?",
        "",
        "For each source, drop it once and count the terms that lose all their dated hits in that year. This checks dependence on one source. It gives no uncertainty interval and the terms themselves were informed by 2025.",
        "",
        "| Omitted | 2025 | 2026 |",
        "| --- | --- | --- |",
    ]
    for k in VENUES:
        cells = []
        for i, y in enumerate(YEARS):
            lost = [
                name
                for t, (name, _) in rules().items()
                if counts[k, y][t] and support[t][i] == 1
            ]
            cells.append(", ".join(lost) if lost else "—")
        lines.append("| " + " | ".join([k, *cells]) + " |")
    lines += ["", "## The zero column", ""]
    for i, y in enumerate(YEARS):
        lost = [name for t, (name, _) in rules().items() if not support[t][i]]
        lines.append(
            f"- {y} with no dated matches — "
            + (", ".join(lost) if lost else "every term matched at least once")
            + "."
        )
    lines += [
        "",
        f"Of {len(local):,} project exercises, {sum(not s for _, s in local):,} matched no terms. Search a synonym and read the related project guides before drawing conclusions.",
        "",
        "[Grouped labels and source IDs](labels.tsv) · [Input receipts](queries.json) · [Read the study](README.md)",
    ]
    return "\n".join(lines) + "\n"


def main():
    p = ArgumentParser(description=__doc__)
    p.add_argument("cache", type=Path)
    p.add_argument("output", type=Path)
    a = p.parse_args()
    rows = classify(json.loads((a.cache / "headings.json").read_bytes()))
    a.output.mkdir(parents=True, exist_ok=True)
    for k, data in [("labels.tsv", table(rows)), ("matrix.md", report(rows))]:
        (a.output / k).write_bytes(data.encode("utf8"))
    dest = a.output / "queries.json"
    if dest.resolve() != (a.cache / "queries.json").resolve():
        dest.write_bytes((a.cache / "queries.json").read_bytes())


if __name__ == "__main__":
    main()
