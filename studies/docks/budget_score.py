"""Check the recorded WebGL frames. Keep the six conditions paired within each view."""

from argparse import ArgumentParser
from collections import Counter
from itertools import product
import gzip
import json
from math import ceil, isfinite
from pathlib import Path
from statistics import median

HERE = Path(__file__).resolve().parent
CACHE = HERE.parents[1] / ".local/docks/budget"
# Output, physical scale, original virtual scale.
SIZES = (
    ((390, 844), (183, 397), (602, 1302)),
    ((844, 390), (397, 183), (732, 338)),
    ((1280, 720), (602, 338), (602, 338)),
    ((1920, 1080), (810, 456), (602, 338)),
)
SHOTS = [
    (1, 0, 0),
    (80, 0, -1),
    (127, 1, 1),
    (220, 1, 2),
    (328, 2, -1),
    (434, 3, 3),
    (435, 3, 3),
]
ARMS = ("planar", "bare_planar", "horizon", "bare_horizon", "logical", "analytic")
TRACES = ("mirror", "trees_planar", "trees_horizon", "interaction", "sizing", "field")
CELLS = list(product(range(3), range(2), range(7)))


def encode(data):
    return (
        json.dumps(data, indent=2, ensure_ascii=False, allow_nan=False) + "\n"
    ).encode()


def load():
    return json.loads(gzip.decompress((HERE / "budget.json.gz").read_bytes()))


def read_capture():
    return [json.loads((CACHE / f"trials/{i}.json").read_bytes()) for i in range(12)]


def inspect(trials):
    assert len(trials) == 12
    stamp = set()
    groups = {}
    archive = []
    for i, trial in enumerate(trials):
        session = trial["session"]
        view = trial["index"]
        info = trial["info"]
        assert session == i // 4 and view == (i + session) % 4
        target, scaled, old = SIZES[view]
        assert (info["width"], info["height"]) == target
        assert info["bits"] > 0
        stamp.add(
            (
                trial["cross.pck"],
                trial["cross.wasm"],
                trial["browser"],
                info["renderer"],
                info["bits"],
            )
        )
        rows, samples = trial["rows"], trial["samples"]
        assert len(rows) == 84 and len(samples) == 2016
        for j, row in enumerate(rows):
            stop, run = divmod(j, 12)
            block, index = divmod(run, 6)
            assert len(row) == 17 and row[:6] == [stop, *SHOTS[stop], block, index]
            arm = row[6]
            assert arm == ([0, 1, 5, 2, 4, 3][index] + 2 * session + block + stop) % 6
            expected = (0, 0) if arm in (2, 3) else old if arm == 4 else scaled
            assert tuple(row[7:9]) == expected
            assert all(isfinite(x) for x in row[9:])
            assert row[9:] == rows[stop * 12][9:]
            assert 0 < row[9] < 180
            key = view, session, block, stop, arm
            assert key not in groups
            draws = []
            times = []
            for k in range(24 * j, 24 * j + 24):
                seq, n, ns = samples[k]
                assert (
                    seq == k and type(n) is int and type(ns) is int and n > 0 and ns > 0
                )
                draws.append(n)
                times.append(ns)
            groups[key] = times
            archive.append(
                (view, session, block, stop, arm, index, min(draws), max(draws))
            )
    assert len(groups) == 1008 and len(stamp) == 1
    for size, shot in product(range(4), range(7)):
        runs = [t for t in archive if t[0] == size and t[3] == shot]
        assert len(runs) == 36
        assert len(set((r[4], r[5]) for r in runs)) == 36
        prior = Counter((r[4], s[4]) for r, s in zip(runs, runs[1:]) if s[5])
        assert len(prior) == 30 and set(prior.values()) == {1}
    return groups, archive


def rank95(values):
    return sorted(values)[ceil(len(values) * 0.95) - 1]


def contrast(c):
    p, empty, h, plain, legacy, analytic = c
    return (
        p - h,
        p - empty,
        h - plain,
        (p - empty) - (h - plain),
        p - legacy,
        p - analytic,
    )


def millis(ns):
    return round(ns / 1_000_000, 7)


def summary(d):
    assert len(d) == 42
    return dict(
        median=millis(median(d)),
        positive=sum(cost > 0 for cost in d),
        zero=d.count(0),
        negative=sum(cost < 0 for cost in d),
        min=millis(min(d)),
        min_at=CELLS[d.index(min(d))],
        max=millis(max(d)),
        max_at=CELLS[d.index(max(d))],
        by_session=[millis(median(d[i : i + 14])) for i in (0, 14, 28)],
        by_view=[millis(median(d[i::7])) for i in range(7)],
    )


def eligible(pairs):
    return pairs["positive"] >= 32 and pairs["median"] >= 0.5


def compute(trials):
    groups, archive = inspect(trials)
    result = {}
    for i, (size, mirror, old) in enumerate(SIZES):
        values = {}
        for k, name in enumerate(ARMS):
            times = [time for key in CELLS for time in groups[(i, *key, k)]]
            assert len(times) == 1008
            draws = [run[6:] for run in archive if run[0] == i and run[4] == k]
            values[name] = dict(
                median=millis(median(times)),
                p95=millis(rank95(times)),
                draws=[min(d[0] for d in draws), max(d[1] for d in draws)],
            )
        changes = [
            contrast([median(groups[(i, *pair, arm)]) for arm in range(6)])
            for pair in CELLS
        ]
        ranks = {
            name: summary([group[j] for group in changes])
            for j, name in enumerate(TRACES)
        }
        result["x".join(map(str, size))] = dict(
            physical=mirror,
            logical=old,
            arms=values,
            paired=ranks,
            offer_horizon=eligible(ranks["mirror"]),
        )
    return result


if __name__ == "__main__":
    cli = ArgumentParser(description=__doc__)
    cli.add_argument(
        "--capture",
        action="store_true",
        help="read the local recordings and write results to .local/docks/budget",
    )
    record = cli.parse_args().capture
    runs = read_capture() if record else load()
    data = compute(runs)
    if record:
        raw = json.dumps(runs, separators=(",", ":"), allow_nan=False).encode()
        (CACHE / "budget.json.gz").write_bytes(gzip.compress(raw, 9, mtime=0))
        (CACHE / "budget-summary.json").write_bytes(encode(data))
    else:
        assert encode(data) == (HERE / "budget-summary.json").read_bytes()
    print("24,192 timed frames in 168 matched blocks")
    for size, b in data.items():
        print(
            size,
            "p50 / p95",
            [(round(a["median"], 3), round(a["p95"], 3)) for a in b["arms"].values()],
        )
        print(
            [(k, round(v["median"], 3), v["negative"]) for k, v in b["paired"].items()]
        )
        print("Horizon clears spending rule", b["offer_horizon"])
