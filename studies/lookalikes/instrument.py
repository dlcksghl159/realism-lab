"""Verify the instrument and assignment without executing browser code."""

from collections import Counter
from hashlib import sha256
from itertools import permutations, product
import csv
from pathlib import Path


HERE = Path(__file__).resolve().parent
FAMILIES = "ABCDEF"
VERSIONS = ("clean", "fault1", "fault2")
ARMS = ("Project", "Note", "Skill")
GROUPS = ("symptom", "transfer", "preserve")
CONTROLS = (*VERSIONS, "alternative", "muted", "paint")


def rows(name):
    with (HERE / f"{name}.tsv").open(encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f, delimiter="\t"))


def check():
    files = rows("files")
    assert len(files) == len({r["path"] for r in files}) == 63
    for r in files:
        name = r["path"]
        path = HERE / name
        assert path.resolve().is_relative_to(HERE)
        assert sha256(path.read_bytes().replace(b"\r\n", b"\n")).hexdigest() == r["sha256_lf"], name

    queue = rows("dispatch")
    assert [int(r["order"]) for r in queue] == list(range(1, 55))
    assert sorted(r["item"] for r in queue) == [f"V{i:02}" for i in range(1, 55)]
    assert Counter((r["family"], r["version"], r["condition"]) for r in queue) == Counter(
        product(FAMILIES, VERSIONS, ARMS)
    )
    orders = {}
    for k in range(0, 54, 3):
        block = queue[k : k + 3]
        pairs = {(r["family"], r["version"]) for r in block}
        assert len(pairs) == 1
        pair = pairs.pop()
        orders[pair] = tuple(r["condition"] for r in block)
    for v in VERSIONS:
        assert Counter(orders[f, v] for f in FAMILIES) == Counter(permutations(ARMS))
    for f in FAMILIES:
        for i in range(3):
            assert {orders[f, v][i] for v in VERSIONS} == set(ARMS)

    drafts = rows("challenges")
    assert len(drafts) == len({(r["family"], r["build"]) for r in drafts}) == 94
    assert all(r["expected"] == r["revision"] for r in drafts)
    writer = [r for r in drafts if r["build"] in CONTROLS]
    assert len(writer) == 36 and all(r["first"] == r["expected"] for r in writer)
    assert Counter((r["expected"], r["first"]) for r in drafts) == {
        ("reject", "accept"): 38, ("reject", "reject"): 25, ("accept", "accept"): 18,
        ("accept", "reject"): 7, ("accept", "error"): 6,
    }
    builds = rows("builds")
    assert len(builds) == 36
    assert {(r["family"], r["build"], r["sha256_lf"]) for r in builds} == {
        (r["family"], r["build"], r["sha256_lf"]) for r in writer
    }
    pre = rows("preflight")
    assert len(pre) == len({(r["family"], r["group"], r["check"]) for r in pre}) == 111
    for f, n in zip(FAMILIES, [14, 20, 24, 17, 16, 20]):
        checks = [r for r in pre if r["family"] == f]
        assert len(checks) == n and {r["group"] for r in checks} == set(GROUPS)
        for key in ("clean_1", "clean_2", "clean_3", *CONTROLS[1:]):
            assert all(r[key] in ("0", "1") for r in checks)
            failed = [r["check"] for r in checks if r[key] == "0"]
            failures = {r["group"] for r in checks if r[key] == "0"}
            if key.startswith("fault"):
                assert failures == {"symptom", "transfer"}
            elif key in ("muted", "paint"):
                assert failed
            else:
                assert not failed
            name = "clean" if key.startswith("clean") else key
            control, = (r for r in writer if (r["family"], r["build"]) == (f, name))
            assert control["revision_failures"] == (",".join(failed) or "-")
    print("Six games, 63 frozen inputs, 94 examples, 111 named checks and 18 matched triples agree.")


if __name__ == "__main__":
    check()
