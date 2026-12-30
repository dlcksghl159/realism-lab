"""Test two stair openings and replay guided travel in tile coordinates."""
from fractions import Fraction as F
from math import ceil

WIDTH = F(3, 16)  # Footprint half-width.
LOW, HIGH, STAIR = 'lower', 'upper', 'stair'
SPEEDS = (F(1, 16), F(1, 4), F(3, 4))
# name, transverse position at the gate, sideways travel per tile inward, desired entry
PATHS = [
    ('center', 0, 0, True),
    ('fit', F(13, 16), 0, True),
    ('diagonal', F(-1, 4), F(3, 4), True),
    ('outward', F(25, 32), F(1, 2), True),
    ('jamb', F(27, 32), F(-1, 2), False),
    ('overpass', 0, 0, False),
    ('parallel', 0, 0, False),
    ('short', 0, 0, False),
    ('glance', 0, F(3, 2), False),
]


def inward(side, s):
    return s if side == LOW else 3 - s


def gate(side, support, start, end, policy='crossing', slope=1, right=1):
    """Return the lateral handoff position, or None. Straight segments only."""
    if side not in (LOW, HIGH) or policy not in ('overlap', 'band', 'crossing', 'inset'):
        raise ValueError('Choose a landing and a gate policy.')
    a, x = start
    b, y = end
    u, w = inward(side, a), inward(side, b)
    if policy == 'overlap':
        if -WIDTH <= w <= 3 + WIDTH and abs(y) <= 1 + WIDTH:
            return y
        return None
    if side != support or w <= u or abs(y - x) > slope * (w - u):
        return None
    if policy == 'band':
        if not 0 < w <= F(1, 4):
            return None
        v = y
    else:
        if not u <= 0 < w:
            return None
        v = x - u * (y - x) / (w - u)
    return v if -1 + WIDTH <= v <= right - WIDTH else None


def cases():
    for side in (LOW, HIGH):
        for name, offset, slope, wanted in PATHS:
            for step in SPEEDS:
                for i in range(16):
                    phase = F(i, 16)
                    a, b = -phase * step, (1 - phase) * step
                    x, y = offset + a * slope, offset + b * slope
                    if name == 'parallel':
                        x, y = a, b
                        a = b = F(-1, 10)
                    if name == 'short':
                        b = -(1 + phase) / 16
                        a = b - step
                    support = 'bridge' if name == 'overpass' else side
                    p, q = (inward(side, a), x), (inward(side, b), y)
                    yield name, step, wanted, (side, support, p, q)


def counts(policy, *, diagonal=False, post=False, angle=1):
    result = dict.fromkeys(['attempts', 'wanted', 'missed', 'unwanted', 'outside'], 0)
    for name, _, want, args in cases():
        side, _, _, (_, y) = args
        edge = F(7, 8) if side == HIGH and post else 1
        if diagonal and name == 'glance':
            want = True
        if post and side == HIGH and name in ('fit', 'outward'):
            want = False
        right = edge if policy == 'inset' else 1
        entered = gate(*args, policy=policy, slope=angle, right=right) is not None
        result['attempts'] += 1
        result['wanted'] += want
        result['missed'] += want and not entered
        result['unwanted'] += entered and not want
        result['outside'] += entered and not (-1 + WIDTH <= y <= edge - WIDTH)
    return list(result.values())


def advance(state, ds):
    """Spend all signed longitudinal travel, including both edges in one step."""
    s, v, support = state
    end = s + ds
    events = []
    if support != STAIR and inward(support, end) > 0:
        at = gate(support, support, (s, v), (end, v))
        if at is None:
            return state, []
        v = at
        events.append('enter-' + support)
        support = STAIR
    if support == STAIR and (end <= 0 or end >= 3):
        support = LOW if end <= 0 else HIGH
        events.append('leave-' + support)
    return (end, v, support), events


def replay(step, lane):
    state = F(-1, 2), lane, LOW
    for destination in (F(13, 8), F(-1, 2), F(21, 4), F(-1, 2)):
        while state[0] != destination:
            d = max(-step, min(step, destination - state[0]))
            next_state, events = advance(state, d)
            assert next_state[0] == state[0] + d
            state = next_state
            s, v, support = state
            height = max(0, min(6, ceil(2 * s))) * F(1, 4)
            yield s, v, support, height, events
