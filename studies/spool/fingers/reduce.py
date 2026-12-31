"""Read event summaries and produce aggregate evidence for the hand study."""

from collections import Counter
from itertools import chain
from statistics import mean

from labels import read_archives, HERE


def samples(us, rate, phase):
    """Count samples at (k + phase/8)/rate in [0,us) for k >= 0."""
    scale = 8_000_000
    n = us * rate * 8 - phase * 1_000_000
    return max(0, -(-n // scale))


def write_lines(header, entries):
    return header.replace(" ", "\t") + "\n" + "".join(
        "\t".join(map(str, row)) + "\n" for row in entries
    )


def keep(groups):
    stats = Counter(dict.fromkeys((
        "files", "rows", "missing", "notFinite", "nonPositive", "reversed",
        "valid", "lastMismatch", "durationMismatch", "offGrid", "greaterThan1s",
        "indexFirst", "thumbFirst", "tie", "instantFirst", "instantLast",
    ), 0))
    kept = []
    for g in groups:
        stats["files"] += 1
        stats["rows"] += len(g)
        stack = []
        for row in g:
            if len(row) < 5:
                stats["missing"] += 1
                continue
            support, index, thumb, last, duration = row
            if None in row[:3]:
                stats["notFinite"] += 1
                continue
            if min(row[:3]) <= 0:
                stats["nonPositive"] += 1
                continue
            e = min(index, thumb) - support
            l = max(index, thumb) - support
            if e < 0:
                stats["reversed"] += 1
                continue
            stats["valid"] += 1
            stats["lastMismatch"] += last is None or abs(last - support - l) > 1
            stats["durationMismatch"] += duration is None or abs(duration - l) > 1
            stats["offGrid"] += any(v % 2000 for v in row if v is not None)
            stats["greaterThan1s"] += int(l > 1_000_000)
            stats["indexFirst"] += int(index < thumb)
            stats["thumbFirst"] += int(thumb < index)
            stats["tie"] += int(index == thumb)
            stats["instantFirst"] += int(e == 0)
            stats["instantLast"] += int(l == 0)
            stack.append((e, l))
        kept.append(stack)
    return kept, stats


def compare(groups):
    for variant, use in (
        ("all", lambda e, l: True),
        ("different", lambda e, l: e != l),
        ("delayed", lambda e, l: e > 0),
        ("within1s", lambda e, l: l <= 1_000_000),
    ):
        series = [[p for p in group if use(*p)] for group in groups]
        total = sum(map(len, series))
        for ms in (50, 100, 150, 200):
            counts = []
            for group in series:
                early, late = [sum(p[i] >= ms * 1000 for p in group) for i in (0, 1)]
                counts.append((early, late, late - early))
            changed = sum(2 * a < len(g) <= 2 * b for g, (a, b, _) in zip(series, counts))
            for column, key in enumerate(("early", "late", "extra")):
                rates = [n[column] / len(g) for g, n in zip(series, counts)]
                omit = [mean(rates[:i] + rates[i+1:]) for i in range(len(series))]
                yield (variant, ms, key, total, sum(n[column] for n in counts),
                       *(f"{x:.8f}" for x in (mean(rates), min(rates), max(rates),
                                              min(omit), max(omit))),
                       changed)


def sweep(groups):
    for hz in (30, 60, 120):
        for phase in range(8):
            amounts = Counter()
            for e, l in chain.from_iterable(groups):
                first, last = samples(e, hz, phase), samples(l, hz, phase)
                for name, n in (("early", first), ("late", last), ("alone", last-first)):
                    amounts[name, n] += 1
                amounts["trailing", max(last - first - int(first == 0), 0)] += 1
            for (key, n), lifts in sorted(amounts.items()):
                yield hz, phase, key, n, lifts


def reports(source):
    groups, stats = keep(read_archives(source))
    assert len(groups) == 12 and all(len(g) == 294 for g in groups), stats
    e, l = zip(*chain.from_iterable(groups))
    gap = tuple(b-a for a, b in zip(e, l))
    counts = [Counter(v) for v in (e, l, gap)]
    return {
        "audit.tsv": write_lines("label count", stats.items()),
        "intervals.tsv": write_lines("microseconds early late alone",
            ((i, *(v[i] for v in counts)) for i in sorted(set(e + l + gap)))),
        "thresholds.tsv": write_lines("sample ms label lifts count equal low high omitLow omitHigh flips",
                                      compare(groups)),
        "draws.tsv": write_lines("Hz eighth label samples lifts", sweep(groups)),
    }


if __name__ == "__main__":
    from argparse import ArgumentParser
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--source", required=True, help="online or a folder of AllLifts MAT files")
    parser.add_argument("--write", action="store_true")
    args = parser.parse_args()
    for name, out in reports(args.source).items():
        if args.write:
            (HERE / name).write_bytes(out.encode("utf8"))
        assert (HERE / name).read_bytes() == out.encode("utf8"), name
        print(name, len(out.splitlines()) - 1)
