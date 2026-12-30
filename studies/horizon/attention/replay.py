"""A pose refresh trace with a separately evaluated sign. No drawing or eye data."""

import itertools
import math
from pathlib import Path
import sys

SCRIPTS = Path(__file__).resolve().parents[3] / "skills/realism-lab/scripts"
sys.path.insert(0, str(SCRIPTS))
from pose_budget import refresh  # noqa: E402

POLICIES = ("oldest", "near", "onset", "both", "mixed", "overlay")
PERIOD = 20
ROUNDS = 7
FRAMES = PERIOD * (ROUNDS + 1)


def stage(n, dim, views, phase, lag):
    """The screen coordinates of every actor and their indicator in each view."""
    if n not in (19, 24) or dim not in (2, 3) or views not in (1, 2):
        raise ValueError("Unlisted fixture")
    pages = []
    for t in range(FRAMES):
        # World roots do not depend on the refresh policy.
        centres = []
        tip = []
        for i in range(n):
            u = 0.042 * t + phase * 0.7 + i
            x = (i % 6 - 2.5) * 0.92 + 0.08 * math.cos(u)
            y = (i // 6 - 1.5) * 0.79 + 0.07 * math.sin(1.3 * u)
            z = 0 if dim == 2 else 1.1 * math.sin(i * 0.73 + 0.018 * t)
            w = 5.6 + 0.12 * math.sin(t * 0.03)
            centres.append(
                [
                    (
                        (-x if v else x) * 730 / (w - z * (1 if v else -1)),
                        y * 730 / (w - z * (1 if v else -1)),
                    )
                    if dim == 3
                    else ((-x if v else x) * 125, y * 125)
                    for v in range(views)
                ]
            )
            tip.append(
                0.125 * math.cos(0.21 * t + i * 1.37) + 0.04 * math.sin(0.07 * t + i)
            )
        assert all(abs(x) < 450 and abs(y) < 235 for row in centres for x, y in row)
        scale = [
            [
                125
                if dim == 2
                else 730 / (w - 1.1 * math.sin(i * 0.73 + 0.018 * t) * (1 if v else -1))
                for i in range(n)
            ]
            for v in range(views)
        ]
        pages.append((centres, tip, scale))

    def jobs(t):
        k = max(0, min(ROUNDS - 1, (t - 6) // PERIOD))
        start = 6 + k * PERIOD
        order = [(7 * k + phase + 5 * j) % n for j in range(n)]
        assert len(set(order)) == n
        return start, order

    trace = []
    for t, (centres, tip, scale) in enumerate(pages):
        # The two views can care about different actors in the same set.
        start, order = jobs(t)
        targets = order[:views]
        if lag is None:
            age = 3
            missing = t % PERIOD in range(5, 12)
        else:
            age = lag
            missing = False
        if missing or t < age:
            scores = [None] * n
        else:
            old, _, _ = pages[t - age]
            _, o = jobs(t - age)
            gaze = [old[o[v]][v] for v in range(views)]
            scores = [
                min((p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2 for p, c in zip(row, gaze))
                for row in centres
            ]
        trace.append((start, order, targets, scores, tip, scale))
    return trace


def run(trace, slots, width, duration, policy, *, history=None):
    n = len(trace[0][1])
    assert policy in POLICIES
    last = [0] * n
    cached = [0] * n
    stored = trace[0][4][:]
    no_data = [None] * n
    misses = late = lost = stale = 0
    primary = whole = 0.0
    max_age = 0
    samples = 0
    observations = []
    for t, (start, order, targets, dist, tip, scale) in enumerate(trace):
        end = start + duration - 1
        live = set(order[:width]) if start <= t <= end else set()
        if start == t:
            seen = set()
        deadlines = {}
        if policy in ("onset", "both", "mixed"):
            for i in live:
                if cached[i] != start:
                    deadlines[i] = end
            if policy in ("both", "mixed"):
                for i, s in enumerate(cached):
                    if s and i not in live:
                        deadlines[i] = s + duration
        chosen = refresh(
            slots,
            last,
            no_data if policy == "oldest" else dist,
            deadlines,
            reserve=1 if policy == "mixed" else 0,
        )
        samples += len(chosen)
        for i in chosen:
            last[i] = t
            stored[i] = tip[i]
            cached[i] = start if i in live else 0
        for i in range(n):
            actual = start if i in live else 0
            rendered = actual if policy == "overlay" else cached[i]
            if history is not None:
                history[t, i] = (actual, rendered, i in chosen)
            if rendered and rendered != actual:
                stale += 1
            if actual:
                if rendered != actual:
                    lost += 1
                elif i not in seen:
                    late += int(t > start)
                    seen.add(i)
        if t == end:
            misses += width - len(seen)
            observations.append(len(seen))
        max_age = max(max_age, t - min(last))
        errors = [(a - b) ** 2 for a, b in zip(stored, tip)]
        for v, target in enumerate(targets):
            primary += errors[target] * scale[v][target] ** 2
            whole += sum(e * s * s for e, s in zip(errors, scale[v])) / n
    assert len(observations) == ROUNDS and samples == slots * len(trace)
    count = ROUNDS * width
    assert misses + late <= count and lost >= misses * duration + late
    if policy in ("both", "onset", "mixed"):
        # Events are separated by an idle gap longer than the largest drain time.
        assert misses == ROUNDS * max(0, width - duration * slots)
    if policy == "oldest" and duration * slots >= n:
        assert misses == 0
    if policy == "overlay":
        assert not (misses or stale or lost or late)
    den = FRAMES * len(targets)
    return (
        count,
        misses,
        late,
        lost,
        stale,
        max_age,
        round(math.sqrt(primary / den), 5),
        round(math.sqrt(whole / den), 5),
    )


def cases():
    for n, phase in ((24, 0), (19, 3)):
        for dim, views, lag in itertools.product((2, 3), (1, 2), (0, 2, 6, None)):
            trace = stage(n, dim, views, phase, lag)
            for slots, width, duration in itertools.product((2, 4, 8), (5, 11), (2, 8)):
                for policy in POLICIES:
                    key = (
                        n,
                        dim,
                        views,
                        "drop" if lag is None else str(lag),
                        slots,
                        width,
                        duration,
                        policy,
                    )
                    yield (*key, *run(trace, slots, width, duration, policy))


HEAD = "actors dim views age slots active duration policy events missed late lost stale oldest focusRmsPx allRmsPx".split()


def serialize(rows):
    return "\t".join(HEAD) + "\n" + "".join("\t".join(map(str, r)) + "\n" for r in rows)


if __name__ == "__main__":
    print(serialize(cases()), end="")
