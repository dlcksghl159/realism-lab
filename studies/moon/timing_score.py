"""Score paired changes at the same patrol phase and cross-check the earlier no-bell archive."""

from collections import Counter
from gzip import decompress
from itertools import groupby, product
import json
from pathlib import Path
import sys

HERE = Path(__file__).resolve().parent
ENDS = dict(west=3290, middle=3110, east=3296, north=3776)
CELLS = dict(none=(-1, -1), first=(0, 0), later=(90, 90), wait=(90, 0), move=(0, 90))
PAIRS = (
    "none first",
    "none later",
    "first later",
    "first wait",
    "move later",
    "first move",
    "wait later",
)


def read(name):
    return json.loads(decompress((HERE / f"{name}-runs.json.gz").read_bytes()))


def verify(run, route, at, checked):
    t = run["end"]
    assert 0 < t <= ENDS[route] and run["caught"] in (None, "West", "East")
    assert (run["caught"] is None) == (t == ENDS[route])
    warnings = run["warnings"]
    assert sorted(set(warnings)) == warnings and all(0 <= k < t for k in warnings)
    assert ("check" in run) == checked
    if checked:
        assert run["check"] == {k: v for k, v in run.items() if k not in ("t", "check")}
    if at < 0:
        assert run["from"] is None and not run["rings"]
        return
    assert all(type(n) is int for n in run["from"]) and len(run["from"]) == 2
    assert [k for k, _ in run["rings"]] == [at + j for j in (180, 252, 324) if at + j < t]
    assert all(m in range(4) for _, m in run["rings"])


def win(row, a):
    return int(row[a]["caught"] is None)


def paired(rows, a, b):
    cells = Counter()
    for r in rows:
        cells[(win(r, a), win(r, b))] += 1
    return dict(gained=cells[0, 1], lost=cells[1, 0], both=cells[1, 1], neither=cells[0, 0])


def effects(rows):
    totals = {}
    for a in CELLS:
        runs = [r[a] for r in rows]
        first = Counter(str(r["rings"][0][1]) if r["rings"] else "no_ring" for r in runs)
        totals[a] = dict(
            wins=sum(win(r, a) for r in rows),
            warnings=sum(len(e["warnings"]) for e in runs),
            delivered=sum(m.bit_count() for e in runs for _, m in e["rings"]),
            on_first=first,
        )
    changes = Counter(win(r, "later") - win(r, "move") - win(r, "wait") + win(r, "first") for r in rows)
    return dict(
        rows=len(rows),
        results=totals,
        pairs={k: paired(rows, *k.split()) for k in PAIRS},
        interaction=[changes[k] for k in range(-2, 3)],
    )


def score(data):
    earlier = {(r["name"], r["i"]): r["run"] for r in read("patrol")}
    missing = set(product(ENDS, range(-1, 144)))
    starts = {}
    examples = {}
    for r in data["rows"]:
        name, i = r["route"], r["i"]
        missing.remove((name, i))
        assert set(r) == {"route", "i", *CELLS}
        for action, (at, source) in CELLS.items():
            run = r[action]
            verify(run, name, at, at == source and i in (-1, 0, 143))
            assert starts.setdefault((name, source), run["from"]) == run["from"]
        if i == -1:
            examples[name] = r
        else:
            base = earlier.pop((name, i))
            assert (base["tick"] + 1, base["by"]) == (r["none"]["end"], r["none"]["caught"])
    assert not missing and not earlier
    rows = [r for r in data["rows"] if r["i"] >= 0]
    sweep = data["sweep"]
    assert [r["t"] for r in sweep] == list(range(353))
    for r in sweep:
        verify(r, "west", r["t"], True)
        if r["t"] in (0, 90):
            assert examples["west"]["first" if r["t"] == 0 else "later"]["check"] == r["check"]
    groups = []
    for who, items in groupby(sweep, key=lambda r: r["caught"]):
        ticks = [r["t"] for r in items]
        groups.append([ticks[0], ticks[-1], who or "won"])
    return dict(
        panel=effects(rows),
        routes={k: effects([r for r in rows if r["route"] == k]) for k in ENDS},
        default={k: {a: r[a]["caught"] or "won" for a in CELLS} for k, r in examples.items()},
        west=groups,
    )


if __name__ == "__main__":
    report = score(read("timing"))
    path = HERE / "timing.json"
    text = (json.dumps(report, indent=2) + "\n").encode()
    if "--write" in sys.argv:
        path.write_bytes(text)
    assert path.read_bytes() == text
    print(report["panel"])
    print(report["default"], report["west"])
    for route, r in report["routes"].items():
        print(route, r["pairs"]["first later"])
