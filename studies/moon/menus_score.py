"""Independently rebuild the navigation graph from measured focus rectangles."""

from collections import Counter, deque
from gzip import decompress
from itertools import product
import json
from pathlib import Path
import sys

HERE = Path(__file__).resolve().parent
SCREENS = (
    (320, 568),
    (360, 640),
    (390, 844),
    (412, 915),
    (600, 800),
    (768, 1024),
    (820, 820),
    (480, 320),
    (568, 320),
    (667, 375),
    (740, 360),
    (844, 390),
    (915, 412),
    (1024, 540),
    (960, 624),
    (1024, 768),
    (1280, 720),
    (1366, 768),
    (1440, 900),
    (1920, 1080),
    (2400, 1024),
    (2560, 1440),
)
PAGES = "front start watch pause settings layout swap help map resetRun caught win photo".split()


def graph(items, edges):
    """Use twice the centre coordinates so tie breaks stay deterministic."""
    rects = [(2 * x + w, 2 * y + h, w, h) for _, x, y, w, h in items]
    result = []
    for i, a in enumerate(rects):
        neighbors = []
        for axis, sign in ((1, -1), (0, 1), (1, 1), (0, -1)):
            j = 1 - axis
            ranked = []
            if axis == 0 and items[i][0] == "value":
                neighbors.append(i)
                continue
            for k, b in enumerate(rects):
                step = sign * (b[axis] - a[axis])
                cross = abs(a[j] - b[j])
                if step <= 0:
                    continue
                if edges:
                    run = step - a[axis + 2] - b[axis + 2]
                    side = cross - a[j + 2] - b[j + 2]
                    if run < 0 <= side and 100 * step < 58 * cross:
                        continue
                    cost = 100 * max(0, run) + 250 * max(0, side) + 18 * step + 33 * cross
                else:
                    if cross > step:
                        continue
                    cost = step**2 + cross**2
                ranked.append((cost, k))
            neighbors.append(min(ranked)[1] if ranked else i)
        result.append(neighbors)
    return result


def audit(neighbors, start):
    rev = [[] for _ in neighbors]
    for i, choices in enumerate(neighbors):
        for j in choices:
            rev[j].append(i)

    def missing(g):
        q = [start]
        for i in q:
            q.extend(v for v in g[i] if v not in q)
        return sorted(set(range(len(g))) - set(q))

    return missing(neighbors), missing(rev)


def branch(items, raw, start):
    # Previous node and arrow, or a fresh entry after a drag, activation or blocked move.
    begin = (None, start, None)
    edges = {}
    q = deque([begin])

    def step(prev, i, d, k):
        reverse = d is not None and d == (k + 2) % 4
        reserved = items[i][0] == "value" and k % 2 == 1
        j = prev if reverse and not reserved else raw[i][k]
        return (None, i, None) if j == i else (i, j, k)

    while q:
        s = q.popleft()
        if s in edges:
            continue
        edges[s] = [step(*s, k) for k in range(4)]
        q.extend(edges[s])
    rev = {s: [] for s in edges}
    for s, row in edges.items():
        for v in row:
            rev[v].append(s)
    can = {s for s in edges if s[1] == start}
    q = deque(can)
    while q:
        s = q.popleft()
        for node in rev[s]:
            if node not in can:
                can.add(node)
                q.append(node)
    missing = set(range(len(items))) - {s[1] for s in edges}
    opposite = sum(
        i != j and step(i, j, k, (k + 2) % 4)[1] != i
        for i, row in enumerate(raw)
        for k, j in enumerate(row)
    )
    return len(edges), len(edges) - len(can), len(missing), opposite


def score(rows):
    coverage = set(product(SCREENS, (False, True), PAGES))
    metrics = Counter()
    failures = {name: Counter() for name in ["nearest", "rectangles", "hidden"]}
    for r in rows:
        key = r["key"]
        coverage.remove((tuple(r["size"]), r["large"], key))
        items = r["items"]
        n = len(items)
        assert n and 0 <= r["entry"] < n
        assert all(w > 0 and h > 0 for _, x, y, w, h in items)
        assert all(0 <= i < n for i in r["hidden"])
        metrics["layouts"] += 1
        metrics["targets"] += n
        metrics["hidden_targets"] += len(r["hidden"])
        metrics["hidden_layouts"] += bool(r["hidden"])
        if r["hidden"]:
            failures["hidden"][key] += 1
        for algorithm in ["nearest", "rectangles"]:
            rectangle = algorithm == "rectangles"
            raw = graph(items, rectangle)
            reach, back = audit(raw, r["entry"])
            if rectangle:
                assert reach == r["unreachable"] and back == r["noReturn"]
                states, trapped, missing, reversals = branch(items, raw, r["entry"])
                metrics["history_states"] += states
                metrics["history_trapped"] += trapped
                metrics["history_unreachable"] += missing
                metrics["history_one_way"] += reversals
                if "history" in r:
                    assert [states, trapped, missing, reversals] == r["history"]
            if reach or back:
                failures[algorithm][key] += 1
            metrics[algorithm + "_failed"] += bool(reach or back)
            metrics[algorithm + "_unreachable"] += len(reach)
            metrics[algorithm + "_no_return"] += len(back)
            opposite = sum(
                j != i and raw[j][(k + 2) % 4] != i
                for i, adj in enumerate(raw)
                for k, j in enumerate(adj)
            )
            metrics[algorithm + "_one_way"] += opposite
            metrics[algorithm + "_moves"] += sum(i != j for i, adj in enumerate(raw) for j in adj)
            with_cycle = [[*choice, (i + 1) % n] for i, choice in enumerate(raw)]
            assert audit(with_cycle, r["entry"]) == ([], [])
    assert not coverage
    return {**metrics, "cases": failures}


def compare(name, scorer, report):
    data = {}
    for version in ("initial", "runs"):
        path = HERE / f"{name}-{version}.json.gz"
        data[version] = scorer(json.loads(decompress(path.read_bytes())))
    path = HERE / f"{name}.json"
    raw = (json.dumps(data, indent=2) + "\n").encode()
    if "--write" in sys.argv:
        path.write_bytes(raw)
    assert path.read_bytes() == raw
    if "--report" in sys.argv:
        engine = sys.argv[sys.argv.index("--report") + 1]
        assert engine in ("chromium", "firefox", "webkit")
        p = HERE.parents[1] / ".local" / "qa" / "menu" / engine / (report + ".json.gz")
        data[engine] = scorer(json.loads(decompress(p.read_bytes())))
    return data


if __name__ == "__main__":
    result = compare("menus", score, "menus")
    for label, block in result.items():
        print(label, block)
        if label != "initial":
            assert (
                block["hidden_layouts"]
                == block["rectangles_failed"]
                == block["history_trapped"]
                == block["history_unreachable"]
                == 0
            )
