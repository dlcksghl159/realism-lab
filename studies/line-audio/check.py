"""Replay this study offline using Python 3.10+. Never writes a baseline."""

from collections import Counter
from pathlib import Path

from foley import RATES, amplitude, make, tables
from replay import RULES, cases, frames, render, score, timing_rows


def compare(name, rows):
    lines = (
        Path(__file__).with_name(name + ".tsv").read_text(encoding="utf-8").splitlines()
    )
    for number, (expected, values) in enumerate(zip(lines, rows, strict=True), 1):
        actual = "\t".join(map(str, values))
        if actual != expected:
            raise ValueError(f"{name}.tsv row {number}\n{expected}\n{actual}")
    return len(lines) - 1


def check_decisions(rate):
    """Check the paired cases and the outcome on either side of each time boundary."""
    failed = Counter()
    for case in cases(rate):
        for rule in RULES:
            late, lost, rain, hold, _ = score(case, rule, rate)
            if any((late, lost, rain, hold)):
                failed[rule] += 1
        commits, voices, end, rain = render(case, "strict", rate)
        if tuple(commits) != case[2] or rain != end:
            raise ValueError(case)
        for v in voices:
            # Independently intersect the source with its half-open visit.
            eligible = min(v.natural - v.start, max(0, case[2][v.owner + 1] - v.start))
            if v.stop - v.start != eligible:
                raise ValueError((case, v))
        if case[0] == "fast":
            spans = {v.sound: v.stop - v.start for v in voices}
            expected = {
                k: frames(t, rate)
                for k, t in (
                    ("bell", 360),
                    ("click", 0),
                    ("latch", 0),
                    ("boot", 360),
                    ("shoe", 120),
                )
            }
            if spans != expected:
                raise ValueError(spans)
        if case[0] == "again":
            latch = [v.stop - v.start for v in voices if v.sound == "latch"]
            if latch != [0, frames(250, rate)]:
                raise ValueError(latch)
    if failed != Counter(
        leave=13,
        wait=13,
        all=14,
        replace=13,
        active=9,
        handles=12,
        name=1,
        slot=12,
        visit=1,
    ):
        raise ValueError(failed)


def live_predictions():
    """Predict 128-frame offline suspensions and the changed samples in each fault."""
    yield (
        "hz",
        "fault",
        "b_frame",
        "cleanup_frame",
        "load_frame",
        "c_frame",
        "late_samples",
        "lost_samples",
    )
    for rate in RATES:
        at = [((frames(t, rate) + 127) // 128) * 128 for t in (360, 460, 600, 720)]
        b, cleanup, load, c = at
        boot = make("boot", rate)
        latch = make("latch", rate)
        yield rate, "none", *at, 0, 0
        yield (
            rate,
            "cleanup",
            *at,
            0,
            sum(abs(x) > 1e-7 for x in boot[cleanup - b : c - b]),
        )
        yield rate, "load", *at, sum(abs(x) > 1e-7 for x in latch[: c - load]), 0


def check_fade(rate):
    # The click is already queued one frame after the cut. Fading the whole bus
    # gives it the rest of the release, unlike cancelling the pending start.
    width = 4 * rate // 1000
    click = make("click", rate)
    leak = [click[i - 1] * (1 - i / width) for i in range(1, width)]
    n = sum(x != 0 for x in leak)
    if n != width - 2 or not 0.06 < amplitude(leak) < 0.08:
        raise ValueError("Unexpected pending onset")
    print(f"{rate} Hz shared fade leaked {n} click samples, peak {amplitude(leak):.6f}")


def main():
    for rate in RATES:
        check_decisions(rate)
        check_fade(rate)
    rows = dict(timing=timing_rows(48000), live=live_predictions(), **tables())
    count = sum(compare(name, table) for name, table in rows.items())
    print(f"Verified {count} rows in five ledgers. Browser rerun is separate.")


if __name__ == "__main__":
    main()
