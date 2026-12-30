"""Optional half-tone phase choices for a single sign."""
from math import floor, sqrt

from bend import Pose, RGB, distance, plans


def phases(run, obs, stride=1):
    _, pairs, _, anchors, _ = obs
    bits = {k: [0] for k in ('screen', 'center', 'step', 'vote')}
    for i, pair in enumerate(pairs):
        u, v = Pose(run, i*stride), Pose(run, (i+1)*stride)
        step = floor(v.dx-u.dx+.5) + floor(v.dy-u.dy+.5)
        n, changed = sum(pair[0].values()), pair[0][1]+pair[0][2]
        bits['screen'].append(0)
        bits['center'].append(int((anchors[0] ^ anchors[i+1]) in (1, 2)))
        bits['step'].append(bits['step'][-1] ^ (step & 1))
        bits['vote'].append(bits['vote'][-1] ^ int(2*changed > n))
    return bits


def rates(obs, bits):
    _, pairs, _, _, overlaps = obs
    records = []
    fixed = 0
    for k, pair in enumerate(pairs):
        n, changed = sum(pair[0].values()), pair[0][1]+pair[0][2]
        if bits[k] != bits[k+1]:
            changed = n-changed
            fixed += overlaps[k]
        records.append((changed, n))
    return metrics(records, fixed/sum(overlaps))


def metrics(records, fixed):
    i, j, _ = plans(2)['close']
    share = sum(k for k, _ in records)/sum(n for _, n in records)
    values = (100*share, 100*max(k/n for k, n in records), 100*fixed,
               100*distance(RGB[i], RGB[j])*sqrt(share))
    return values, records


def summary(obs, seq):
    out = {key: rates(obs, bits) for key, bits in seq.items()}
    # Surface uses texels and can't be represented by one phase per frame.
    pairs, screen = obs[1], obs[2][1]
    records = [(p[1][1] + p[1][2], sum(p[1].values())) for p in pairs]
    out['surface'] = metrics(records, (screen[1] + screen[2])/sum(screen.values()))
    return out
