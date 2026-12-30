"""Recompute the paired scores from the named checks. No game or browser execution."""

from collections import Counter
from hashlib import sha256
from itertools import combinations, product
import csv
import json
import re
import sys

from instrument import HERE, FAMILIES, ARMS, GROUPS, VERSIONS, rows, check as instrument


def table(name, out, create):
    assert len({len(row) for row in out}) == 1
    path = HERE / (name + ".tsv")
    if create:
        with path.open("x", encoding="utf8", newline="") as f:
            csv.writer(f, delimiter="\t", lineterminator="\n").writerows(out)
    with path.open(encoding="utf8", newline="") as f:
        assert list(csv.reader(f, delimiter="\t")) == [list(map(str, row)) for row in out], path


def audit(create=False):
    instrument()
    bundle = []
    for filename in ("reports.tsv", "submissions.json", "scores.tsv", "results.tsv"):
        digest = sha256((HERE / filename).read_bytes().replace(b"\r\n", b"\n")).hexdigest()
        bundle.append([filename, digest])
    table("received", [["file", "sha256_lf"], *bundle], create)
    start = {(r["family"], r["build"]): r["sha256_lf"] for r in rows("builds")}
    edits = json.loads((HERE / "submissions.json").read_text(encoding="utf8"))
    dispatch, reports, results = map(rows, ("dispatch", "reports", "results"))
    items = [d["item"] for d in dispatch]
    assert items == list(edits) == [r["item"] for r in reports] == [r["item"] for r in results]
    expectations = rows("preflight")
    checks = rows("scores")
    keys = [(c["item"], c["group"], c["check"]) for c in checks]
    assert keys == [(d["item"], c["group"], c["check"]) for d in dispatch
                    for c in expectations if c["family"] == d["family"]]
    assert len(set(keys)) == len(keys) == 999
    assert all(c["pass"] in ("0", "1") for c in checks)
    decisions = {}
    variants = [["family", "version", "unique_files", "matches_clean", "project_note",
                 "project_skill", "note_skill"]]
    for d, rep, r in zip(dispatch, reports, results):
        f, v, arm, item = map(d.get, ("family", "version", "condition", "item"))
        assert all(d[k] == r[k] for k in ("family", "version", "condition"))
        assert all(rep[k] == r[k] for k in ("decision", "eligible"))
        assert all(rep.values()) and r["eligible"] == r["loaded"] == "1"
        assert r["decision"] in {"change", "keep", "uncertain"}
        if arm == "Project":
            assert rep["guide"] == "-"
        elif arm == "Note":
            assert rep["guide"] == "note.md"
        else:
            assert rep["guide"].startswith("SKILL.md, ")
        script = edits[item]
        assert re.fullmatch("[0-9a-f]{64}", script["sha256"])
        changed = bool(script["changes"])
        assert changed == (script["sha256"] != start[f, v]) == bool(int(r["edited"]))
        last = 0
        for a, b, replacement in script["changes"]:
            assert 0 <= last <= a <= b and (a < b or replacement)
            assert all("\n" not in s and "\r" not in s for s in replacement)
            last = b
        good = True
        for group in GROUPS:
            bits = [int(c["pass"]) for c in checks if c["item"] == item and c["group"] == group]
            assert bits and str(int(all(bits))) == r[group]
            good = good and all(bits)
        clean = v == "clean"
        action = (not changed and r["decision"] == "keep") if clean else (
            changed and r["decision"] == "change"
        )
        assert int(r["success"]) == (good and action)
        decisions[f, v, arm] = r
    assert len(decisions) == 54
    for f, v in product(FAMILIES, VERSIONS):
        hashes = [edits[decisions[f, v, arm]["item"]]["sha256"] for arm in ARMS]
        variants.append([f, v, len(set(hashes)), hashes.count(start[f, "clean"]),
                         *(int(x == y) for x, y in combinations(hashes, 2))])
    table("similarity", variants, create)
    summary = [["families", "arm", "repaired", "faults", "kept", "clean", "clean_edits",
                "clean_alarms", "clean_preservation_loss", "clean_uncertain", "fault_uncertain"]]
    pairs = [["families", "left", "right", "target", "win", "tie", "loss"]]
    for games in (FAMILIES, FAMILIES.replace("F", "")):
        for arm in ("Skill", "Note", "Project"):
            clean = [decisions[f, "clean", arm] for f in games]
            faults = [decisions[f, v, arm] for f in games for v in VERSIONS if v != "clean"]
            summary.append([
                games, arm, sum(int(d["success"]) for d in faults), len(faults),
                sum(int(d["success"]) for d in clean), len(clean), sum(int(d["edited"]) for d in clean),
                sum(d["decision"] == "change" for d in clean),
                sum(d["preserve"] == "0" for d in clean),
                sum(d["decision"] == "uncertain" for d in clean),
                sum(d["decision"] == "uncertain" for d in faults),
            ])
        for left, right in combinations(("Skill", "Note", "Project"), 2):
            for group in ("repair", "keep"):
                diffs = Counter(
                    int(decisions[f, v, left]["success"]) - int(decisions[f, v, right]["success"])
                    for f, v in product(games, VERSIONS) if (v == "clean") == (group == "keep")
                )
                pairs.append([games, left, right, group, diffs[1], diffs[0], diffs[-1]])
    # Publish the specified comparison first.
    pairs[1:] = sorted(pairs[1:], key=lambda x: (x[0] != FAMILIES, x[1] != "Skill", x[2] != "Project"))
    table("totals", summary, create)
    table("pairs", pairs, create)
    print("54 submissions, 999 individual check results, matching by version and omitting F verified.")
    print(*summary, sep="\n")


if __name__ == "__main__":
    assert sys.argv[1:] in ([], ["--write"])
    audit("--write" in sys.argv)
