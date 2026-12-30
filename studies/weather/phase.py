"""Independent phase sweep after the two reserved shots."""

from math import sqrt

from rain import (BRAKE, FALL, H, RESERVED, DECK, ROOF, F, actual, intercepted, mass,
                  minus, overlap, plus, position, predicted, require, scale)


CLOCKS = ((8, 8), (16, 14))
FIRST_MS = F(168, 1000)
DELAY = H / FALL[0]
CROSS = float(DELAY) - sqrt(2 * ROOF[0] / 3)


def bracket(t, hz, phase):
    earlier = phase + F((t - phase) * hz // 1, hz)
    return earlier, earlier + F(1, hz)


def sampled_center(s, w, hz, n, phase):
    delay = H / w
    t = s.time - delay
    l, r = bracket(t, hz, phase)
    latest, _ = bracket(s.time, hz, phase)
    require(latest - F(n - 1, hz) <= l <= t < r <= latest, "missing old pose")
    p, q = position(s, l), position(s, r)
    past = plus(p, scale(minus(q, p), (t - l) * hz))
    amax = max(abs(x) for x in minus(s.deck, s.before)) / s.ramp
    err = minus(past, position(s, t))
    require(max(abs(x) for x in err) <= amax / (8 * hz * hz), "interpolation bound")
    center = plus(minus(past, position(s, s.time)), scale(s.u, delay))
    if latest == s.time and hz == 8:
        require(center == predicted(s, "buffer", w), "aligned pose mismatch")
    return center


def cover_time(hz, phase):
    # The true crossing lies between the following consecutive half-milliseconds.
    # Every tested knot lies on that grid.
    target = -ROOF[0]
    a = F(335, 2000) - DELAY
    b = FIRST_MS - DELAY
    require(position(BRAKE, a)[0] < target < position(BRAKE, b)[0], "brake root")
    l, r = bracket(a, hz, phase)
    x, y = position(BRAKE, l)[0], position(BRAKE, r)[0]
    require(x < target <= y, "bracket misses crossing")
    return DELAY + l + (target - x) * (r - l) / (y - x)


def sweep(hz, n):
    times, errors = [], {(s.name, d): [] for s in RESERVED for d in (2, 3)}
    for tick in range(2000 // hz):
        phase = F(tick, 2000)
        onset = cover_time(hz, phase)
        times.append(onset)
        # Check the event solution with an independent query at the first full ms.
        p = sampled_center(BRAKE._replace(time=FIRST_MS), FALL[0], hz, n, phase)
        require((abs(p[0]) <= ROOF[0]) == (onset <= FIRST_MS), "point and time disagree")
        for s in RESERVED:
            pairs = [(actual(s, w), sampled_center(s, w, hz, n, phase)) for w in FALL]
            for d in (2, 3):
                changed = sum(mass(ROOF, d) - overlap(d, a, b) for a, b in pairs)
                # Two equal classes, two opposite errors per lost piece of cover.
                errors[s.name, d].append(changed / mass(DECK, d))
    for t in (F(10, 60), F(11, 60)):
        truth = intercepted(BRAKE._replace(time=t), FALL[0], (F(0), F(0)))
        require(all((a <= t) == truth for a in times), "aligned 60 Hz changed")
    return times, errors


def summary():
    out = ["hz\tposes\tphases\tlate_at_168_ms\tmin_lag_ms\tmax_lag_ms\tcase\tview\tmin_wrong_pct\tmax_wrong_pct"]
    for hz, n in CLOCKS:
        times, errors = sweep(hz, n)
        late = sum(t > FIRST_MS for t in times)
        head = [str(hz), str(n), str(len(times)), str(late)]
        head.extend(f"{(float(t) - CROSS) * 1000:.6f}" for t in (min(times), max(times)))
        for (name, d), rates in errors.items():
            row = head + [name, f"{d}D"]
            row.extend(f"{float(r * 100):.6f}" for r in (min(rates), max(rates)))
            out.append("\t".join(row))
    return "\n".join(out) + "\n"


if __name__ == "__main__":
    print(summary(), end="")
