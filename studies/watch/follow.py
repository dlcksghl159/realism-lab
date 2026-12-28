"""Compare four route policies on the same target motion. Python standard library."""

from collections import Counter, defaultdict
from gzip import compress, decompress
from itertools import product
import argparse
import json
import math
from statistics import median
from acquire_follow import CACHE, FILES, HERE, RATES, paths, hashes

METHODS = ("strict", "threshold", "queue", "join")


def summarize(rate, settings, rows):
    start, side, speed, delay, switch, method = settings
    assert method in METHODS
    point = start, 0
    first = None
    metrics = Counter()
    total = 0
    for (
        _,
        t,
        x,
        encounter,
        issued,
        applied,
        dropped,
        stale,
        invalid,
        blocked,
        contact,
        bx,
        bz,
    ) in rows:
        phase = (1800 + t * speed / rate) % 7200
        active = 0 if not switch or t < 2 * rate else 1 if 2 * t < 5 * rate else 2
        assert active == encounter
        sign = -side if active == 2 else side
        assert abs(x - sign * (1800 - abs(phase - 3600))) <= 0.501
        px, pz = point
        d = math.hypot(x - bx, 6000 - bz)
        length = math.hypot(x - px, 6000 - pz)
        reverse = ((bx - px) * (x - px) + (bz - pz) * (6000 - pz)) < -length
        assert math.hypot(px - bx, pz - bz) <= 2500 / rate + 1.42
        metrics.update(
            issued=issued,
            applied=applied,
            dropped=dropped,
            stale=stale,
            bad=invalid,
            blocked=blocked,
            collisions=contact,
            idle_motion=int(active == 1 and (bx, bz) != point),
            away=int(reverse and active != 1),
            beyond=int(reverse and active != 1 and pz > 3550),
        )
        if first is None and active != 1 and d <= 350:
            first = t + 1
        if t >= 6 * rate:
            total += d
        point = bx, bz
    metrics["outstanding"] = (
        metrics["issued"]
        - metrics["applied"]
        - metrics["dropped"]
        - metrics["bad"]
        - metrics["blocked"]
    )
    assert metrics["outstanding"] >= 0
    return dict(**metrics, approach_ticks=first, late_mm=round(total / (4 * rate), 6))


def per_rate(rate, raw, manifest):
    runs = paths(rate, raw, manifest)
    assert len(runs) == 384
    return [[rate, *info, summarize(rate, info, rows)] for info, rows in runs.items()]


def ranges(values):
    values = list(values)
    if not values:
        return None
    return [round(v, 6) for v in (min(values), median(values), max(values))]


def group(rows):
    data = defaultdict(dict)
    for hz, x, d, v, delay, switch, policy, value in rows:
        data[(hz, x, d, v, delay, switch)][policy] = value
    assert len(data) * 4 == len(rows) and all(
        set(p) == set(METHODS) for p in data.values()
    )
    out = {}
    for m in METHODS:
        times = [(k[0], v[m]) for k, v in data.items()]
        sums = {
            key: sum(r[key] for h, r in times)
            for key in times[0][1]
            if key not in ("approach_ticks", "late_mm")
        }
        arrivals = [
            r["approach_ticks"] / h for h, r in times if r["approach_ticks"] is not None
        ]
        out[m] = dict(
            attempts=len(times),
            arrived=len(arrivals),
            first_s=ranges(arrivals),
            late_m=ranges(v["late_mm"] / 1000 for h, v in times),
            away_s=ranges(v["away"] / h for h, v in times),
            beyond_s=ranges(v["beyond"] / h for h, v in times),
            totals=sums,
        )
        if m != "join":
            diff = [
                (v["join"]["late_mm"] - v[m]["late_mm"]) / 1000 for v in data.values()
            ]
            out[m].update(
                join_better=sum(x < 0 for x in diff),
                join_worse=sum(x > 0 for x in diff),
                join_minus_this_m=ranges(diff),
            )
    return out


def compare(rows):
    assert len(rows) == 384 * len(RATES)
    results = {"all": group(rows)}
    for velocity, code in product((900, 1800), ("tick", "short", "long")):
        chosen = [
            r
            for r in rows
            if r[3] == velocity
            and r[4]
            == dict(tick=1, short=math.ceil(r[0] / 8), long=math.ceil(r[0] / 4))[code]
        ]
        assert len(chosen) == 384
        results[f"{velocity}/{code}"] = group(chosen)
    for s in [False, True]:
        results["switch" if s else "constant"] = group([r for r in rows if r[5] is s])
    return results


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--full", action="store_true", help="Recompute from all local captures"
    )
    parser.add_argument("--write", action="store_true")
    args = parser.parse_args()
    if not __debug__:
        raise ValueError("Enable assertions")
    store = HERE / "follow.json.gz"
    if args.full or args.write:
        meta = json.loads((CACHE / "manifest.json").read_bytes())
        rows = []
        for rate in RATES:
            source = (CACHE / f"{rate}.gz").read_bytes()
            rows.extend(per_rate(rate, source, meta))
            if args.write and rate == 24:
                (HERE / "follow-24.jsonl.gz").write_bytes(source)
        result = dict(manifest=meta, rows=rows)
        if args.write:
            store.write_bytes(
                compress(json.dumps(result, separators=(",", ":")).encode(), mtime=0)
            )
        assert result == json.loads(decompress(store.read_bytes()))
    else:
        saved = json.loads(decompress(store.read_bytes()))
        meta, rows = saved["manifest"], saved["rows"]
        assert hashes(FILES) == meta["inputs"]
        assert (
            per_rate(24, (HERE / "follow-24.jsonl.gz").read_bytes(), meta) == rows[:384]
        )
    report = compare(rows)
    output = HERE / "follow.json"
    if args.write:
        output.write_bytes(
            (json.dumps(report, indent=2, sort_keys=True) + "\n").encode()
        )
    assert json.loads(output.read_bytes()) == report
    for key, stats in report["all"].items():
        print(key, stats)


if __name__ == "__main__":
    main()
