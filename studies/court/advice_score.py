"""Audit every command opportunity and delayed reading with the installed skill."""

from collections import Counter
import csv
import gzip
from pathlib import Path
from types import SimpleNamespace
import sys

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parents[1] / "skills/realism-lab/scripts"))
from prompts import measure  # noqa: E402

KEYS = ["ward", "slip", "slash"]
GOAL = dict(ward="parry", slip="miss", slash="score")
RULES = ["old", "preview", "directed", "room"]


def read(group):
    text = "route key move hero pending out wait change".split()
    real = "side forward dist incoming facing drift push boost r space".split()
    with gzip.open(HERE / f"advice-{group}.csv.gz", "rt", encoding="utf8") as f:
        for item in csv.DictReader(f):
            r = SimpleNamespace(
                **{k: v if k in text else float(v) if k in real else int(v) for k, v in item.items()}
            )
            assert r.key in KEYS and r.ok == (r.fired and r.out == GOAL[r.key])
            if r.key == "slip":
                assert r.wait in ("miss", "hit")
                assert r.room == (56 <= r.age <= 115 and r.space >= 0.51)
            else:
                assert r.wait == "-" and r.room == r.directed
            for rule in RULES:
                assert getattr(r, rule) in (0, 1)
            yield r


def split(rows):
    block = []
    for r in rows:
        if block:
            a = block[-1]
            if (
                a.route != r.route
                or a.key != r.key
                or a.change != "-"
                or (a.side, a.forward) != (r.side, r.forward)
                or r.wall != a.wall + 1
            ):
                yield block
                block = []
        block.append(r)
    if block:
        yield block


def recording(block, rule):
    return dict(
        id=f"{block[0].route}-{block[0].wall}",
        rows=[
            [
                r.wall,
                getattr(r, rule),
                r.fired,
                int(r.out == GOAL[r.key]),
                None if r.wait == "-" else int(r.wait == "miss"),
            ]
            for r in block
        ],
    )


def tally(blocks, rule, delay=0):
    totals = Counter()
    longest = Counter()
    for block in blocks:
        r = measure(recording(block, rule), delay)
        r.pop("id")
        r.pop("delay")
        k = block[0].route
        longest[k] = max(longest[k], r.pop("longest_run"))
        totals.update(r)
    useful = sorted(v for v in longest.values() if v)
    totals["longest_mid"] = useful[(len(useful) - 1) // 2] if useful else 0
    totals["any_run"] = len(useful)
    totals["traces"] = len(longest)
    assert totals["shown"] == sum(
        totals[k] for k in ["worked", "failed", "no_command", "unobserved"]
    )
    return totals


def result(group, rows):
    pairs = {(r.route, r.wall) for r in rows}
    n = len({r.route for r in rows})
    assert n == dict(keys=92, analog=144, fresh=144, transfer=384)[group]
    assert len(pairs) == len(rows)
    print(
        group,
        n,
        len(rows),
        sum(r.replay for r in rows),
        "late",
        len({r.route for r in rows if r.key != "slash" and r.wall - r.age >= 240}),
    )
    for key in KEYS:
        sample = [r for r in rows if r.key == key]
        blocks = list(split(sample))
        for rule in RULES:
            t = tally(blocks, rule)
            worked = sum(r.ok and getattr(r, rule) for r in sample)
            assert worked == t["worked"] and worked + t["successful_hidden"] == sum(
                r.ok for r in sample
            )
            assert t["helped"] == sum(r.ok and r.wait == "hit" and getattr(r, rule) for r in sample)
            overlap = sum(r.ok and r.old and getattr(r, rule) for r in sample)
            print(
                key,
                rule,
                t["shown"],
                worked,
                t["no_command"],
                t["failed"],
                overlap,
                t["helped"],
                t["helped_hidden"],
                t["worse"],
                t["any_run"],
                t["traces"],
                t["longest_mid"],
            )
        if group != "transfer":
            continue
        for rule in ("old", "room"):
            for delay in (3, 6, 12, 24):
                t = tally(blocks, rule, delay)
                print(
                    key,
                    rule,
                    "shift",
                    delay,
                    t["worked"],
                    t["failed"] + t["no_command"],
                    t["unobserved"],
                )


if __name__ == "__main__":
    for group in ("keys", "analog", "fresh", "transfer"):
        result(group, list(read(group)))
