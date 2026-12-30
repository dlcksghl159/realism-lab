"""After the native and half-size test, move the viewer farther away.

Try every integer pick and an encoded-space box. The latter averages the signed
changes before taking an absolute difference. Unchanged pixels contribute zero.
"""

import json
import gzip
from collections import Counter
from measure import HERE, ORDER, gray, largest, tsv


def far():
    data = json.loads(gzip.decompress((HERE / "pairs.json.gz").read_bytes()))
    values = [gray(c) for c in data["inks"]]
    for case in data["cases"]:
        if case["normal"] or case["layer"] != "front":
            continue
        for j, policy in enumerate(ORDER, start=3):
            samples = [(p[0] % 384, p[0] // 384, values[p[j]] - values[p[2]]) for p in case["details"]
                       if values[p[j]] != values[p[2]]]
            for stride in (2, 3, 4):
                picked, means = [], []
                for u in range(stride):
                    for v in range(stride):
                        cells = Counter()
                        taken = set()
                        for x, y, delta in samples:
                            key = (x - u) // stride, (y - v) // stride
                            cells[key] += delta
                            if x % stride == u and y % stride == v and abs(delta) >= 48:
                                taken.add(key)
                        picked.append(largest(taken))
                        means.append(largest(key for key, total in cells.items()
                                             if abs(total) >= stride * stride * 48))
                yield (int(case["reverse"]), policy, case["i"], case["wind"], stride, picked, means)


def report():
    yield "side policy cell wind stride phases pick_miss mean_miss pick_min mean_min".split()
    for side, policy, i, wind, step, pick, mean in far():
        yield [side, policy, i + 1, wind, step, len(pick),
               sum(k < 4 for k in pick), sum(k < 4 for k in mean), min(pick), min(mean)]


if __name__ == "__main__":
    print(tsv(report()), end="")
