"""Independent straight-axis geometry for the camera replays. Distances in metres."""
from collections import namedtuple
from hashlib import sha256
from math import exp, floor, pi, tan
from pathlib import Path
import json

ROOT = Path(__file__).resolve().parent
DATA = json.loads((ROOT / 'routes.json').read_text(encoding='utf8'))
RULES = ('retry', 'full', 'match', 'fixed')
LATER = ('ease1', 'ease2', 'ease4')
Sample = namedtuple('Sample', 'z near limit arm')


def limit(z, near, boxes):
    """A box intersects the pyramid on [front + transverse depth, back + near]."""
    contact = None
    for front, back, depth in boxes:
        if back < z or depth > near:
            continue
        first = max(near, front - z + depth)
        if first <= 4 and (contact is None or first < contact):
            contact = first
    if contact is None:
        return 4
    if contact <= near + 1e-10:
        return None
    return max(near, contact - .03)


def recover(rule, previous, caps, arm, hz):
    # Enumerate the legal planes, largest first. A smaller plane may still be blocked.
    legal = [(n, d) for n, d in caps if d is not None]
    if rule == 'fixed':
        return caps[-1]
    if not legal:
        return caps[-1]
    best = legal[0]
    if rule == 'retry' or previous == .2:
        return best
    held = next(((n, d) for n, d in legal if n <= previous), None)
    if rule in LATER:
        if held is None or best[0] <= previous:
            return best
        if best[1] - best[0] > 1e-9 and best[0] - 1e-9 <= arm <= best[1] + 1e-9:
            return best
        step = min(arm - best[1], int(rule[-1]) / hz)
        return held[0], min(held[1], arm - step)
    if best[0] == .2 and (best[1] == 4 or
                          (rule == 'match' and (held is None or best[1] >= held[1] - 1e-9))):
        return best
    return held or (caps[-1][0], None)


def spring(old, rate, near, target, hz):
    if old is None or old >= target:
        return target, 0
    if old < near:
        return near, 0
    k = 1.6783469900166605 / .12
    decay = exp(-k / hz)
    gap = target - old
    slope = k * gap - rate
    new = target - decay * (gap + slope / hz)
    if new >= target:
        return target, 0
    return max(old, new), max(0, decay * (rate + k * slope / hz))


def run(case, rule):
    hz = case.get('hz', 60)
    path = DATA['paths'][case.get('path', 'return')]
    w, h = case.get('aspect', [16, 9])
    slope = tan(case.get('fov', 90) * pi / 360)
    boxes = []
    for key in case['boxes']:
        box = DATA['boxes'][key]
        x0, y0, front = box['min']
        x1, y1, back = box['max']
        dx = max(0, x0, -x1)
        dy = max(0, y0 - 1.5, 1.5 - y1)
        boxes.append((front, back, max(dx * h / w, dy) / slope))

    planes = [.2, .1] if case.get('floor', .1) == .1 else [.2, .1, .05]
    previous, arm, rate = .2, None, 0
    samples = []
    for (t0, z0), (t1, z1) in zip(path, path[1:]):
        count = round((t1 - t0) * hz)
        for step in range(int(bool(samples)), count + 1):
            z = (z0 * count + step * (z1 - z0)) / count
            caps = [(n, limit(z, n, boxes)) for n in planes]
            near, cap = recover(rule, previous, caps, arm, hz)
            if cap is None:
                previous, arm, rate = .2, None, 0
            else:
                arm, rate = spring(arm, rate, near, cap, hz)
                assert near <= arm <= cap <= dict(caps)[near] <= 4
                previous = near
            samples.append(Sample(z, near, cap, arm))
    return samples


def summary(case, rule, samples):
    hz = case.get('hz', 60)
    path = DATA['paths'][case.get('path', 'return')]
    stops = [samples[round(t * hz)].arm for (_, a), (t, b) in zip(path, path[1:]) if a == b]
    valid = [(p, q) for p, q in zip(samples, samples[1:]) if None not in (p.arm, q.arm)]
    delta = [q.arm - p.arm for p, q in valid] + [0]
    seconds = [sum(s.arm is not None and s.near == n for s in samples[:-1]) / hz
               for n in (.1, .05)]
    digest = sha256()
    for s in samples:
        line = 'gap' if s.arm is None else f'{round(s.near * 100)} {floor(s.arm * 1e6 + .5)}'
        digest.update((line + '\n').encode('ascii'))
    return [case['id'], rule, str(len(samples)), str(sum(s.arm is None for s in samples)),
            str(sum(p.near != q.near for p, q in valid)),
            *(f'{abs(x):.6f}' for x in (min(delta), max(delta), *seconds)),
            ','.join(f'{x:.6f}' for x in stops) or '-', digest.hexdigest()]
