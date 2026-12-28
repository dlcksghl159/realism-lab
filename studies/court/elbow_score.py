"""Check the exported joint, command and surface summaries offline."""

from collections import Counter
import json
from math import ceil
from pathlib import Path
from statistics import median

ROOT = Path(__file__).parent


def read(key):
    return json.loads((ROOT / (key + ".json")).read_text("utf8"))


def arm():
    for method in ("pole", "carry"):
        base = read("elbow-" + method)
        replay = read("elbow-" + method + "-check")
        assert base["step"] == replay["step"] == 8
        for x in ("actions", "first", "pairs", "held"):
            d = (replay if x == "held" else base)[x]
            values = [round(d["best"][k]["value"], 3) for k in ("palm", "clearance", "avoid")]
            print(method, x, values, d["counts"]["inside"])
        if method == "carry":
            assert len(replay["warnings"]) == 0 and base["pairs"]["counts"]["inside"] == 67
        else:
            assert replay["held"]["counts"]["inside"] == 32
    f = read("elbow-carry-inset")
    assert f["target"] == "inset" and not f["warnings"]
    assert f["held"]["counts"]["frames"] == 858274
    assert f["held"]["best"]["palm"]["value"] < 30 and f["held"]["best"]["clearance"]["value"] > 160
    gaps = read("elbow-gaps")
    assert len(gaps) == 309
    assert [sum(r[key]["gap"] > 30 for r in gaps) for key in "ab"] == [9, 12]


def controls():
    for key, n, t in [
        ("elbow-play", 0, 1),
        ("elbow-release", 5, None),
        ("lip-release", None, None),
        ("inset-release", 4, 15),
    ]:
        data = read(key)
        changes = {}
        shifts = Counter()
        assert len(data["first"]) == 1750
        for move, action, at, a, b in data["first"]:
            if a[0] != b[0]:
                changes[move, action, at] = (a[0], b[0])
            elif a != b:
                shifts[b[1] - a[1]] += 1
        assert len(data["counter"]) == 49 and all(a == b for _, a, b in data["counter"])
        assert len(data["practice"]) == 49
        times = Counter()
        moved = 0
        different = []
        for i, old, new in data["practice"]:
            if [r["key"] for r in old] != [r["key"] for r in new]:
                different.append(i)
                continue
            delta = [b["wall"] - a["wall"] for a, b in zip(old, new)]
            times.update(delta)
            moved += any(delta)
        print(key, len(changes), shifts, times, moved, different)
        if n is not None:
            assert len(changes) == n
        if t is not None:
            assert sum(shifts.values()) == t and all(abs(i) == 1 for i in shifts)
        if key == "inset-release":
            assert changes == {
                ("cross", direction, i): ("hit", "miss")
                for direction in ["left", "still"]
                for i in [47, 48]
            }
            for m, c, result, start, end in [
                ("cross", "ward", "parry", 37, 80),
                ("high", "still", "miss", 65, 108),
            ]:
                assert [
                    at
                    for move, action, at, _, b in data["first"]
                    if (move, action, b[0]) == (m, c, result)
                ] == list(range(start, end + 1))


def moving():
    data = read("inset-move-hold")
    assert data["labels"] == ["rim", "lift", "lip", "inset"] and len(data["rows"]) == 1024
    for i, tag in enumerate(data["labels"]):
        gaps = []
        probes = 0
        short = long = extra = 0
        for ref, all_rows in data["rows"]:
            tick, gap, _, _, cost = all_rows[i]
            probes += cost
            hits = ref["hits"]
            if tick >= 0:
                assert gap >= 0
                gaps.append(gap)
                extra += hits == 0
            elif hits >= 4:
                long += 1
            elif hits:
                short += 1
        gaps.sort()
        result = [
            len(gaps),
            short,
            long,
            extra,
            sum(x > 30 for x in gaps),
            gaps[ceil(0.95 * len(gaps)) - 1],
            max(gaps),
            probes,
        ]
        print("Moving", tag, *result)
        if tag == "inset":
            assert result[1:6] == [4, 5, 13, 1, 18.976]
    plays = read("inset-play-hold")
    for tag, rounds in plays.items():
        assert len(rounds) == 96
        all_events = [r for ev in rounds for r in ev]
        body = [r[2] for r in all_events if r[2] >= 0]
        print("Practice", tag, len(all_events), len(body), sum(x > 30 for x in body), max(body))
    print(
        "New sequence",
        [
            i + 700
            for i, (a, b) in enumerate(zip(plays["rim"], plays["inset"]))
            if [r[0] for r in a] != [r[0] for r in b]
        ],
    )
    cost = read("inset-cost")
    for setting in cost["settings"]:
        assert len(setting["samples"]) == 10
        print(setting["k"], setting["prune"], round(median(setting["samples"]), 2))


def surface():
    grid = read("inset-grid")
    assert grid["count"] == 48 and len(grid["rows"]) == 1575
    actual = read("inset-release")
    matched = [r for r in actual["first"] if r[1] != "ward"]
    table = {}
    for a, b in zip(grid["rows"], matched):
        assert a[:5] == [*b[:3], b[3][0], b[4][0]]
        k = tuple(a[:3])
        assert k not in table
        table[k] = a
    by_outcome = Counter((r[4], bool(r[5])) for r in table.values())
    assert by_outcome == {
        ("hit", True): 925,
        ("hit", False): 6,
        ("miss", True): 3,
        ("miss", False): 641,
    }
    print("Sidesteps", by_outcome)
    failures = {k for k, r in table.items() if (r[4] == "hit") != bool(r[5])}
    changed = {k for k, r in table.items() if r[3] != r[4]}
    assert len(changed) == 4 and not failures.intersection(changed)
    probe = {}
    for sample in read("inset-review"):
        k = sample["move"], sample["choice"], sample["at"]
        probe[k] = sample
        assert bool(sample["hits"]) == bool(table[k][5])
        assert (sample["tick"] >= 0) == (table[k][4] == "hit")
    assert set(probe) == failures | changed | {("cross", "right", i) for i in (68, 69)}
    assert probe["cross", "right", 68]["hits"] == 0 and probe["cross", "right", 69]["hits"] == 138
    assert max(float(probe[k]["registered"]) for k in failures) == 29.548


if __name__ == "__main__":
    arm()
    controls()
    moving()
    surface()
