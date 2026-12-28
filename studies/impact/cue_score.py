"""Model the paired warning schedules fixed in cue-plan.md and verify the published tables."""

import argparse
from bisect import bisect_left
from collections import Counter
import gzip
import json
from pathlib import Path
import sys

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parents[1] / "skills/realism-lab/scripts"))
from cues import measure  # noqa: E402

END = 150_000
RATES = (24, 30, 60, 90, 120, 144)
OFFSETS = (0, 75_000, 225_000)
LIFETIMES = (25_000, 75_000, 150_000)
DELAYS = (60_000, 100_000, 140_000)
FIELDS = (
    "rate",
    "phase",
    "gap_from_us",
    "lifetime_us",
    "delay_us",
    "visual_lead_us",
    "visible_us",
    "pictures",
    "either_lead_us",
    "press_us",
    "handled_us",
    "press",
    "handled",
)


def schedules(rate, phase):
    step = (1_000_000 + rate // 2) // rate
    first = phase * step // 128
    regular = list(range(first - step, 500_000 + step, step))
    skip = (rate + 19) // 20
    reference = None
    for onset in OFFSETS:
        at = bisect_left(regular, onset)
        times = regular[:at] + regular[at + skip :]
        signature = times[0], times[-1], sorted(b - a for a, b in zip(times, times[1:]))
        if reference is not None and signature != reference:
            raise ValueError("unmatched interval populations")
        reference = signature
        yield onset, times


def trials():
    for rate in RATES:
        for phase in range(128):
            for onset, times in schedules(rate, phase):
                for life in LIFETIMES:
                    frames = [[t, 0 <= t < life] for t in times]
                    first = next((t for t, flag in frames if flag), None)
                    for delay in DELAYS:
                        press = first + delay if first is not None else None
                        handled = times[bisect_left(times, press)] if press is not None else None
                        result = measure(
                            dict(
                                id=f"{rate}/{phase}/{onset}/{life}/{delay}",
                                basis="model",
                                start_us=0,
                                close_us=END,
                                pictures=frames,
                                sound_us=20_000,
                                press_us=press,
                                handled_us=handled,
                            )
                        )
                        if result["first_visual_us"] != first:
                            raise ValueError("cue sampling disagreement")
                        yield [
                            rate,
                            phase,
                            onset,
                            life,
                            delay,
                            result["visual_lead_us"],
                            result["visible_us"],
                            result["pictures"],
                            result["either_lead_us"],
                            press,
                            handled,
                            result["press"],
                            result["handled"],
                        ]


def report(rows):
    groups = {}
    for rate, _, onset, life, lag, lead, duration, _, either, _, _, press, handled in rows:
        key = rate, onset, life, lag
        entry = groups.setdefault(key, Counter())
        entry.update(
            dict(
                n=1,
                missing=int(lead == 0),
                visual_us=lead,
                displayed_us=duration,
                sound_earlier=int(either > lead),
                sound_only=int(either > 0 and lead == 0),
                timestamp_inside=int(press == "inside"),
                poll_inside=int(handled == "inside"),
                lost_on_delivery=int(press == "inside" and handled != "inside"),
            )
        )
    return dict(
        units="Sum of microseconds, counts per 128 offsets. All timing is synthetic.",
        schedules=len(RATES) * 128 * len(OFFSETS),
        traces=len(rows),
        groups=[
            dict(rate=r, gap_from_us=o, lifetime_us=life, delay_us=d, **totals)
            for (r, o, life, d), totals in groups.items()
        ],
    )


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--write", action="store_true", help="regenerate outputs")
    write = parser.parse_args().write
    rows = list(trials())
    results = report(rows)
    detail = HERE / "cue-runs.json.gz"
    table = HERE / "cues.json"
    raw = (json.dumps(dict(fields=FIELDS, rows=rows), separators=(",", ":")) + "\n").encode()
    text = json.dumps(results, indent=2) + "\n"
    if write:
        detail.write_bytes(gzip.compress(raw, mtime=0))
        table.write_bytes(text.encode())
    if gzip.decompress(detail.read_bytes()) != raw or table.read_text(encoding="utf8") != text:
        raise SystemExit("published warning data differs")
    print(results["traces"], "traces,", len(results["groups"]), "comparisons")


if __name__ == "__main__":
    main()
