"""Check survivors, complete hit sets, prefix consistency and paired clocks."""

import argparse
import json
from statistics import median
from itertools import product
from crowd import GROUPS, LEVELS, PAIRS, groups
from digits import quantize
from swing_cases import HERE, load, reference

MODES = ("all", "start", "reach", "one", "four")
KEYS = "ABCDE"


def subsets(values, size):
    if type(values) is not list or any(type(k) is not int or not 0 <= k < size for k in values):
        raise ValueError("Invalid target id")
    if values != sorted(set(values)):
        raise ValueError("Duplicate or unordered target")
    return set(values)


def score(truth, capture):
    entries = capture["rows"]
    if len(entries) != 8 or len(truth) != 2:
        raise ValueError("Crowd coverage")
    result = dict(version=capture["version"])
    for idx, ((label, size), (n, full, trials)) in enumerate(
        zip(product(GROUPS, LEVELS), entries, strict=True)
    ):
        if n != size or len(trials) != 5:
            raise ValueError("Different block")
        runs = truth[idx // 4]
        times = {k: [] for k in KEYS}
        for j, block in enumerate(trials):
            for want, (key, total, count, hits, flags) in zip(KEYS[j:] + KEYS[:j], block, strict=True):
                if key != want or total <= 0 or [count, hits, flags] != full[KEYS.index(key)][2:5]:
                    raise ValueError("Order or survivor count")
                times[key].append(total)
        bucket = result.setdefault(label, {})[str(size)] = {}
        for m, (want, (key, _, count, hits, flags, details)) in enumerate(zip(KEYS, full, strict=True)):
            if want != key or len(details) != PAIRS:
                raise ValueError("Wrong strategy")
            queued = landed = miss = extra = bad = 0
            first = None
            for j, (rows, (kept, positive)) in enumerate(zip(runs, details, strict=True)):
                if (
                    len(rows) != 128
                    or any(k[0] not in ("hit", "clear") for k in rows)
                    or rows[0][0] != "hit"
                ):
                    raise ValueError("Invalid answer")
                maxi = entries[(idx // 4) * 4 + 3][1][m][5][j]
                if [kept, positive] != [[v for v in col if v < size] for col in maxi]:
                    raise ValueError("Verdict depends on crowd size")
                expected = {i for i, r in enumerate(rows[:size]) if r[0] == "hit"}
                pending = subsets(kept, size)
                actual = subsets(positive, size)
                if not actual <= pending or key == "A" and len(pending) != size:
                    raise ValueError("Survivor list")
                queued += len(pending)
                landed += len(actual)
                miss += len(expected - actual)
                extra += len(actual - expected)
                bad += len(pending - expected)
                if first is None and expected != actual:
                    first = [j, min(expected ^ actual)]
            if queued != count or landed != hits or not 0 <= flags <= count:
                raise ValueError("Count mismatch")
            bucket[MODES[m]] = dict(
                kept=count,
                hit=hits,
                miss=miss,
                false_hit=extra,
                unneeded=bad,
                first=first,
                wide=flags,
                us=round(median(times[key]) / PAIRS, 2),
                faster=sum(x < y for x, y in zip(times[key], times["A"])),
            )
    return result


def archived(path):
    expected = load(HERE / "crowd-truth.json.gz")
    panel = groups()
    for group, row, target in product(range(2), [0, 2, 5, 12, 17, 23], [0, 1, 20, 127]):
        case = panel[group][row]
        answer = reference(quantize(dict(case["attack"], target=case["others"][target])))
        if answer != expected[group][row][target]:
            raise ValueError("Reference changed")
    return score(expected, load(path))


if __name__ == "__main__":
    cli = argparse.ArgumentParser()
    cli.add_argument("--write", action="store_true")
    cli.add_argument("--local", action="store_true")
    args = cli.parse_args()
    if args.local and args.write:
        raise SystemExit("Keep local clocks separate")
    base = HERE if not args.local else HERE.parents[1] / ".local/impact"
    result = archived(base / "crowd-runs.json.gz")
    out = base / "crowd.json"
    if args.write or args.local:
        out.write_bytes((json.dumps(result, indent=2) + "\n").encode())
    elif result != json.loads(out.read_bytes()):
        raise SystemExit("Different survivors or clocks")
    for label, size in product(GROUPS, LEVELS):
        block = result[label][str(size)]
        print(label, size, [(k, d["miss"], d["us"], d["faster"]) for k, d in block.items()])
