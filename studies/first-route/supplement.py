"""Prepare an anonymous reading order, retaining the original comparisons exactly."""

import argparse
import csv
import hashlib
from io import StringIO
from pathlib import Path

import pool

HERE = Path(__file__).resolve().parent


def extra(tasks):
    # Reuse the frozen two-query harness, changing only its inputs.
    split = []
    for row in tasks:
        first, second = row["terms"].split(" / ")
        split.append(dict(row, terms=first, question=second))
    fresh = pool.run(split)
    output = [("case", "query", "method", "rank", "source", "title", "test")]
    for row in tasks:
        uid = row["id"]
        for mode, label in zip(pool.SOURCES, ("left", "right"), strict=True):
            run = fresh[uid + "/" + mode]
            for method, keys in run["result"].items():
                if not keys:
                    output.append((uid, label, method, "0", "-", "-", "-"))
                for i, key in enumerate(keys, 1):
                    output.append((uid, label, method, str(i), key, *run["items"][key]))
    notes = pool.notes
    source = notes.read_notes()
    for row in tasks:
        tag, q, uid = row["edition"], row["terms"], row["id"]
        hits = notes.find(source, q, edition=tag)
        if not hits:
            hits = [r for r, terms in notes.partial(source, q, edition=tag)]
        if not hits:
            output.append((uid, "terms", "partial", "0", "-", "-", "-"))
        for i, r in enumerate(hits[:3], 1):
            output.append((uid, "terms", "partial", str(i), "note/" + r["id"],
                           *notes.translated(r, tag)[:2]))
    return pool.tsv(output)


def decode(text):
    return list(csv.DictReader(StringIO(text), delimiter="\t"))


def decks(items, additional):
    unique = {(r["case"], r["title"], r["test"]) for r in decode(items)}
    unique.update((r["case"], r["title"], r["test"]) for r in decode(additional)
                  if r["rank"] != "0")

    def key(row):
        return hashlib.sha256("\n".join(("orange-45", *row)).encode("utf8")).digest()

    ids = {row: f"R{i:03}" for i, row in enumerate(sorted(unique, key=key), 1)}
    return pool.tsv([("case", "item", "title", "test")] +
                    [(uid, code, title, test) for (uid, title, test), code in ids.items()])


def all_files(tasks):
    main = pool.files(tasks)
    main["extra.tsv"] = extra(tasks)
    main["deck.tsv"] = decks(main["items.tsv"], main["extra.tsv"])
    return main


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--record", action="store_true")
    args = parser.parse_args()
    outputs = all_files(pool.read(HERE / "questions.tsv"))
    for name, content in outputs.items():
        path = HERE / name
        if args.record:
            with path.open("x", encoding="utf-8", newline="\n") as stream:
                stream.write(content)
        elif content != path.read_text(encoding="utf-8"):
            raise SystemExit("Changed " + name)
        print(name, len(decode(content)), "rows")


if __name__ == "__main__":
    main()
