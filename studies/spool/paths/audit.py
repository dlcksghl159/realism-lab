"""Post-analysis checks for the public input archive. No names or trajectories in the output."""
import argparse
from bisect import bisect_left
from collections import Counter, defaultdict
import csv
from fractions import Fraction
from pathlib import Path
import urllib.request

import collect as c


def winner(points, drags):
    nx, ny = sum(points), sum(drags)
    losses = [(nx-sum(points[:i+1]))*ny + sum(drags[:i+1])*nx for i in range(len(c.CUTS))]
    return c.CUTS[losses.index(min(losses))]


def minus(whole, one):
    return [a-b for a, b in zip(whole, one, strict=True)]


def elapsed(trial, device):
    """First delivered point exceeding a radius. Only on an accepted single drag."""
    mobile = device == "TOUCH"
    data = trial["touchEvents" if mobile else "mouseEvents"]
    hit = {}
    first = None
    for event in data:
        kind = event["e"]
        if kind in ("mousedown", "touchstart"):
            first = event
        if first is None or kind == "mouseclick":
            continue
        a = c.xy(first["fingers"][0]["pt"] if mobile else first["p"])
        b = c.xy(event["fingers"][0]["pt"] if mobile else event["p"])
        distance = c.math.dist(a, b)
        for cut in (6, 12, 24, 32, 48, 64):
            if cut not in hit and distance > cut:
                hit[cut] = event["t"] - first["t"]
        if kind in ("mouseup", "touchend"):
            break
    return hit


def onset_summary(delays):
    result = []
    for (device, part, cut), pairs in sorted(delays.items()):
        times = sorted(t for t, diff in pairs if t is not None)
        diff = sorted(diff for t, diff in pairs if t is not None)
        n = len(diff)
        assert min(diff) >= 0
        result.append((device, part, cut, len(pairs), n, times[(n-1)//2], diff[(n-1)//2],
                       diff[(9*n-1)//10], diff.count(0), sum(1 for t in diff if t > 50)))
    return result


def audit(rows):
    # Count selected occurrences and label each session's coarse distance bins.
    # IDs and per-session arrays remain local, for paired and omission checks.
    by_unit = defaultdict(list)
    conditions = Counter()
    starts = Counter()
    delays = defaultdict(list)
    lengths = Counter()
    trials = Counter()
    records = Counter()
    ledger = defaultdict(Counter)
    for (person, session, device, task, part), block in rows:
        if block["skipped"] or block["practice"] or part not in {"0", "1"}:
            continue
        idx = int(part)
        unit = (person, session)
        root = device, task, idx
        cap = (25, 30)[idx]
        data = block["trials"]
        lengths[(*root, len(data), block["blockEndStatus"])] += 1
        kept = []
        for ordinal, trial in enumerate(data):
            zone = "opening" if ordinal < cap else "later"
            target = trial["target"]
            spec = target["amplitude"], target["width"]
            conditions[(*root, *spec, zone)] += 1
            facts = ledger[(*root, zone)]
            facts["n"] += 1
            facts["outlier"] += int(bool(trial["isOutlier"]))
            facts["repeat_index"] += int(any(t["index"] == trial["index"] for t in data[:ordinal]))
            try:
                record = c.measure(trial, device, task)
            except (KeyError, IndexError, TypeError, ValueError):
                record = "invalid_fields"
            if isinstance(record, str):
                trials[(*root, record)] += 1
                continue
            trials[(*root, c.VALID)] += 1
            status, end, peak, _ = record
            i, j = bisect_left(c.CUTS, end), bisect_left(c.CUTS, peak)
            records[(*root, status, c.LABELS[i], c.LABELS[j])] += 1
            if task == "Pointing":
                pairs = c.contacts(trial, device == "TOUCH")
                active, = [e["t"] for e in trial["taskEvents"] if e["e"] == "startAreaActive"]
                starts[(*root, "at_second" if active == pairs[-1][0] else "before")] += 1
            else:
                hits = elapsed(trial, device)
                for cut in (6, 12, 24, 32, 48, 64):
                    assert (cut in hits) == (peak > cut)
                    delays[device, idx, cut].append((hits[cut], hits[cut]-hits[6])
                                                     if cut in hits else (None, None))
            kept.append((ordinal, j))
            facts["included"] += 1
        by_unit[(device, unit, task, idx)].append(kept)
    return by_unit, ledger, conditions, lengths, starts, trials, records, delays


def compare(table, counts, order):
    with table.open(encoding="utf8") as f:
        data = csv.reader(f, delimiter="\t")
        assert list(next(data)) == order
        raw = {tuple(row[:-1]): int(row[-1]) for row in data}
    assert raw == {tuple(map(str, k)): v for k, v in counts.items()}


def effects(by_unit):
    selections = Counter()
    coverage = []
    results = []
    bins = len(c.LABELS)
    tasks = ("Pointing", "Dragging")
    for device in ("DESKTOP", "TOUCH"):
        people = {unit for d, unit, _, _ in by_unit if d == device}
        keys = [(t, b) for t in tasks for b in (0, 1)]
        unique = {u for u in people if all(len(by_unit[(device, u, *k)]) == 1 for k in keys)}
        repeat = {u for u in people if any(len(by_unit[(device, u, *k)]) > 1 for k in keys)}
        paired = {u for u in unique if all(
            any(pos < (25, 30)[b] for pos, _ in by_unit[(device, u, t, b)][0]) for t, b in keys)}
        coverage.append((device, len(people), len(repeat), len(unique), len(paired)))
        for view, units in (("all", people), ("paired", paired)):
            units = sorted(units)
            counts = {}
            total = {}
            for t, b in keys:
                sub = []
                for u in units:
                    hist = [0]*bins
                    for block in by_unit[(device, u, t, b)]:
                        for pos, j in block:
                            if view == "all" or pos < (25, 30)[b]:
                                hist[j] += 1
                    sub.append(hist)
                counts[t, b] = sub
                total[t, b] = list(map(sum, zip(*sub)))
            for b in (0, 1):
                x = total["Pointing", b]
                y = total["Dragging", b]
                for i, radius in enumerate(c.CUTS):
                    a, n = sum(x[i+1:]), sum(x)
                    z, m = sum(y[:i+1]), sum(y)
                    loss = (Fraction(a, n) + Fraction(z, m))/2
                    results.append((device, view, b, radius, a, n, z, m, f"{float(100*loss):.6f}"))
                for points, drags in zip(counts["Pointing", b], counts["Dragging", b], strict=True):
                    radius = winner(minus(x, points), minus(y, drags))
                    selections[device, view, b, radius] += 1
    return selections, coverage, results


def save(out, name, head, rows):
    with (out / f"{name}.tsv").open("x", encoding="utf8", newline="") as f:
        wr = csv.writer(f, delimiter="\t", lineterminator="\n")
        wr.writerow(head)
        wr.writerows(rows)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("out", type=Path)
    parser.add_argument("--archive", type=Path, help="Optional local copy of the pinned .tar.gz")
    parser.add_argument("--tables", type=Path, default=Path(__file__).resolve().parent)
    args = parser.parse_args()
    if args.out.exists():
        raise FileExistsError(args.out)
    index = c.manifest()
    with (args.archive.open("rb") if args.archive else urllib.request.urlopen(
            c.ORIGIN, timeout=300)) as src:
        units, ledger, design, lengths, times, trials, records, delays = audit(c.stream(src, index))
    compare(args.tables/"trials.tsv", trials, c.FIELDS+["status", "trials"])
    compare(args.tables/"distances.tsv", records, c.FIELDS+["kind", "end", "peak", "trials"])
    omit, paired, scores = effects(units)
    args.out.mkdir(parents=True)
    for name, fields, counts in (
        ("targets", c.FIELDS+["amplitude", "width", "zone", "trials"], design),
        ("lengths", c.FIELDS+["length", "status", "files"], lengths),
        ("start", c.FIELDS+["activation", "trials"], times),
        ("omit", ["device", "subset", "block", "picked", "sessions"], omit),
    ):
        save(args.out, name, fields, [(*k, counts[k]) for k in sorted(counts)])
    metrics = ["n", "outlier", "repeat_index", "included"]
    save(args.out, "span", c.FIELDS+["zone"]+metrics,
         [(*key, *(ledger[key][m] for m in metrics)) for key in sorted(ledger)])
    save(args.out, "paired", ["device", "total", "repeated", "unique_four", "paired"], paired)
    save(args.out, "subset", ["device", "subset", "block", "limit", "fp", "p", "fn", "n", "percent"],
         scores)
    save(args.out, "onset", ["device", "block", "cut", "total", "seen", "from_down_p50",
                             "added_p50", "added_p90", "same_ms", "over_50"], onset_summary(delays))
    print("Original counts confirmed. Sensitivity files ready.")


if __name__ == "__main__":
    main()
