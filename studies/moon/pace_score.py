"""Rescore rAF interval tails, cap losses, callback time and progress by route segment."""

import gzip
from itertools import pairwise
import json
from pathlib import Path
from statistics import median
import sys

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parents[1] / "skills/realism-lab/scripts"))
from frames import quantile  # noqa: E402

sys.path.pop(0)

TIERS = ("Light", "Balanced", "Detail")
SIZES = ((864, 486), (1373, 772), (1920, 1080))
ORDER = (
    ("Detail", "Balanced", "Auto", "Light"),
    ("Balanced", "Light", "Detail", "Auto"),
    ("Light", "Auto", "Balanced", "Detail"),
    ("Auto", "Detail", "Light", "Balanced"),
)
STOP = 3290
NOMINAL = STOP * 1000 / 120
REGIONS = {"first": (0, 653), "second": (653, 1702), "third": (1702, 2511), "home": (2511, STOP)}


def stats(series):
    ms = sorted(v / 1000 for v in series)
    assert ms and ms[0] > 0
    return dict(
        count=len(ms),
        p50=round(quantile(ms, 0.5), 4),
        p95=round(quantile(ms, 0.95), 4),
        p99=round(quantile(ms, 0.99), 4),
        longest=ms[-1],
        **{"over" + str(ms_limit): sum(v > ms_limit for v in ms) for ms_limit in [20, 35, 50, 100]},
        cap_loss=round(sum(max(0, v - 100) for v in ms), 4),
    )


def analyze(row):
    assert row["result"] == "won" and row["moons"] == [0, 1, 2]
    assert not row.get("hidden") and not row.get("error")
    seq = row["rows"]
    assert seq[0][2] == 0 and seq[-1][2] == STOP and seq[-2][2] < STOP
    assert 0 < row["ready"] < seq[-1][0]
    settings = row["tier"]
    changes = []
    active = 0
    for i, (stamp, work, tick, w, h, k) in enumerate(seq):
        assert all(type(n) is int for n in seq[i])
        assert work >= 0 and stamp > 0
        assert 0 <= k < 3 and (w, h) == SIZES[k]
        if settings != "Auto":
            assert settings == TIERS[k]
        elif i == 0:
            assert k == 2
        elif seq[i - 1][-1] != k:
            assert k == seq[i - 1][-1] - 1
            changes.append([i, tick, TIERS[k]])
        if i > 0:
            dt = stamp - seq[i - 1][0]
            assert dt > 0
            active += min(100000, dt)
            # Published timestamps are rounded to the nearest microsecond.
            assert (
                min(STOP, (active - 2) * 120 // 1000000)
                <= tick
                <= min(STOP, (active + 2) * 120 // 1000000)
            )
    intervals = [b[0] - a[0] for a, b in pairwise(seq)]
    cb = sorted(s[1] / 1000 for s in seq)
    span = sum(intervals) / 1000
    return dict(
        block=row["block"],
        tier=settings,
        ready=row["ready"] / 1000,
        first_stamp=seq[0][0] / 1000,
        first_gap=intervals[0] / 1000,
        first_step=seq[1][2],
        last_stamp=seq[-1][0] / 1000,
        span=span,
        span_minus_nominal=round(span - NOMINAL, 4),
        within_500=abs(span - NOMINAL) <= 500,
        changes=changes,
        callback=dict(
            p50=round(quantile(cb, 0.5), 4), p95=round(quantile(cb, 0.95), 4), maximum=cb[-1]
        ),
        all=stats(intervals),
        from_second_callback=stats(intervals[1:]),
        by_start_tick={
            name: stats([dt for a, dt in zip(seq, intervals) if start <= a[2] < end])
            for name, (start, end) in REGIONS.items()
        },
    )


def score(doc):
    assert doc["viewport"] == {"width": 1920, "height": 1080}
    assert doc["fields"] == ["stamp_us", "callback_us", "tick", "width", "height", "tier"]
    assert [(r["block"], r["tier"]) for r in doc["rows"]] == [
        (i, tier) for i, row in enumerate(ORDER, 1) for tier in row
    ]
    assert len({r["device"] for r in doc["rows"]}) == 1
    rows = [analyze(row) for row in doc["rows"]]
    groups = {
        k: sorted([r for r in rows if r["tier"] == k], key=lambda r: r["block"])
        for k in TIERS + ("Auto",)
    }
    summary = {}
    changes = {}
    for key, group in groups.items():
        summary[key] = dict(
            median_ms={
                k: round(median(r["all"][k] for r in group), 4)
                for k in ("p50", "p95", "p99", "longest", "cap_loss")
            },
            frames=sum(r["all"]["count"] for r in group),
            over35=sum(r["all"]["over35"] for r in group),
            after_first_over35=sum(r["from_second_callback"]["over35"] for r in group),
            span_ms=round(median(r["span"] for r in group), 4),
            within_500=sum(r["within_500"] for r in group),
            switched=sum(bool(r["changes"]) for r in group),
        )
        if key != "Detail":
            changes[key] = {
                k: round(median(b["all"][k] - a["all"][k] for a, b in zip(groups["Detail"], group)), 4)
                for k in (
                    "p50",
                    "p95",
                    "p99",
                    "over20",
                    "over35",
                    "over50",
                    "over100",
                    "longest",
                    "cap_loss",
                )
            }
    return dict(
        total_intervals=sum(r["all"]["count"] for r in rows),
        nominal_ms=round(NOMINAL, 4),
        summary=summary,
        median_vs_detail=changes,
        runs=rows,
    )


if __name__ == "__main__":
    data = score(json.loads(gzip.decompress((HERE / "pace-runs.json.gz").read_bytes())))
    path = HERE / "pace.json"
    raw = (json.dumps(data, indent=2) + "\n").encode()
    if "--write" in sys.argv:
        path.write_bytes(raw)
    assert path.read_bytes() == raw
    print(data["total_intervals"], "observed intervals", data["summary"])
