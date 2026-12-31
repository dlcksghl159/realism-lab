"""Post hoc comparison of six possible ways to handle Right. All times are ticks."""

from collections import Counter
from itertools import combinations, product

NAMES = ("required", "lost", "extra", "restart", "split", "late")
PAIRS = list(combinations(range(len(NAMES)), 2))


def steps(start, end):
    return (start, *range(start + 12, end, 4))


def models(key, pad, duration):
    """Each tuple contains ticks of successful advances. Duplicate ticks count twice."""
    end = pad + duration
    stop = max(key, end)
    split = tuple(sorted(steps(0, key) + steps(pad, end)))
    joined = steps(0, stop) if pad <= key else split
    # Releasing either source clears the one state bit. A press in the same tick wins.
    lost = steps(0, min(key, end)) if pad < key else joined
    # The second press can fire independently while leaving the first clock intact.
    extra = tuple(sorted(joined + (pad,))) if 0 < pad <= key else joined
    # Or any new press can start a fresh hold.
    restart = steps(0, pad) + steps(pad, stop) if 0 < pad <= key else joined
    # The last release takes effect one tick late. A gap of one is bridged.
    late = steps(0, stop + 1) if pad <= key + 1 else steps(0, key + 1) + steps(pad, end + 1)
    return joined, lost, extra, restart, split, late


def distinct(traces):
    return sum(traces[i] != traces[j] for i, j in PAIRS)


def count():
    totals = Counter()
    for sample in product(range(1, 33), range(33), range(1, 33)):
        traces = models(*sample)
        score = distinct(traces)
        totals[score, distinct(tuple(map(len, traces)))] += 1
    return totals


def keep_command():
    """Change the key release. Keep the pad and the intended hold fixed."""
    return [((key, 10, 13), models(key, 10, 13)) for key in range(10, 24)]


def by_tick(key, pad, duration):
    """Reproduce the six sets with event order and separate clocks."""
    end = pad + duration
    clocks = [None] * 4
    a, b, c, d, e, f = out = [[] for _ in NAMES]

    def advance(dest, start):
        if start is None:
            return
        age = t - start
        if not age or (age >= 12 and age % 4 == 0):
            dest.append(t)

    for t in range(max(key, end) + 2):
        down = t < key or pad <= t < end
        late = t <= key or pad <= t <= end
        press = t in (0, pad)
        released = t in (key, end)
        if not down:
            clocks[0] = clocks[2] = None
        if released and not press:
            clocks[1] = None
        if not late:
            clocks[3] = None
        if press:
            clocks[2] = t
            if clocks[0] is not None:
                c.append(t)
            for i in (0, 1, 3):
                if clocks[i] is None:
                    clocks[i] = t
        for dest, ix in [(a, 0), (b, 1), (c, 0), (d, 2), (f, 3)]:
            advance(dest, clocks[ix])
        if t < key:
            advance(e, 0)
        if pad <= t < end:
            advance(e, pad)
    return tuple(map(tuple, out))


def verify():
    lost = 0
    for sample in product(range(1, 33), range(33), range(1, 33)):
        traces = models(*sample)
        assert traces == by_tick(*sample), sample
        lost += traces[0] != traces[1]
    assert lost == 14496
    assert all(t[0] == (0, 12, 16, 20) for _, t in keep_command())
    assert [distinct(t) for _, t in keep_command()] == [11, 13, 13] + [14] * 8 + [12] * 3
    totals = count()
    assert sum(totals.values()) == 33792
    assert sum(n for (ticks, _), n in totals.items() if ticks == 15) == 1700
    assert max(total for _, total in totals) == 14
    assert totals[0, 0] == 10678
    assert sum(n for (ticks, total), n in totals.items() if ticks > total) == 11706
    return totals


if __name__ == "__main__":
    totals = verify()
    for x, traces in keep_command():
        print(x, distinct(traces), traces)
    print(sorted(totals.items()))
