"""Cross-reader agreement, absolute stance error and state carried into another action."""

from gzip import decompress
from itertools import product
import json
from math import isfinite
from pathlib import Path
import sys

HERE = Path(__file__).resolve().parent
MODELS = ["Field", "Table", "Macro"]
RATES = [30, 60, 120]
ACTIONS = {"Across": 769, "Walk": 97, "Creep": 97, "Wake": 721}
NEXT = {"Across": "Walk", "Wake": "Creep"}


def score(data):
    spec = data["spec"]
    assert len(spec["marks"]) == 31
    assert spec["models"] == MODELS and spec["rates"] == RATES
    todo = set(product(MODELS, RATES, ACTIONS))
    summaries = []
    for r in data["cases"]:
        rows = r["rows"]
        action = r["name"]
        todo.remove((r["key"], r["rate"], action))
        assert len(rows) == ACTIONS[action]
        assert min(r[k] for k in ("tracks", "keys", "webTracks", "webKeys")) > 0
        diff = abs((len(rows) - 1) / 240 - r["length"]) * 1000
        high = max(range(len(rows)), key=lambda i: rows[i][0])
        pads = []
        for d, index, points in rows:
            assert 0 <= index < 31 and isfinite(d) and d >= 0
            assert [p[0] for p in points] == sorted({p[0] for p in points})
            for j, x, y in points:
                assert 0 <= j < 6 and min(x, y) >= 0 and isfinite(x + y)
                pads.append([x, y])
        assert len(pads) > 0
        direct = None
        if action in NEXT:
            assert r["then"] == NEXT[action]
            q = r["direct"]
            assert len(q) == 31
            direct = dict(body=q[0], max=max(q), probe=q.index(max(q)))
        summaries.append(
            dict(
                key=r["key"],
                rate=r["rate"],
                action=action,
                web=[r["webTracks"], r["webKeys"]],
                godot=[r["tracks"], r["keys"]],
                time_ms=round(diff, 7),
                long=diff > 0.1,
                above=[sum(v[0] > limit for v in rows) for limit in (0.01, 0.1)],
                peak=rows[high][0],
                where=[high, rows[high][1]],
                plants=len(pads),
                slip=max(p[0] for p in pads),
                height=max(p[1] for p in pads),
                direct=direct,
            )
        )
    assert not todo
    return dict(version=data["version"], probes=spec["marks"], cases=summaries)


if __name__ == "__main__":
    info = score(json.loads(decompress((HERE / "reader-runs.json.gz").read_bytes())))
    raw = (json.dumps(info, indent=2) + "\n").encode()
    path = HERE / "reader.json"
    if "--write" in sys.argv:
        path.write_bytes(raw)
    assert path.read_bytes() == raw
    for r in info["cases"]:
        if r["key"] == "Field":
            print(
                r["rate"],
                r["action"],
                *r["above"],
                *r["where"],
                r["peak"],
                r["slip"],
                r["height"],
                r["direct"],
            )
