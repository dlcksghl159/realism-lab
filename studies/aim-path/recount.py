"""Optional online check of the 48 held-out files, six tables and individual decisions."""
from collections import Counter
from decimal import Decimal as D, localcontext
from fractions import Fraction as F
from math import cos, degrees, atan2, fsum, isclose, radians, sin, sqrt
from random import Random

import compare
import held


def roots(a, b, radius):
    """Parameters where a straight segment's supporting line meets a circle."""
    x, y = b.real-a.real, b.imag-a.imag
    aa = x*x + y*y
    bb = 2*(x*a.real + y*a.imag)
    cc = a.real*a.real + a.imag*a.imag - radius**2
    disc = bb*bb - 4*aa*cc
    if aa == 0 or disc < 0:
        return None
    return (-bb-sqrt(disc))/(2*aa), (-bb+sqrt(disc))/(2*aa)


def cut(path, target, radius, exact):
    inside = [i for i, q in enumerate(path) if (q.real-target.real)**2 + (q.imag-target.imag)**2 <= radius**2]
    skipped = []
    if exact:
        for j in range(1, len(path)):
            pair = roots(path[j-1]-target, path[j]-target, radius)
            if pair and 0 < pair[0] < pair[1] < 1:
                skipped.append(j)
    if not inside and not skipped:
        return "absent", None, None, 0
    if inside and inside[0] == 0:
        return "started", None, None, 0
    if skipped and (not inside or skipped[0] < inside[0]):
        first, leave = None, skipped[0]
    else:
        first = inside[0]
        on = set(inside)
        leave = first + 1
        while leave in on:
            leave += 1
        if leave == len(path):
            return "sampled", first, None, 0
    back = min([k for k in inside + skipped if k > leave] + [len(path)])
    maximum = max(abs(q-target) for q in path[leave:back])
    return ("skipped" if first is None else "sampled"), first, leave, maximum


def simple(path, i, width):
    # Work backwards in decimal coordinates. Scatter's saved cutoff is zero.
    with localcontext() as ctx:
        ctx.prec = 55
        lengths = []
        for k in range(i, max(i-width, 0), -1):
            a, b = path[k], path[k-1]
            x = D(str(a.real))-D(str(b.real))
            y = D(str(a.imag))-D(str(b.imag))
            lengths.append((x*x+y*y).sqrt())
        n = len(lengths)
        short = sum(lengths)/n
        slow = D(0)
        if n > 2:
            slow = (sum(lengths)-lengths[0]-lengths[1])/(n-2) - (lengths[0]+lengths[1])/2
        return round(short, 6) <= D("13.762507"), round(slow, 6) >= D("-7.393100")


def check_event(path, center, radius, event, mode, direction=None):
    status, i, end, maximum = cut(path, center, radius, mode == "segments")
    assert event.skipped == (status == "skipped")
    if status in ("absent", "started"):
        assert event.label == status and not any(event.marks)
        return
    if direction is None:
        limit = {"any_exit": 1, "far_exit": 1.5}.get(mode, 1.25)
        expected = "clean" if end is None else "excursion" if maximum >= limit*radius else "shallow"
    elif i is None:
        expected = "skipped"
    elif end is None:
        expected = "unobserved"
    elif ((path[end]-center)/direction).real <= 0:
        expected = "back"
    else:
        expected = "through" if ((path[i]-center)/direction).real < 0 else "graze"
    assert expected == event.label
    if i is None:
        assert not any(event.marks)
        return
    width = {"four": 4, "sixteen": 16}.get(mode, 8)
    stop = end if end is not None else len(path)
    alerts = [i, i, None, None]
    for k in range(i, stop if mode == "repeated" else i+1):
        short, slowing = simple(path, k, width)
        if short and alerts[2] is None:
            alerts[2] = k
        if slowing and alerts[3] is None:
            alerts[3] = k
        if all(x is not None for x in alerts):
            break
    for k, mark in zip(alerts, event.marks):
        if k is None:
            assert mark is None
            continue
        assert mark is not None and mark.next_sample_exits == (k+1 == end)
        part = path[k:end+1 if end is not None else len(path)]
        lengths = [abs(b-a) for a, b in zip(part, part[1:])]
        assert mark.moving_steps == sum(x > 0 for x in lengths)
        if direction is not None and end is not None:
            exit_fraction = roots(part[-2]-center, part[-1]-center, radius)[1]
            lengths[-1] *= exit_fraction
            assert isclose(mark.exposure, fsum(lengths)/radius, abs_tol=1e-9, rel_tol=1e-10)
        else:
            assert mark.exposure is None


def check_trials(trials, results):
    spokes = {2: (1, 6), 3: (6, 2), 6: (3, 8), 7: (8, 4), 8: (4, 0)}
    for mode, rows in results.items():
        chosen = [t for t in trials if mode != "agreement" or not t.end_disagrees]
        assert len(chosen) == len(rows)
        for trial, result in zip(chosen, rows):
            assert (trial.person, trial.number) == (result.person, result.number)
            block, offset = divmod(trial.number-1, 9)
            ring, radius = (300, 300, 100, 100)[block], (50, 20, 50, 20)[block]
            corners = [600 + 400j + ring*complex(cos(radians(40*n)), sin(radians(40*n)))
                       for n in spokes[offset+1]]
            start, goal = corners
            direction = (goal-start)/abs(goal-start)
            assert round(degrees(atan2(direction.imag, direction.real))) in (-130, 70, -50, 150, -10)
            assert abs(trial.target-goal) <= .001 and trial.radius == radius
            path = trial.path
            if mode == "collapse":
                path = [q for k, q in enumerate(path) if k == 0 or q != path[k-1]]
            check_event(path, trial.target, radius, result.goal, mode)
            middle = goal-2*radius*direction if mode == "near" else (start+goal)/2
            for side, decoy in zip((-1, 1), result.decoys):
                center = middle + side*radius*complex(-direction.imag, direction.real)/2
                check_event(path, center, radius, decoy, mode, direction)


def resample(rows):
    # Independent frequency weights on people preserve the pairing of visits.
    counts = []
    for i in range(48):
        part = [r for r in rows if r.person == i]
        cases = [r.goal for r in part if r.goal.label == "excursion"]
        entered = [d for r in part for d in r.decoys if d.label not in ("absent", "started")]
        counts.append([sum(e.marks[j] is not None for e in group)
                       for group in (cases, entered) for j in (0, 2, 3)])
    rng = Random(20261231)
    leads = []
    for _ in range(5000):
        weights = Counter(rng.randrange(48) for _ in range(48))
        h, s, b, n, u, v = (sum(freq*counts[i][j] for i, freq in weights.items()) for j in range(6))
        if h and n:
            leads.append(min(F(0), F(u, n)-F(s, h), F(v, n)-F(b, h)))
    leads.sort()
    assert len(leads) == 5000
    assert (leads[249], leads[4749], 0) == compare.bootstrap(rows)


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without optimization to enable assertions")
    trials, audit = held.public_test()
    tables, results = held.generate(trials, audit)
    held.verify(tables)
    check_trials(trials, results)
    resample(results["main"])
    print("Verified the public test split, all visit types, triggers, step counts, travel and resampling.")
