"""Reopen a shortlist. Ranks and reuse judgments are editorial inputs."""
from csv import DictReader
from pathlib import Path
import re

if not __debug__:
    raise RuntimeError("Run without -O.")
HERE = Path(__file__).resolve().parent
GUIDES = HERE.parents[1] / "skills/realism-lab/references"
with (HERE / "choices.tsv").open(encoding="utf8", newline="") as handle:
    rows = list(DictReader(handle, delimiter="\t"))
routes = dict(E="explainers", S="screen", M="makers", A="artists")
assert len(rows) == len({r["id"] for r in rows}) == 16
for key, name in routes.items():
    ids = [key + str(i) for i in range(1, 5)]
    assert [r["id"] for r in rows if r["route"] == name] == ids
    article = (HERE / f"{name}.md").read_text(encoding="utf8")
    assert re.findall(r"^#{2,3} (\w\d) · ", article, re.M) == ids
    for r in rows:
        if r["route"] != name:
            continue
        assert r["rank"] == r["id"][1] and r["reserve"].strip()
        assert r["reuse"] in ("new", "reuse")
        assert f"{r['local_guide']}.md" in article
        assert (GUIDES / (r["local_guide"] + ".md")).is_file()
assert {r["id"] for r in rows if r["reuse"] == "reuse"} == {"E3", "E4"}
pairs = [("M1", "S4"), ("E1", "S3"), ("S1", "A3"), ("M3", "A2")]
overview = (HERE / "README.md").read_text(encoding="utf8")
for a, b in pairs:
    assert f"**{a} + {b}**" in overview
    assert a[0] != b[0]


def feasible(slots=4, without=""):
    available = {r["id"] for r in rows if int(r["rank"]) <= slots and
                 r["route"] != without and r["reuse"] == "new"}
    return [p for p in pairs if set(p) <= available]


assert not feasible(1) and not feasible(2)
assert feasible(3) == pairs[1:]
assert feasible(4) == pairs
assert feasible(without="screen") == [pairs[3]]
assert feasible(without="makers") == pairs[1:3]
assert feasible(without="artists") == pairs[:2]
assert feasible(without="explainers") == [pairs[0], *pairs[2:]]
for slots in (1, 2, 3, 4):
    print("Per route", slots, "of four · remaining listed pairs", feasible(slots))
print("One stand-alone question retained", rows[12]["slug"])
