"""Optional. Check the saved metadata against your private table transcription.

Only the local file specified on the command line is read as source input.
The two earlier studies supply the question vocabulary. No network or writes.
"""

import argparse
from collections import Counter
import csv
from fractions import Fraction
from itertools import combinations
from pathlib import Path
import re
import sys

if __name__ == "__main__":
    # Set this before local imports to keep the command read-only.
    sys.dont_write_bytecode = True

from runs import compare, require

HERE = Path(__file__).resolve().parent
WINDOWS = (600, 1200, 2400, 4800)  # ms
TRIANGLES = {"5.1", "5.2", "6.1", "6.2"}
FACTS = "id heading_tags paper_tags words weight".split()
PAIRS = "a b tag_both tag_either word_both word_either ratio_rank full".split() + [
    f"at{w}" for w in WINDOWS
]


def ids():
    with (HERE / "frame.tsv").open(encoding="utf8") as f:
        return [r["id"] for r in csv.DictReader(f, delimiter="\t") if r["decision"] == "keep"]


def game_rules():
    # Load the original functions including their different normalizations.
    sys.path[:0] = [str(HERE.parent / "discovery"), str(HERE.parent / "horizon")]
    try:
        from analyze import TERMS, normalize
        from screen import rules, signals
    finally:
        del sys.path[:2]
    patterns = rules()
    require((len(patterns), len(TERMS)) == (30, 10), "Vocabulary changed")

    def tags(text):
        h = {"h:" + tag for tag in signals(text, patterns)}
        t = normalize(text)
        d = {"d:" + tag for tag, regex in TERMS.items() if regex.search(t)}
        return h, d

    return tags


def ms(text):
    require(re.fullmatch(r"\d+(?:\.\d{1,3})?", text), "Expected decimal seconds")
    return int(Fraction(text) * 1000)


def tsv(records):
    return "".join("\t".join(map(str, row)) + "\n" for row in records)


def word_weight(words):
    df = Counter(term for terms in words.values() for term in terms)

    def weight(terms):
        return sum(len(words) + 1 - df[t] for t in terms)

    return weight


def reweight(words):
    """Check first word choices after setting aside four marked diagrams."""
    kept = {k: v for k, v in words.items() if k not in TRIANGLES}
    original, updated = word_weight(words), word_weight(kept)

    def leaders(anchor, weight):
        a = kept[anchor]
        values = {k: Fraction(weight(a & b), weight(a | b)) for k, b in kept.items() if k != anchor}
        best = max(values.values())
        return ",".join(k for k in values if values[k] == best)

    return [(k, leaders(k, original), leaders(k, updated)) for k in kept]


def extract(path):
    keys = ids()
    with path.open(encoding="utf-8-sig") as f:
        raw = list(csv.reader(f, delimiter="\t"))
    require(
        raw and raw[0] == ["id", "class", "general", "period", "parts"],
        "See reading.md for the private TSV format",
    )
    require(all(len(row) == 5 for row in raw[1:]), "Invalid row width")
    require([r[0] for r in raw[1:]] == keys, "Wrong IDs or table order")
    tagger = game_rules()
    words, headings, papers, cycles, periods = {}, {}, {}, {}, {}
    for key, name, description, period, parts in raw[1:]:
        require(name.strip() and description.strip(), f"Missing words at {key}")
        text = name + " " + description
        headings[key], papers[key] = tagger(text)
        words[key] = set(re.findall("[a-z]+", text.casefold()))
        require(words[key], f"No English words at {key}")
        cycles[key] = tuple(ms(x.strip()) for x in parts.split(","))
        periods[key] = ms(period)
        require(sum(cycles[key]) == periods[key] > 0, f"Check period at {key}")

    weight = word_weight(words)
    facts = [FACTS]
    for k in keys:
        facts.append([k, len(headings[k]), len(papers[k]), len(words[k]), weight(words[k])])
    ratios = {}
    for a, b in combinations(keys, 2):
        short, long = sorted((periods[a], periods[b]))
        ratios[a, b] = Fraction(long, short)
    order = sorted(set(ratios.values()))
    pairs = [PAIRS]
    for (a, b), ratio in ratios.items():
        p, q = headings[a] | papers[a], headings[b] | papers[b]
        pairs.append(
            [
                a,
                b,
                len(p & q),
                len(p | q),
                weight(words[a] & words[b]),
                weight(words[a] | words[b]),
                order.index(ratio) + 1,
                *compare(cycles[a], cycles[b], WINDOWS),
            ]
        )
    tags = {k: headings[k] | papers[k] for k in keys}
    return {"features": tsv(facts), "pairs": tsv(pairs)}, reweight(words), tags


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("private_table", type=Path)
    parser.add_argument(
        "--show",
        choices=("features", "pairs", "reweight", "tags"),
        help="Print one metadata table instead of checking for a match",
    )
    args = parser.parse_args()
    results, sensitivity, tags = extract(args.private_table)
    if args.show == "tags":
        print(tsv([("id", "tags"), *((k, ",".join(sorted(t))) for k, t in tags.items())]), end="")
        return
    if args.show == "reweight":
        print(tsv([("anchor", "fixed", "reweighted"), *sensitivity]), end="")
        return
    if args.show:
        print(results[args.show], end="")
        return
    for table, result in results.items():
        require(
            (HERE / f"{table}.tsv").read_text("utf8") == result,
            f"Transcription gives different {table}. Use --show {table} to inspect.",
        )
    require(all(t == {"h:lighting"} for t in tags.values()), "Tag identities changed")
    require(all(a == b for _, a, b in sensitivity), "Reweighting changed the first choices")
    print("The private transcription reproduces both metadata tables and the word check.")


if __name__ == "__main__":
    main()
