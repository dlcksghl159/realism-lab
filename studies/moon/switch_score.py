"""Use the same model parent and a fresh load as the reference for each action."""

from gzip import compress, decompress
from itertools import product
import json
import sys
from reader_score import ACTIONS, MODELS, HERE

MODES = ["direct", "stop", "restore"]


def score(rows):
    want = set(product(MODELS, ACTIONS, ACTIONS, [0.37, 1.0], MODES))
    cases = {method: [] for method in MODES}
    for item in rows:
        model, source, dest, phase, method, parent, previous, data = item
        want.remove(tuple(item[:5]))
        assert len(data) == 3
        for row in data:
            assert len(row) == 31 and all(type(n) is int and n >= 0 for n in row)
        peak = max(map(max, data))
        index = next(i for i in range(3) if peak in data[i])
        cases[method].append(
            dict(
                model=model,
                source=source,
                dest=dest,
                phase=phase,
                parent=parent,
                previous=previous,
                peak=peak,
                at=[index, data[index].index(peak)],
            )
        )
    assert not want
    out = []
    for method, actions in cases.items():
        worst = max(actions, key=lambda x: x["peak"])
        out.append(
            dict(
                method=method,
                n=len(actions),
                peak=worst["peak"] / 1e6,
                where=worst,
                above=[
                    sum(r["peak"] > threshold for r in actions) for threshold in (10000, 100000)
                ],
                parent_fail=sum(not r["parent"] for r in actions),
                invalid_fail=sum(not r["previous"] for r in actions),
                pairs=[
                    [
                        a,
                        b,
                        sum(
                            r["peak"] > 10000
                            for r in actions
                            if (r["source"], r["dest"]) == (a, b)
                        ),
                    ]
                    for a, b in product(ACTIONS, ACTIONS)
                ],
            )
        )
    return out


if __name__ == "__main__":
    rows = HERE / "switch-runs.json.gz"
    if "--write" in sys.argv or "--models" in sys.argv:
        capture = (HERE.parents[1] / ".local/moon/switch.json").read_bytes()
        if "--write" in sys.argv:
            rows.write_bytes(compress(capture, mtime=0))
        assert decompress(rows.read_bytes()) == capture
    out = score(json.loads(decompress(rows.read_bytes())))
    path = HERE / "switch.json"
    data = (json.dumps(out, indent=2) + "\n").encode()
    if "--write" in sys.argv:
        path.write_bytes(data)
    assert path.read_bytes() == data
    for x in out:
        print(x["method"], x["above"], x["parent_fail"], x["invalid_fail"], x["peak"])
