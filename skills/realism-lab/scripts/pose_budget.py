"""Select a bounded number of decorative pose updates. No rendering dependencies.

One slot updates one actor in all its views. Distances are squared screen-space
distances to the closest applicable point of interest. Use None for no sample.
A deadline is the inclusive last useful display frame for a pending update.
The caller owns eligibility, clocks, pose states, cue IDs and logical outcomes.
"""

from math import isfinite


def refresh(slots, last, distance, pending, *, reserve=0):
    """Return indices to update, in priority order, leaving all inputs untouched.

    Pending transitions precede attention, with earliest deadlines first. Pass
    None for every distance to use oldest-first as the fallback. Explicit ties
    break on the oldest stored pose, then the stable position in this array.
    Optionally reserve some unused slots for the oldest remaining poses.
    No slot is reserved when pending signals already fill the budget.
    Discard expired onsets before calling. A stale visible mark still needs a
    release or current overlay, even if its nominal life has ended.
    """
    size = len(last)
    if type(slots) is not int or not 0 <= slots <= size:
        raise ValueError("Use a whole number of slots between zero and the cast size")
    if len(distance) != size or any(type(t) is not int for t in last):
        raise ValueError("Use one prior frame number and one distance per actor")
    if any(
        x is not None and (type(x) not in (float, int) or not isfinite(x) or x < 0)
        for x in distance
    ):
        raise ValueError("Use finite nonnegative squared distances or None")
    for actor, end in pending.items():
        if type(actor) is not int or not 0 <= actor < size or type(end) is not int:
            raise ValueError("Use actor indices and integer display deadlines")

    if type(reserve) is not int or not 0 <= reserve <= slots:
        raise ValueError("Reserve must be a whole number within the slot budget")
    allowance = min(reserve, max(0, slots - len(pending)))
    oldest = set()
    if allowance:
        rest = (i for i in range(size) if i not in pending)
        oldest = set(sorted(rest, key=lambda i: (last[i], i))[:allowance])

    def priority(i):
        if i in pending:
            return (0, pending[i], last[i], i)
        if i in oldest:
            return (1, last[i], last[i], i)
        score = distance[i]
        return (2, float("inf") if score is None else score, last[i], i)

    return sorted(range(size), key=priority)[:slots]
