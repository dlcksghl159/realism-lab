"""Reconstruct stand, pointer and thread positions independently in millimetres."""
from __future__ import annotations

import csv
import math
import sys
from bisect import bisect_left
from itertools import product
from pathlib import Path

HERE = Path(__file__).resolve().parent
DATA = {
    'pause':   [(12, 42), (20, 42), (21, 42)],
    'back':    [(12, 42), (20, 42), (26, 24), (32, 24), (33, 24)],
    'slow':    [(12, 30), (24, 42), (25, 42)],
    'correct': [(12, 37), (20, 37), (23, 40), (24, 40)],
    'edge':    [(5, 51), (6, 48)],
    'wide':    [(5, 51), (6, 48.25)]
}
FIELDS = ('room', 'path', 'knots', 'hz', 'model', 'ms')
ROOMS = ('overhead', 'oblique')
RATES = (30, 60, 120, 240)
LIVES = (5, 10, 20, 40, 80)
TOL = 1e-6


def positions(path, keep, rate):
    """Insert any delivered corners in an integer 240 Hz clock."""
    corners = [0] + [4 * a for a, _ in DATA[path]]
    values = [-42] + [b for _, b in DATA[path]]
    times = set(range(0, corners[-1], 240 // rate)) | {corners[-1]}
    if keep:
        times.update(corners)
    samples = []
    for t in sorted(times):
        j = bisect_left(corners, t)
        if t == corners[j]:
            q = values[j]
        else:
            s = (t - corners[j-1]) / (corners[j] - corners[j-1])
            q = (1 - s) * values[j-1] + s * values[j]
        samples.append((t / 240, q))
    return samples


def trace(path, keep, rate, ms, model):
    """Integrate error relative to a moving goal. Jumps leave the follower still."""
    samples = positions(path, keep, rate)
    gaps = [0.]
    for (s, a), (t, b) in zip(samples, samples[1:]):
        h = (t - s) * 1000 / ms
        decay = math.pow(.5, h)
        slope = b - a
        if model == 'new':
            e = (gaps[-1] - slope) * decay
        elif model == 'old':
            e = gaps[-1] * decay - slope
        else:
            assert model == 'linear'
            e = gaps[-1] * decay - slope * (1 - decay) / (h * math.log(2))
        gaps.append(e)
    return samples, gaps


def lens(room):
    if room == 'overhead':
        return 6., 1.
    a = math.radians(38)
    depth = 300 - 18 * math.sin(a) - 6 * math.cos(a)
    eye = 8 + 300 * math.sin(a)
    return (600 / 112) * 300 / depth, (eye - 38) / (eye - 26)


def bounds(ms, edge=48, interval=1/60):
    """Exploratory two-slope result without stepping the path."""
    w = math.log(2) * interval * 1000 / ms
    r = math.exp(-w)
    tail = sum(r ** j for j in range(1, 6))
    return edge + ((51 - edge) - 18.6 * tail) * (-math.expm1(-w) / w)


def crossing(level, edge, interval=1/60):
    a, b = 1., 100.
    assert bounds(a, edge, interval) > level > bounds(b, edge, interval)
    for _ in range(60):
        c = (a + b) / 2
        if bounds(c, edge, interval) > level:
            a = c
        else:
            b = c
    return b


def check():
    with (HERE / 'drops.tsv').open(encoding='utf-8', newline='') as source:
        rows = list(csv.DictReader(source, delimiter='\t'))
    keys = list(product(ROOMS, DATA, ['all', 'regular'], RATES, ['linear', 'old', 'new'], LIVES))
    assert len(rows) == len(keys)
    expected = {tuple(str(v) for v in t) for t in keys}
    decisions = {}
    count = 0
    for r in rows:
        key = tuple(r[c] for c in FIELDS)
        expected.remove(key)
        room, path, knots, hz, model, ms = key
        rate, life = int(hz), int(ms)
        samples, gaps = trace(path, knots == 'all', rate, life, model)
        count += len(samples)
        scale, lift = lens(room)
        cancel = path == 'back'
        goal = samples[-1][1]
        at = goal + gaps[-1]
        home = lambda x: not cancel and 36 - 1e-9 <= x <= 48 + 1e-9
        end = lambda x: x if home(x) else -42
        peak = max(map(abs, gaps)) * scale
        offset = gaps[-1] * scale
        assert r['event'] == ('cancel' if cancel else 'up')
        assert r['passes'] == '1001' and peak > TOL
        assert all(max(abs(q), abs(q+g)) < 57 for (_, q), g in zip(samples, gaps))
        expected_values = dict(
            samples=len(samples), want=goal, at=at, difference=abs(gaps[-1]),
            direct=home(goal), follow=home(at), changed=home(goal) != home(at),
            end=end(goal), easedEnd=end(at), endGap=abs(end(goal)-end(at)),
            priorPx=abs(gaps[-2])*scale, lastPx=offset, peakPx=peak,
            catchMm=0 if cancel else abs(gaps[-1])*lift,
            threadPx=min(5, max(-5, offset / 4)), threadMaxPx=min(5, peak / 4),
            directMaxPx=0, limits=0)
        for k, v in expected_values.items():
            assert abs(float(r[k])-v) < 5.1e-8, (key, k, v, r[k])
        if knots == 'all' and model == 'linear':
            if path in ('edge', 'wide'):
                assert abs(bounds(life, goal)-at) <= 1e-10
            if home(goal) != home(at):
                decisions.setdefault((room, rate, life), set()).add(path)
    assert not expected and count == 53370
    for view, rate, life in product(ROOMS, RATES, LIVES):
        assert decisions[view, rate, life] == {
            5: {'edge'}, 10: {'wide'}, 20: {'edge'}, 40: {'edge'},
            80: {'pause', 'slow', 'correct', 'edge'}}[life]
    print('Matched', len(rows), 'rows with', count, 'held samples in two views.')
    for span in (1/60, 1/90):
        low = crossing(48, 48., span)
        high = crossing(48, 48.25, span)
        assert low < high and bounds(high, 48, span) > 36
        print(f'{1000*span:.5f} ms per step, edge hits and outside misses in [{low:.8f}, {high:.8f}) ms')
    return rows


if __name__ == '__main__':
    from figure import drawing
    svg = drawing(check())
    dest = HERE / 'rim.svg'
    if '--figure' in sys.argv:
        dest.write_bytes(svg.encode('utf-8'))
    assert svg == dest.read_text(encoding='utf-8')
