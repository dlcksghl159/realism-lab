"""Independent interval solution. Uses integer inequalities and scores every recorded row."""

from collections import Counter
from functools import lru_cache
from itertools import product
from pathlib import Path
import gzip
import json
import sys

HERE = Path(__file__).parent
HOLDS = [0, 2, 4, 6, 9, 12]
READY = [4, 10, 16]
RATES = [24, 30, 60, 90, 120, 144]
DELAYS = [0, 50, 100, 150, 200]
RULES = ["wall", "action", "discard", "bounded"]
T = 768
S = T * 120


def ceil_div(a, b):
    return -(-a // b)


@lru_cache(None)
def replies(h, r, b, q):
    if q is None:
        return [-4] * len(RULES)
    start = r + h
    if q >= start + 12:
        return [-2] * len(RULES)
    decision = max(q, start)
    # The overlap of the waiting interval with [0, h) costs no action time.
    real_wait = decision - q
    running = real_wait - max(0, h - max(q, 0))
    slow = decision if running <= b else -1
    return [
        decision if real_wait <= b else -1,
        slow,
        -3 if 0 <= q < h else slow,
        slow if real_wait <= b + 4 else -1,
    ]


def interval(h, rate, phase, gap):
    step = S // rate
    first = phase * (step // 128) + (3 * step if gap == 1 else 0)
    # The second removed span starts at 250 ms. Both contact and the candidate
    # forced frame are already over on that schedule, including at 24 Hz.
    nxt = first + step
    end = (h + 1) * T
    assert gap != 2 or max(end, nxt) < S // 4
    n = max(0, ceil_div(end - first, step))
    shadow = []
    for r in READY:
        opened = (h + r) * T
        shadow.append(0 if n else max(0, min(nxt, opened + 12 * T) - max(first, opened)))
    return [first, nxt, n, 0 if n else first // T - h, *shadow]


def tally(d, q, decisions, b):
    for i, value in enumerate(decisions):
        row = d.setdefault(RULES[i], Counter())
        if value < 0:
            row[["", "expired", "late", "ignored", "no_signal"][-value]] += 1
        else:
            age = value - q
            assert 0 <= age
            row["used"] += 1
            row["over_wall"] += age > b
            row["longest"] = max(row["longest"], age)


def count_delivery(rows):
    table = {}
    j = 0
    for h, r, b, near, d in product(HOLDS, READY, READY, range(-12, 36), range(-1, 2)):
        at = near * T + d
        q = ceil_div(at, T)
        answer = replies(h, r, b, q)
        assert rows[j] == [h, r, b, at, q, *answer], (rows[j], answer)
        j += 1
        tally(table.setdefault(str(h), {}), q, answer, b)
    assert j == len(rows)
    return table


def count_display(rows):
    table = {}
    i = 0
    for h, rate, p, gap in product(HOLDS, RATES, range(128), range(3)):
        values = interval(h, rate, p, gap)
        assert rows[i] == [h, rate, p, gap, *values], (i, values, rows[i])
        i += 1
        first, _, n, lag, *shadow = values
        for key in [str(h), f"{h}/{rate}/{gap}"]:
            t = table.setdefault(key, Counter())
            t["frames"] += 1
            t["zero"] += n == 0
            t["one"] += n == 1
            t["max_lag"] = max(t["max_lag"], lag)
            t["max_onset"] = max(t["max_onset"], first)
            for r, length in zip(READY, shadow, strict=True):
                t[f"hidden_{r}"] += length > 0
                t["max_overlap"] = max(t["max_overlap"], length)
    assert i == len(rows)
    return table


def count_response(rows, pictures):
    table = {}
    j = 0
    lead = 0
    for pic, (h, rate, p, gap, first, _, n, *rest) in enumerate(pictures):
        base = pic % (len(RATES) * 128 * 3)
        for r, ms, pose in product(READY, DELAYS, (0, 1)):
            q = None if pose and not n else ceil_div(first + S * ms // 1000, T)
            answer = replies(h, r, 10, q)
            assert rows[j] == [pic, r, ms, pose, q, *answer], (j, rows[j], q, answer)
            pair = rows[j % (len(RATES) * 128 * 3 * len(READY) * len(DELAYS) * 2)]
            assert pair[:4] == [base, r, ms, pose]
            assert pictures[base][:4] == [0, rate, p, gap]
            j += 1
            t = table.setdefault(f"{h}/" + ("pose" if pose else "marker"), {})
            tally(t, q, answer, 10)
            for k, a, b in zip(RULES, pair[5:], answer, strict=True):
                t[k]["gained"] += a < 0 <= b
                t[k]["lost"] += b < 0 <= a
            # A press older than its action budget cannot be rescued by an earlier real cutoff.
            assert not (answer[3] >= 0 and answer[1] < 0)
            assert not (answer[0] >= 0 and answer[3] < 0)
            if answer[3] >= 0 and answer[0] < 0:
                lead += 1
    assert j == len(rows)
    return table, lead


def score():
    with gzip.open(HERE / "tempo-rows.json.gz", "rt", encoding="utf8") as f:
        raw = json.load(f)
    cfg = raw["config"]
    assert cfg == dict(
        T=T,
        second=S,
        holds=HOLDS,
        recovery=READY,
        policies=RULES,
        spans=READY,
        offsets=DELAYS,
        rates=RATES,
    )
    delivery = count_delivery(raw["delivery"])
    display = count_display(raw["presentation"])
    attempts, lead = count_response(raw["attempt"], raw["presentation"])
    return dict(delivery=delivery, display=display, attempts=attempts, recovered_over_wall=lead)


if __name__ == "__main__":
    out = score()
    path = HERE / "tempo.json"
    if "--write" in sys.argv:
        path.write_text(json.dumps(out, indent=2) + "\n", encoding="utf8", newline="\n")
    assert out == json.loads(path.read_text(encoding="utf8"))
    print("7,776 presses, 13,824 display sequences and 414,720 replies, each with four queue rules.")
