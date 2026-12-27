"""Validate complete matched GPU sessions and quantify paired within-round costs."""

import argparse
from collections import Counter, defaultdict
import csv
import json
from pathlib import Path
from statistics import median

HERE = Path(__file__).resolve().parent
CACHE = HERE.parents[1] / ".local" / "runtime"
METHODS = ("mean", "variance", "four")


def quant(values, fraction):
    data = sorted(values)
    i = (len(data) - 1) * fraction
    a = int(i)
    return data[a] + (i - a) * (data[min(len(data) - 1, a + 1)] - data[a])


def load(folder):
    info = json.loads((folder / "device.json").read_bytes())
    sessions = info["sessions"]
    if len(sessions) != 3 or len({r["renderer"] for r in sessions}) != 1:
        raise ValueError("Require three sessions on the same GPU")
    for s in sessions:
        if s["count"] != 108 or not (0 <= s["maxRatio"] <= 1):
            raise ValueError("Numerical checks failed")
    if any(
        info[k] != v
        for k, v in dict(draws=4, width=1920, height=1080, repeats=72, warmups=24).items()
    ):
        raise ValueError("Unexpected experiment parameters")
    groups = defaultdict(dict)
    order = Counter()
    with (folder / "measurements.csv").open("r", newline="", encoding="utf8") as f:
        for row in csv.DictReader(f):
            session, b, rep, pos, angle, elapsed = (
                int(row[k])
                for k in ("session", "block", "round", "order", "light_index", "elapsed_ns")
            )
            member = row["method"]
            if (
                session not in range(3)
                or b not in (4, 16)
                or rep not in range(info["repeats"])
                or elapsed <= 0
            ):
                raise ValueError("Invalid timing")
            if angle != ((rep + info["warmups"]) * 13 + session * 17) % 49 or pos not in range(3):
                raise ValueError("Unknown lighting or execution order")
            g = groups[session, b, rep]
            if member not in METHODS or member in g or pos in [p for p, _ in g.values()]:
                raise ValueError("Duplicate or invalid timing")
            g[member] = (pos, elapsed * 1e-6 / info["draws"])
            order[session, b, member, pos] += 1
    if len(groups) != len(sessions) * 2 * info["repeats"] or any(
        len(g) != 3 for g in groups.values()
    ):
        raise ValueError("Incomplete session")
    if len(order) != 54 or set(order.values()) != {info["repeats"] // 3}:
        raise ValueError("Unbalanced order")
    return {k: {m: v for m, (_, v) in g.items()} for k, g in groups.items()}


def describe(groups):
    def method(name):
        absolute = [r[name] for r in groups]
        per_pair = [r[name] - r["mean"] for r in groups]
        ratios = [r[name] / r["mean"] for r in groups]
        return dict(
            median_ms=round(median(absolute), 6),
            p95_ms=round(quant(absolute, 0.95), 6),
            median_delta_ms=round(median(per_pair), 6),
            median_ratio=round(median(ratios), 4),
            slower=sum(d > 0 for d in per_pair),
        )

    return dict(pairs=len(groups), **{name: method(name) for name in METHODS})


def analyze(folder):
    rows = load(folder)
    result = {"matched_triples": len(rows), "blocks": {}}
    for b in (4, 16):
        outcome = describe([r for (_, block, _), r in rows.items() if block == b])
        outcome["by_session"] = [
            describe([r for (i, block, _), r in rows.items() if i == j and b == block])
            for j in range(3)
        ]
        result["blocks"][str(b)] = outcome
    return result


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--live-cache", action="store_true")
    args = p.parse_args()
    folder = CACHE if args.live_cache else HERE / "snapshot"
    summary = analyze(folder)
    path = folder / "summary.json"
    if args.live_cache:
        path.write_text(json.dumps(summary, indent=2) + "\n", encoding="utf8")
    elif summary != json.loads(path.read_bytes()):
        raise SystemExit("Snapshot differs from timings")
    for block, values in summary["blocks"].items():
        print(block, {k: v for k, v in values.items() if k != "by_session"})
