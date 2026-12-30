"""Read-only verification of the missing-input experiment. No device or network access."""

import sys
from hashlib import sha256
from pathlib import Path
from xml.etree import ElementTree

if __name__ == "__main__":
    sys.dont_write_bytecode = True

import audit
import figures
import study
from audit import require

HERE = Path(__file__).resolve().parent
BEFORE_SECOND_GRID = {
    "plan.md": "cb87034faf3bcb8ebfad03acad3282e12fe6e00baefb0fa3855a4595b76f19c6",
    "discovery.md": "aa8f6095caec51e512286777eb1fe61f4608bc50fccab4774f4df4a6f5373ea8",
    "scores-3.tsv": "8848b9d765bbfcb51efb7c86fcfb173348aeb6734d65c107a3f1a07c968ae7f0",
    "groups-3.tsv": "696900fafe3d793f15c487feae36053692b66b136a8eeba48f5cff0451d3042c",
    "study.py": "0ea08b74cd7cf0479c9f202dc6dd0da31f3eea8db3cfd772aeafe82a406410b6",
}


def saved(name):
    return (HERE / name).read_text(encoding="utf-8")


def compare(name, actual):
    require(saved(name) == actual, f"Recomputed content differs from {name}")
    if name.endswith(".svg"):
        ElementTree.fromstring(actual)


def observed(p, width, q):
    """Represent exactly the two logs seen by the person choosing the next test."""
    return [
        study.trace(p, width, d, key)[1:]
        for d, bit in zip(study.DIAGONALS, study.BITS, strict=True)
        for key in "MXY"
        if key == "M" or bit & q
    ]


def witnesses(width, example):
    rule, q, m, items = example
    heads = []
    for (placement, x, y), sign in zip(items, (1, -1), strict=True):
        require(study.signature(placement, width) == (m, x, y), "Wrong placement")
        require(sign * study.delta(x, y) > 0, "Missing reversal")
        require(study.delta(x, y, q) == -1, "Different pilot outcome")
        heads.append(observed(placement, width, q))
    require(heads[0] == heads[1], "Incomplete logs distinguish these grids")
    print(f"  {rule} first, M={m:04b}, tried {q:04b}")
    for p, x, y in items:
        print(f"  {''.join(map(str, p))}  X={x:04b}  Y={y:04b}")


def validate_grid(width, counts, first):
    require(audit.population(width) == counts, "Connectivity and placement reports disagree")
    audit.independently_score(counts)
    audit.traces(width, first)
    compare(f"scores-{width}.tsv", study.results(counts))
    compare(f"groups-{width}.tsv", study.ambiguity(counts))
    split = sum(n for (m, _, _), n in counts.items() if m.bit_count() == 2)
    all_equal = sum(n for (m, _, _), n in counts.items() if m in (0, 15))
    hits = sum(sum(v.bit_count() for v in k) * n for k, n in counts.items())
    print(
        f"3 x {width}  {sum(counts.values())} layouts  {split} split  {all_equal} identical lists"
    )
    print(f"  {hits} joint successes in {12 * sum(counts.values())} scheduled attempts")
    for rule in ("reported", "silent"):
        groups = study.groups(counts, rule)
        ambiguous = sum(
            sum(t.values())
            for (m, x, y), t in groups.items()
            if t[1] and t[-1] and study.delta(x, y)
        )
        print(
            f"  {rule} first  {ambiguous} layouts with a strict lead and both final orders possible"
        )
    example = study.example(counts, first)
    require(example is not None, "No indistinguishable pair")
    witnesses(width, example)
    if width == 3:
        compare("pair.svg", figures.pair(example))


def main():
    for file, digest in BEFORE_SECOND_GRID.items():
        require(
            sha256(saved(file).encode()).hexdigest() == digest,
            f"Recheck the earlier version of {file}",
        )
    grids = {}
    for width in (3, 4):
        counts, first = study.enumerate_reports(width)
        validate_grid(width, counts, first)
        grids[width] = counts
    compare("practice.svg", figures.practice())
    compare("extra.tsv", audit.extra(grids))
    print("Verified connectivity, key orders, partial choices, tables and diagrams.")


if __name__ == "__main__":
    main()
