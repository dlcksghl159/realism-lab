"""Keep every wagon distinct. Check the compact JS field against both full graphs."""

import argparse
from collections import Counter
from itertools import permutations
import json
import math
from pathlib import Path
import subprocess

HERE = Path(__file__).resolve().parent
PAIRS = tuple(permutations(range(3), 2))


def goals(fleet, destination, order):
    extra = sorted(set(fleet) - set(order))
    # Orientation in this reader is from the end stop to the locomotive.
    for permutation in permutations(extra):
        for n in range(len(extra) + 1):
            if max(n, len(extra) - n) > 4:
                continue
            rows = ["".join(permutation[:n]), "".join(permutation[n:])]
            rows.insert(destination, order[::-1])
            yield tuple(rows)


def neighbours(rows, limit):
    for source, dest in PAIRS:
        limit_here = min(limit, len(rows[source]), 4 - len(rows[dest]))
        for n in range(1, limit_here + 1):
            moved = list(rows)
            moved[dest] += moved[source][-n:]
            moved[source] = moved[source][:-n]
            # The interface encodes source, destination and group size.
            yield 6 * source + 2 * dest + n - 1, tuple(moved)


def sweep(roots, limit):
    result = dict.fromkeys(roots, 0)
    queue = list(result)
    for here in queue:
        depth = result[here] + 1
        for _, there in neighbours(here, limit):
            if there not in result:
                result[there] = depth
                queue.append(there)
    return result


def compare(job):
    fleet = "".join(job["start"])
    total = len(fleet)
    n = sum(0 <= total - a - b <= 4 for a in range(5) for b in range(5)) * math.factorial(total)
    order = job["order"]
    track = job["track"]
    table = job["table"]
    roots = set(goals(fleet, track, order))
    single, duo = [sweep(roots, i) for i in [1, 2]]
    assert len(duo) == n
    assert set(single) == set(duo)
    observed = Counter()
    mask = str.maketrans({item: "." for item in set(fleet) - set(order)})
    edges = 0
    for rows, turns in duo.items():
        assert (rows[track] == order[::-1]) == (turns == 0)
        key = "/".join(row[::-1] for row in rows).translate(mask)
        legal = best = solo = 0
        for move, there in neighbours(rows, 2):
            edges += 1
            bit = 1 << move
            legal |= bit
            if duo[there] + 1 == turns:
                best |= bit
            if move % 2 == 0 and single[there] + 1 == single[rows]:
                solo |= bit
        row = [turns, legal, best, single[rows], solo]
        if row != table[key]:
            raise AssertionError((rows, key, row, table[key]))
        observed[key] += 1
    assert set(observed) == set(table)
    assert set(observed.values()) == {math.factorial(total - len(order))}
    print(job["id"], n, "distinct states", edges, "actions", flush=True)
    return n, edges


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--short", action="store_true", help="Test only jobs with up to five wagons")
    args = p.parse_args()
    js = subprocess.run(
        ["node", HERE / "jobs.mjs", "--tables"], check=True, capture_output=True, timeout=100
    )
    jobs = [json.loads(line) for line in js.stdout.splitlines()]
    catalog = json.loads((HERE / "jobs.json").read_bytes())
    assert [r["id"] for r in catalog["data"]] == [j["id"] for j in jobs]
    checked = steps = positions = 0
    for job in jobs:
        if args.short and len("".join(job["start"])) > 5:
            continue
        n, e = compare(job)
        checked += 1
        positions += n
        steps += e
    print("Verified", checked, "jobs,", positions, "positions,", steps, "action results")


if __name__ == "__main__":
    main()
