"""Raster measurements independent of palette selection. See plan.md."""
from collections import Counter
from functools import lru_cache
from math import floor, sqrt

from bend import FILL, ORIGINS, Pose, RGB, UNIT, distance, ink, mix, plans


def groups():
    return [Counter() for _ in ORIGINS]


def windows(mask):
    # Record how often each of the four threshold cells was sampled.
    # Form all complete, overlapping 4 x 4 patches of the same paint.
    hist = groups()
    for x, y in mask:
        try:
            patch = [mask[x+i, y+j][2] for i in range(4) for j in range(4)]
        except KeyError:
            continue
        for counts, cells in zip(hist, zip(*patch)):
            counts[tuple(cells.count(k) for k in range(4))] += 1
    if not hist[0]:
        raise ValueError('frame without any 4 x 4 paint windows')
    return hist


def link(counts, before, after):
    # An XOR difference plus the four possible origins identifies all votes.
    for i, row in enumerate(counts):
        row[before[i] ^ after[i]] += 1


def track(counts, source, target, camera):
    for u, v, dots in source.values():
        x, y = camera.project(u, v)
        at = target.get((floor(x), floor(y)))
        if at:
            link(counts, dots, at[2])


def raster(run, i):
    pose = Pose(run, i)
    return pose, {xy: (u, v, dots) for xy, u, v, dots, k in pose.pixels() if k == FILL}


def observe(run, stride=1, cache=None):
    count = {'rest': 2, 'pan': 17, 'half': 17}.get(run, 49)
    areas, tracked, screen, anchors, overlaps = [], [], groups(), [], []
    for i in range(0, count, stride):
        if cache is None:
            now, mask = raster(run, i)
        else:
            if i not in cache:
                cache[i] = raster(run, i)
            now, mask = cache[i]
        if stride == 1:
            areas.append(windows(mask))
        anchors.append(now.anchor)
        if i:
            pair = groups()
            track(pair, last_mask, mask, now)
            track(pair, mask, last_mask, last)
            tracked.append(pair)
            shared = last_mask.keys() & mask.keys()
            overlaps.append(len(shared))
            for key in shared:
                link(screen, last_mask[key][2], mask[key][2])
        last_mask, last = mask, now
    return areas, tracked, screen, anchors, overlaps


@lru_cache(maxsize=8192)
def shade_class(classes, key, target):
    i, j, q = key
    total = 0.
    for phase in range(4):
        amount = sum(n*ink((0, 1, q), k, phase) for k, n in enumerate(classes))
        total += distance(target, mix(RGB[i], RGB[j], amount/16))**2
    return total


def shade(patches, key, target):
    total, count = 0., 0
    for classes, copies in patches.items():
        total += copies * shade_class(classes, key, target)
        count += 4*copies
    return total, count


def changes(hist, key):
    flipped = sum(n * (ink(key, 0, phase) != ink(key, d, phase))
                  for d, n in hist.items() for phase in range(4))
    return flipped, 4*sum(hist.values())


def rms(records):
    return sqrt(sum(x for x, _ in records) / sum(n for _, n in records))


def evaluate(obs, quarters):
    areas, tracked, screen, _, _ = obs
    target = mix(RGB[24], RGB[27], quarters/4)
    result = {}
    for label, key in plans(quarters).items():
        i, j, n = key
        for mode, name in enumerate(ORIGINS):
            if (i == j or n in (0, 4)) and mode:
                continue
            shades = [shade(hist[mode], key, target) for hist in areas]
            pairs = [changes(hist[mode], key) for hist in tracked]
            fixed, nfixed = changes(screen[mode], key)
            switched = sum(x for x, _ in pairs)/sum(k for _, k in pairs)
            jump = distance(RGB[i], RGB[j]) * sqrt(switched)
            result[label, name if n not in (0, 4) else 'flat'] = (
                rms(shades)/UNIT, max(sqrt(s/k)/UNIT for s, k in shades),
                switched*100, max(s/k for s, k in pairs)*100, fixed/nfixed*100, jump*100)
    return result


HEADER = 'run ink origin shade_dots worst_frame_dots tracked_pct peak_pct screen_pct jump_rgb_pct'


def report(run, results):
    print(run)
    for (label, origin), values in results.items():
        print(f'{label:6} {origin:8}', *(f'{x:8.3f}' for x in values))


if __name__ == '__main__':
    for name in ('rest', 'pan', 'half', 'bend'):
        report(name, evaluate(observe(name), 2))
