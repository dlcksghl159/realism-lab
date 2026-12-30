"""Follow-up. Reuse measured masks to evaluate every pair without rerendering."""
from itertools import combinations
from math import sqrt

from bend import ORIGINS, RGB, UNIT, distance, ink, mix
from measure import changes


def moments(obs, origin, n):
    areas, tracked, _, _, _ = obs
    key = (0, 1, n)
    total, count = 0., 0
    for frame in areas:
        for cells, copies in frame[origin].items():
            for phase in range(4):
                b = sum(k*ink(key, j, phase) for j, k in enumerate(cells))
                total += copies * (b/16 - n/4)**2
                count += copies
    links = [changes(frame[origin], key) for frame in tracked]
    return total/count, sum(k for k, _ in links) / sum(d for _, d in links)


def choices(obs, quarters):
    # Averaging over all four phases cancels the cross term of squared error.
    target = mix(RGB[24], RGB[27], quarters/4)
    stats = {(o, n): moments(obs, o, n) for o in range(3) for n in (1, 2, 3)}
    for i, color in enumerate(RGB):
        yield (i, i, 0), 'flat', distance(color, target)/UNIT, 0.
    for i, j in combinations(range(32), 2):
        swing = distance(RGB[i], RGB[j])
        for n in (1, 2, 3):
            bias = distance(mix(RGB[i], RGB[j], n/4), target)
            for origin, name in enumerate(ORIGINS):
                variance, fraction = stats[origin, n]
                error = sqrt(bias*bias + variance*swing*swing)
                yield (i, j, n), name, error/UNIT, 100*swing*sqrt(fraction)


def shortlist(rows):
    for scope, allowed in (('all', range(32)), ('orange', range(24, 28))):
        for budget in (1., .5):
            feasible = [(jump, shade, p, origin) for p, origin, shade, jump in rows
                        if p[0] in allowed and p[1] in allowed and shade <= budget]
            yield scope, budget, len(feasible), min(feasible, default=None)
