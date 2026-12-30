"""Count recipe recoveries and ambiguous captions. Python 3.10+. MIT."""

import csv
from itertools import product
from pathlib import Path
import sys


ROOT = Path(__file__).resolve().parent


def inks():
    with (ROOT / "catalog.tsv").open(encoding="utf-8") as file:
        records = list(csv.DictReader(file, delimiter="\t"))
    return tuple([r for r in records if r["part"] == p] for p in ("skin", "hair"))


def make_receipt(rows, index, mode):
    if mode == "position":
        return index + 1
    return rows[index][mode]


def available(rows, receipt, mode):
    if mode == "position":
        return [rows[receipt - 1]]
    return [row for row in rows if row[mode] == receipt]


def trials():
    yield "order receipt skin hair recovered_skin recovered_hair candidates exact broad".split()
    skin, hair = inks()
    for tag in ("fixed", "sorted"):
        def arrange(rows):
            return rows if tag == "fixed" else sorted(rows, key=lambda row: row["code"])
        ss, hh = arrange(skin), arrange(hair)
        for mode in ("position", "caption", "code"):
            for i, j in product(range(len(skin)), range(len(hair))):
                ls = available(ss, make_receipt(skin, i, mode), mode)
                lh = available(hh, make_receipt(hair, j, mode), mode)
                exact = ls[0] == skin[i] and lh[0] == hair[j]
                broad = ls[0]["family"] == "purple" and lh[0]["family"] == "black"
                wanted = skin[i]["family"] == "purple" and hair[j]["family"] == "black"
                yield (tag, mode, skin[i]["code"], hair[j]["code"],
                       ls[0]["code"], lh[0]["code"], len(ls) * len(lh),
                       int(exact), int(broad) if wanted else "-")


def tsv(table):
    return "".join("\t".join(str(v) for v in row) + "\n" for row in table)


def summary(rows):
    yield "order receipt cases unambiguous exact broad_cases broad_success".split()
    for tag in ("fixed", "sorted"):
        for mode in ("position", "caption", "code"):
            selected = [r for r in rows if r[:2] == (tag, mode)]
            broad = [r[-1] for r in selected if r[-1] != "-"]
            yield (tag, mode, len(selected), sum(r[-3] == 1 for r in selected),
                   sum(r[-2] for r in selected), len(broad), sum(broad))


def readings():
    yield "visible allowed_pairs certified_pairs certified_exact_by_text".split()
    skin, hair = inks()
    for state in ("chips", "caption", "code"):
        allowed, certified, unique = 0, 0, 0
        for top, bottom in product(skin, hair):
            def candidates(items, item):
                if state == "chips":
                    return items
                return available(items, item[state], state)
            choices = list(product(candidates(skin, top), candidates(hair, bottom)))
            broad = [s["family"] == "purple" and h["family"] == "black" for s, h in choices]
            allowed += any(broad)
            certified += all(broad)
            unique += all(broad) and len(choices) == 1
        yield (state, allowed, certified, unique)


def outputs():
    pairs = list(trials())
    return {"repeat.tsv": tsv(pairs), "totals.tsv": tsv(summary(pairs[1:])),
            "readings.tsv": tsv(readings())}


if __name__ == "__main__":
    if sys.argv[1:] not in ([], ["--save"]):
        raise SystemExit("Use --save to refresh the three receipt tables.")
    tables = outputs()
    if "--save" in sys.argv:
        for name, text in tables.items():
            (ROOT / name).write_text(text, encoding="utf-8", newline="\n")
    print(tables["readings.tsv"], tables["totals.tsv"], sep="\n")
