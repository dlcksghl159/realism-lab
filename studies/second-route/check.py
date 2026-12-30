"""Rebuild all joins and both scoreboards offline. Use collect.mjs for an independent index replay."""

from collections import Counter
from hashlib import sha256
import re
from statistics import median

from analysis import CASES, HERE, METHODS, encode, judgments, lists, read, score
from scrutiny import review
from figure import chart

if not __debug__:
    raise RuntimeError("Run without -O")


def data(filename):
    return (HERE / filename).read_text(encoding="utf8")


def index(name, key="id"):
    rows = read(name)
    by_id = {r[key]: r for r in rows}
    assert len(by_id) == len(rows)
    assert all(v.strip() for row in rows for v in row.values())
    return by_id


def digest(text):
    return sha256(text.encode("utf8")).hexdigest()


def question_table(name):
    rows = index(name)
    assert list(rows) == CASES
    return rows


source = question_table("sealed/inputs")
goals = question_table("sealed/goals")
briefs = question_table("briefs")
queries = question_table("queries")
requests = question_table("requests")
choices = question_table("reader")
demand = question_table("demand")
audit = question_table("wording")
assert (
    digest(data("passages.tsv"))
    == "e29755807ed2f24de52931777a9410d37eb2b3044b992cbf98f7b523ce6db58c"
)
assert (
    digest(data("queries.tsv"))
    == "92aff5777f467655f7a1f2859c3fcadb6698e23c23205218c03567c07431dd1b"
)
assert Counter(r["literal"] for r in audit.values()) == {"faithful": 21, "same": 3, "borderline": 3}
assert Counter(r["terms"] for r in audit.values()) == {
    "loss": 9,
    "loss+?narrow": 2,
    "keep": 13,
    "?loss": 2,
    "?narrow": 1,
}
assert sum(r["overlap"].startswith("related ") for r in audit.values()) == 12
for c in CASES:
    assert briefs[c] == {
        "id": c,
        "request": source[c]["request"],
        **{key: goals[c][key] for key in ("decision", "control", "outcome")},
    }
    assert requests[c] == {**source[c], "literal": queries[c]["literal"]}
    assert 4 <= len(queries[c]["terms"].split(" / ")) <= 9
    if source[c]["edition"] == "en":
        assert source[c]["request"] == queries[c]["literal"]

passages = index("passages", "key")
assert len(passages) == 1748 and len(set(p["route"] for p in passages.values())) == 61
assert median(len(p["test"]) for p in passages.values()) == 355
assert max(len(p["test"]) for p in passages.values()) == 620
auto = read("automatic")
assert len(auto) == 324
ordered = {(r["id"], r["method"], int(r["rank"])): r for r in auto}
assert list(ordered) == [(c, m, k) for c in CASES for m in "ABCD" for k in range(1, 4)]
aliases = {}
for r in auto:
    m = r["method"]
    name = (r["guide"], r["title"], r["test"])
    assert name == aliases.setdefault(r["key"], name)
    if m in "CD":
        p = passages[r["key"]]
        assert (p["route"], p["title"], p["test"]) == name and p["line"] == r["line"]
        assert float(r["score"]) > 0
    else:
        assert r["score"] == "-" and r["line"] == "-"
    if m != "A" or source[r["id"]]["edition"] == "en":
        assert (r["title"], r["test"]) == (r["localTitle"], r["localText"])

links = [("id", "method", "rank", "key", "item")]
cards = [("item", "id", "title", "test")]
for c in CASES:
    pool = []
    for m in METHODS:
        if m == "E":
            field = choices[c]["choices"]
            keys = field.split() if field != "-" else []
            results = [passages[k] for k in keys]
        else:
            results = [ordered[c, m, k] for k in range(1, 4)]
        assert len(results) <= 3
        assert len(set(v["key"] for v in results)) == len(results)
        if m in "CD":
            assert len(set((v["guide"], v["title"]) for v in results)) == len(results)
            scores = [float(v["score"]) for v in results]
            assert sorted(scores, reverse=True) == scores
        if not results:
            pool.append((m, 0, "-", None))
        for k, r in enumerate(results, 1):
            pool.append((m, k, r["key"], (r["title"], r["test"])))
    frozen = {v for *_, v in pool if v}

    def key(display):
        return digest("\n".join(["second-route-v1", c, *display]))

    assert len(set(map(key, frozen))) == len(frozen)
    ids = {}
    for title, test in sorted(frozen, key=key):
        item = f"U{len(cards):03}"
        cards.append((item, c, title, test))
        ids[title, test] = item
    for m, i, k, item in pool:
        links.append((c, m, i, k, ids.get(item, "-")))
assert encode(cards) == data("cards.tsv")
assert encode(links) == data("links.tsv")
assert (len(cards) - 1, len(links) - 1) == (322, 393)

for name in ("sand", "fog", "scrutiny"):
    review_by_id = index(name, "item")
    order = CASES[::-1] if name == "fog" else CASES
    assert list(review_by_id) == [item for c in order for item, q, *_ in cards[1:] if q == c]
    grades = {"Y", "N"} if name == "scrutiny" else {"D", "P", "X"}
    assert all(r["grade"] in grades and r["reason"].strip() for r in review_by_id.values())

tables, hits, wrong, candidate, promote = score()
more, strict, together = review()
for name, result in (tables | more).items():
    assert data(name + ".tsv") == encode(result)
assert [len(hits[m]) for m in METHODS] == [6, 6, 5, 6, 23]
assert [len(wrong[m]) for m in METHODS] == [17, 10, 13, 10, 0]
assert [len(strict[m]) for m in METHODS] == [4, 3, 3, 5, 21]
assert [len(together[m]) for m in METHODS] == [4, 2, 2, 4, 20]
assert set(CASES) - set.union(*hits.values()) == {"N12", "N20"}
assert set(CASES) - set.union(*together.values()) == {"N04", "N05", "N12", "N14", "N20", "N21"}
assert set.union(*(hits[m] for m in "ABCD")) - hits["E"] == {"N14", "N27"}
assert len(hits["E"] - set.union(*(hits[m] for m in "ABCD"))) == 13
assert Counter(judgments().values()) == dict(XX=159, PP=68, DD=67, PX=13, PD=8, XP=5, DP=2)
assert data("map.svg") == chart()
for item, votes in judgments().items():
    if votes[0] != votes[1]:
        assert f"| {item} |" in data("disagreements.md")
patterns = (
    data("outside.md").split(chr(96) * 3 + "text\n")[1].split(chr(96) * 3)[0].strip().splitlines()
)


def matches(pattern):
    regex = re.compile(r"\b(?:" + pattern + r")\b", re.I | re.ASCII)
    return {k for k, v in passages.items() if regex.search(v["test"])}


seen = {k for c, m, i, k, item in links if c == "N20"}
assert len(patterns) == 2
assert len(matches(patterns[0])) == 57
assert matches(patterns[0]) & seen == {"P1368", "P0429"}
assert len(matches(patterns[1])) == 4
assert (candidate, promote) == ("C", False)
assert sum(not group for group in lists().values()) == 2
print(
    "27 needs, 135 lists, 391 results, 322 distinct displays, two judgments and one sensitivity grade each."
)
