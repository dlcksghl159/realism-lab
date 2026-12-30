"""Rebuild scores, case matrices and the original collector's fingerprints without Node."""

from collections import Counter
from hashlib import sha256
import json
from urllib.parse import urlsplit

from results import CASES, HERE, decision, index, read_trials, reviews, rows, score, tsv

if not __debug__:
    raise RuntimeError("Run this audit without -O.")

# Reassemble both frozen exports from the three public tables. Hash canonical UTF-8 with LF.
questions, sources, rubric = [index(t, "id") for t in ("questions", "sources", "rubric")]
assert list(questions) == list(sources) == list(rubric) == list(CASES)
assert set(Counter(q["edition"] for q in questions.values()).values()) == {2}
assert all(len(q["terms"].split(" / ")) == 2 for q in questions.values())
assert Counter(s["form"] for s in sources.values()) == {"question": 7, "imperative": 3, "statement": 8}
assert len({urlsplit(s["source_url"]).hostname for s in sources.values()}) == 15
assert len({s["source_url"] for s in sources.values()}) == 18
table = [("id", "language", "form", "setting", "request", "local_terms", "minimum_need",
          "observable_success", "counterexample", "reported_difficulty", "source_url")]
for c, q in questions.items():
    s, r = sources[c], rubric[c]
    table.append((c, q["edition"], s["form"], s["setting"], q["question"], q["terms"],
                  r["minimum_need"], r["observable_success"], r["counterexample"],
                  s["reported_difficulty"], s["source_url"]))
assert sha256(tsv(table).encode()).hexdigest() == (
    "b0b7d005f0c4adddc347430a37bc71505fa80d6a67e8a810c88b94f5fda23930"
)
sequence = "F08 F17 F12 F05 F01 F10 F15 F03 F14 F07 F16 F04 F13 F09 F18 F02 F11 F06".split()
sentences = [("id", "request")] + [(c, questions[c]["question"]) for c in sequence]
assert sha256(tsv(sentences).encode()).hexdigest() == (
    "5aac093f666bc2b48fe10fe9c19c648460cc691db430bf4cb74bee86834e62ff"
)


def contents(filename):
    return (HERE / filename).read_text(encoding="utf8")


deck = index("deck")
assert list(deck) == [f"R{i:03}" for i in range(1, 196)]
assert len(rows("items")) == 111
assert len(rows("runs")) == 284 and len(rows("extra")) == 333
assert len({(r["case"], r["title"], r["test"]) for r in deck.values()}) == len(deck)
assert {r["case"] for r in deck.values()} == set(CASES)
for tag, order in [("orange", CASES), ("spruce", CASES[::-1])]:
    reader = index(tag)
    assert list(reader) == [i for c in order for i in deck if deck[i]["case"] == c]
    assert all(r["reason"].strip() and r["grade"] in {"D", "P", "X"} for r in reader.values())
trials, votes = read_trials(), reviews()
assert {i for seq in trials.values() for i in seq} == set(deck)
assert Counter(votes.values()) == dict(XX=157, PP=27, DD=6, XP=3, PX=1, DP=1)
for i, grades in votes.items():
    if grades[0] != grades[1]:
        assert ("| " + i + " |") in contents("reading.md")

for filename, result in zip(["scores.tsv", "matrix.tsv"], score(trials, votes), strict=True):
    assert contents(filename) == tsv(result)
gain, loss, wrong, cap, promote = decision(trials, votes)
assert gain == ["F01", "F02", "F08", "F13"] and not loss
assert (wrong, cap, promote) == (13, 0, False)

inventory = index("inventory", "case")
assert list(inventory) == list(CASES)
ready = {c for c, r in inventory.items() if r["coverage"] == "test"}
assert ready - set(gain) == {"F04", "F06", "F09", "F11", "F15", "F16", "F17", "F18"}
assert set(gain) <= ready
assert [c for c in inventory if inventory[c]["coverage"] == "component"] == [
    "F03", "F05", "F07", "F10", "F12", "F14"
]
root = HERE.parents[1]
book = root / "skills/realism-lab/references/field-notes.jsonl"
notes = {json.loads(line)["id"] for line in book.read_text(encoding="utf8").splitlines()}
for row in inventory.values():
    for cite in (row["primary"], row["secondary"]):
        if "/" in cite:
            path, anchor = cite.split("#")
            assert path.startswith(("skills/", "studies/")) and ".." not in path
            assert (root / path).is_file() and anchor
        else:
            assert cite in notes

print("18 cases, 306 searches, 195 pairs. Both original collector exports match.")
print("Four additions, no losses, 13 off-target first results against zero. Keep separate.")
print("Inventory: 4 shared tests, 8 extra leads, 6 components. Five splits retain both ratings.")
