"""Pin and exercise the proposed rules before opening any response labels."""

import csv
from hashlib import sha256
from itertools import product
from pathlib import Path
import runpy
import sys

HERE = Path(__file__).resolve().parent
NAMES = ["R" + str(i) for i in range(1, 10)]
MATERIALS = "Project Note Skill Skill Project Note Note Skill Project".split()


def inputs():
    for name in ["plan.md", "received.tsv"] + [f"rules/{n}.py" for n in NAMES]:
        text = (HERE / name).read_bytes().replace(b"\r\n", b"\n")
        yield name, sha256(text).hexdigest()


def rules():
    with (HERE / "methods.tsv").open(encoding="utf8", newline="") as f:
        assert list(csv.reader(f, delimiter="\t")) == [["file", "sha256_lf"], *map(list, inputs())]
    with (HERE / "received.tsv").open(encoding="utf8", newline="") as f:
        receipt = list(csv.DictReader(f, delimiter="\t"))
    assert [r["rule"] for r in receipt] == NAMES
    assert [r["material"] for r in receipt] == MATERIALS
    return {k: runpy.run_path(str(HERE / f"rules/{k}.py"))["rank"] for k in NAMES}


def check():
    functions = rules()
    samples = [
        ("plan", -1, 0, 0), ("plan", 1, 0, 0),
        ("interaction", -1, 1, 2), ("interaction", 1, 1, 3), ("interaction", -1, 1, 3),
        ("interaction", 1, 1, 2), ("interaction", 0, 0, 0), ("interaction", -1, 0, 2),
        ("interaction", -1, 2, 1), ("interaction", 0, 1, 2),
    ]
    forms = {}
    n = 0
    for k in (1, 2, 3):
        for example in product(samples, repeat=k):
            for gaps in ((0, 0, 0), (120, 45, 0), (4, 1, 0)):
                events = tuple((t, *e) for t, e in zip(gaps[-k:], example))
                changed = tuple((t, kind, result, 8 - a if a else 0, b * 3) for t, kind, result, a, b in events)
                for name, rank in functions.items():
                    value = rank(events)
                    assert value == rank(events) == rank(changed)
                    data = value if isinstance(value, tuple) else (value,)
                    assert data and all(type(x) is int for x in data)
                    form = type(value), len(data)
                    assert forms.setdefault(name, form) == form
                n += 1
    print(len(functions), "frozen rules,", n, "checks each with repeats and renamed codes")


if __name__ == "__main__":
    if sys.argv[1:] == ["--write"]:
        with (HERE / "methods.tsv").open("x", newline="", encoding="utf8") as f:
            csv.writer(f, delimiter="\t", lineterminator="\n").writerows([["file", "sha256_lf"], *inputs()])
    check()
