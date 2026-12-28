"""Compare the optional public-event refresh with confirming a scheduled sample."""

import argparse
from collections import Counter, defaultdict
from gzip import decompress
import json
from notice_score import HERE, PERIODS, sources, Checks, dense, change

DELAYS = (0, 1, 3, 12)


def evaluate():
    inputs, base = sources()
    runs = json.loads(decompress((HERE / "refresh-runs.json.gz").read_bytes()))
    assert len(inputs) == len(base) == len(runs) == 1440
    groups = defaultdict(lambda: defaultdict(Checks))
    changes = defaultdict(lambda: defaultdict(Counter))
    for clip, control, line in zip(inputs, base, runs):
        name, a, b, n, kind, size, frames = clip
        shots = [(0, 0)] * 37 + frames + [(0, 0)] * (251 - len(frames))
        wanted = dense([change(h, size) for h, _ in shots])
        timed = kind in ("Full", "Split")
        edges = [37, 37 + len(frames)] + (
            [37 + n // 2, 55 + n // 2] if kind == "Split" else []
        )
        assert len(line) == len(control) == sum(PERIODS)
        offset = 0
        for p in PERIODS:
            keys = ["all", str(p), kind, "timing" if timed else "geometry"]
            if timed and name == "Skipper" and a == 13:
                keys.append("unique_timing")
            original = [row[1] for row in control[offset : offset + p]]
            for key in keys:
                groups[key]["none"].add(wanted, shots, original)
            for j, delay in enumerate(DELAYS):
                current = [row[j] for row in line[offset : offset + p]]
                counts = Counter()
                for phase, (old, new) in enumerate(zip(original, current)):
                    first, cost, extra, peak, recheck = new
                    assert 0 <= recheck <= 288 and extra == 9 * recheck and peak == 9
                    assert cost == 9 * 288 // p + extra and -1 <= first < 288
                    assert recheck >= sum((t + delay) % p != phase for t in edges)
                    if first >= 0:
                        assert shots[first][1].bit_count() > 3
                    if p == 1:
                        assert new == old
                    was = (old[0] >= 0) == (wanted >= 0)
                    now = (first >= 0) == (wanted >= 0)
                    counts.update(
                        recovered=int(now and not was),
                        regressed=int(was and not now),
                        faster_match=int(
                            wanted >= 0
                            and min(first, old[0]) >= 0
                            and abs(first - wanted) < abs(old[0] - wanted)
                        ),
                        slower_match=int(
                            wanted >= 0
                            and min(first, old[0]) >= 0
                            and abs(first - wanted) > abs(old[0] - wanted)
                        ),
                    )
                label = str(delay)
                for key in keys:
                    groups[key][label].add(wanted, shots, current)
                    changes[key][label].update(counts)
            offset += p
    summary = {
        k: {m: {**g.summary(), **changes[k][m]} for m, g in group.items()}
        for k, group in groups.items()
    }
    prior = json.loads((HERE / "notice.json").read_bytes())
    for key, measure in summary.items():
        assert measure["none"] == prior[key]["Confirm"]
    return summary


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--write", action="store_true")
    args = parser.parse_args()
    if not __debug__:
        raise ValueError("Enable assertions")
    result = evaluate()
    data = (json.dumps(result, indent=2, sort_keys=True) + "\n").encode()
    dst = HERE / "refresh.json"
    if args.write:
        dst.write_bytes(data)
    if data != dst.read_bytes():
        raise ValueError("Changed results")
    for key in ("all", "geometry", "unique_timing"):
        for m, metrics in result[key].items():
            print(
                key,
                m,
                *[
                    metrics.get(field)
                    for field in (
                        "zero",
                        "lost",
                        "extra_alert",
                        "exact",
                        "p95_ticks",
                        "phase_sensitive",
                        "queries",
                        "recovered",
                        "regressed",
                    )
                ],
            )
