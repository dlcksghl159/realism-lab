"""Count distinct affected poses as well as the individual families involved."""

from itertools import product
from collections import Counter, defaultdict
import gzip
import json
from pathlib import Path
import sys

HERE = Path(__file__).resolve().parent
GROUPS = dict(
    pin=2, case=2, train=10, lid=36, feeler=36, opposite=1, same=6, lower=12, other=135
)


def pairs(index):
    assert Counter(r["family"] for r in index) == Counter(GROUPS)
    assert len({frozenset([r["a"], r["b"]]) for r in index}) == sum(GROUPS.values())
    assert all(r["a"] != r["b"] and r["name"] == r["a"] + "/" + r["b"] for r in index)


def summary(poses, index):
    by = Counter()
    moments = defaultdict(list)
    for t, p in enumerate(poses):
        assert p == sorted(set(p)) and all(0 <= k < len(index) for k in p)
        by.update({index[k]["family"] for k in p})
        for k in p:
            moments[index[k]["name"]].append(t)
    return dict(
        samples=len(poses),
        affected=sum(bool(p) for p in poses),
        crossed=sum(any(index[k]["family"] != "pin" for k in p) for p in poses),
        families=dict(sorted(by.items())),
        pairs={k: [len(v), v[0], v[-1]] for k, v in sorted(moments.items())},
    )


def score(data):
    index = data["pairings"]
    pairs(index)
    required = set(product(range(3), ("Sweep", "Ease"), ["bind"], [0]))
    required.update(product(range(3), ["Open"], ("bind", "compact"), [0]))
    required.update(product(range(3), ["Walk"], ["compact"], [0]))
    required.update(product([2], ["Walk"], ("bind", "compact"), range(985, 997)))
    blender = {
        (r["clip"], r["level"]): r for r in json.loads((HERE / "imported.json").read_bytes())
    }
    result = []
    for r in data["runs"]:
        level, action, style, seed = key = tuple(
            r[k] for k in ("level", "action", "style", "seed")
        )
        required.remove(key)
        poses = r["hits"]
        expected = (1321 if seed else 769) if action == "Walk" else 241
        assert len(poses) == expected
        row = summary(poses, index)
        if action in ("Sweep", "Ease"):
            original = blender[action, level]
            contact = row["families"].get("lid", 0)
            assert (action == "Sweep") == (contact > 0)
            assert all(index[k]["family"] != "lid" for j in [0, -1] for k in poses[j])
            row["leg_delta"] = contact - original["leg"]
            if action == "Ease":
                assert row["families"].get("pin", 0) == 0
        result.append(dict(level=level, action=action, style=style, seed=seed, **row))
    assert not required
    grouped = []
    for style in ("compact", "bind"):
        rows = [r for r in result if r["seed"] and r["style"] == style]
        grouped.append(
            dict(
                style=style,
                n=len(rows),
                failed=sum(r["affected"] > 0 for r in rows),
                samples=sum(r["samples"] for r in rows),
                crossed=sum(r["crossed"] for r in rows),
                by={k: sum(r["families"].get(k, 0) for r in rows) for k in GROUPS},
            )
        )
    return dict(walk=grouped, trials=result)


if __name__ == "__main__":
    out = score(json.loads(gzip.decompress((HERE / "self-runs.json.gz").read_bytes())))
    path = HERE / "self.json"
    raw = (json.dumps(out, indent=2) + "\n").encode()
    if "--write" in sys.argv:
        path.write_bytes(raw)
    assert path.read_bytes() == raw
    for r in out["trials"]:
        if not r["seed"]:
            print(*list(r.values())[:8], r.get("leg_delta", ""))
    for row in out["walk"]:
        print(row)
