"""Reconstruct every edit with integer units of 1/72 ms. Score the game log separately."""

from gzip import decompress
from itertools import product
import json
from pathlib import Path
from statistics import median
import sys

HERE = Path(__file__).resolve().parent
INTERVAL = 600
FRAMES = {
    "30": [2400],
    "60": [1200],
    "120": [600],
    "144": [500],
    "uneven": [72 * n for n in (8, 48, 5, 13, 17, 9)],
}
LAGS = [0, 4, 13, 29]
SCORE = json.loads((HERE / "keys-run.json").read_bytes())
END = sum(n for _, n in SCORE)


def strokes(phase):
    k = 0
    for keys, ticks in SCORE:
        t = max(0, k * INTERVAL - 75 * phase)
        yield t, ("d" in keys) - ("a" in keys), ("s" in keys) - ("w" in keys), int(keys == "e")
        if keys == "e":
            yield t + 46 * 72, 0, 0, 0
        k += ticks


def edits(rate, phase, lag):
    # Resolve due ticks without either JavaScript scheduler.
    periods = FRAMES[rate]
    edge = index = 0
    stamped, latest = {}, {}
    late = 0
    for t, x, z, use in strokes(phase):
        arrival = t + lag * 72
        while edge + periods[index % len(periods)] < arrival:
            edge += periods[index % len(periods)]
            index += 1
        due = (t + INTERVAL - 1) // INTERVAL
        previous = edge // INTERVAL
        late += int(previous > due)
        for at, table in [(max(due, previous), stamped), (previous, latest)]:
            table[at] = (x, z, use or table.get(at, (0, 0, 0))[2])
    return latest, stamped, late


def expand(steps):
    x = z = 0
    for tick in range(END):
        x, z, use = steps.get(tick, (x, z, 0))
        yield x, z, use


REFERENCE = list(expand(edits("120", 0, 0)[1]))


def score(rows):
    coverage = set(product(FRAMES, range(8), LAGS))
    signatures = {}
    for row in rows:
        key = row["rate"], row["phase"], row["lag"]
        coverage.remove(key)
        a, b, late = edits(*key)
        assert row["late"] == late
        for label, plan in zip(("latest", "line"), (a, b)):
            r = row[label]
            changed = [[i, *c] for i, c in enumerate(expand(plan)) if c != REFERENCE[i]]
            assert r["changed"] == changed
            assert 0 < r["clock"] <= END and 0 <= r["moon"] <= 3
            assert r["alerts"] >= 0 and r["peak"] >= 0
            assert r["result"] in ("won", "caught", "open")
            assert r["result"] != "won" or r["moon"] == 3
            assert r["result"] != "open" or r["clock"] == END
            signature = tuple(tuple(edit) for edit in changed)
            assert signatures.setdefault(signature, r) == r
    assert not coverage and signatures[()]["peak"] == 0
    exact = signatures[()]
    groups = {}
    for lag in LAGS:
        cases = [r for r in rows if r["lag"] == lag]
        runs = {}
        for key in ("latest", "line"):
            block = [case[key] for case in cases]
            runs[key] = dict(
                exact=sum(not r["changed"] for r in block),
                edits=sum(len(r["changed"]) for r in block),
                median_um=median(r["peak"] for r in block),
                max_um=max(r["peak"] for r in block),
                wins=sum(r["result"] == "won" for r in block),
                alerts_changed=sum(r["alerts"] != exact["alerts"] for r in block),
                clock_changed=sum(r["clock"] != exact["clock"] for r in block),
            )
        groups[lag] = dict(
            **runs,
            pairs=len(cases),
            late=sum(c["late"] for c in cases),
            stamped_worse=sum(c["line"]["peak"] > c["latest"]["peak"] for c in cases),
        )
    return dict(ticks=END, pairs=len(rows), sequences=len(signatures), reference=exact, lag_ms=groups)


if __name__ == "__main__":
    data = score(json.loads(decompress((HERE / "pulse-runs.json.gz").read_bytes())))
    output = HERE / "pulse.json"
    raw = (json.dumps(data, indent=2) + "\n").encode()
    if "--write" in sys.argv:
        output.write_bytes(raw)
    assert output.read_bytes() == raw
    print(data["sequences"], "command sequences", data["lag_ms"])
