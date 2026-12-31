"""Check the frozen paths and the numeric evidence offline. Python 3.10+."""
import csv
import hashlib
import json
import math
from pathlib import Path
import sys

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
VIEWS = ('overhead', 'oblique')
RULES = ('Hover', 'Seat', 'Reserve', 'Distance')
ENDS = dict(pause=21, away=33, slow=25, correct=24, fast=6, miss=6)
WINDOWS = dict(pause=(10, 21), away=(21, 32), slow=(17, 25),
               correct=(10, 24), fast=(5, 6))
COLUMNS = [m + str(t) for m in ('all', 'center', 'left') for t in (1, 4, 12, 32)]
EPS = 1e-6
A = math.radians(38)
S, C = math.sin(A), math.cos(A)


def verify_inputs():
    meta = json.loads((HERE / 'capture.json').read_text(encoding='utf-8'))
    assert set(meta['files']) == {'motion.tsv', 'pixels.tsv', 'controls.tsv'}
    assert meta['sources']['studies/spool/settle/before.md'] == (
        'fba4db48dbcd8d4b236e3915c7bfb766ab500d142675eab3400eb9dd8c3e5f39')
    for where, entries in ((HERE, meta['files']), (ROOT, meta['sources'])):
        for key, expected in entries.items():
            path = (where / key).resolve()
            assert path.is_relative_to(ROOT / 'studies/spool') or path.is_relative_to(ROOT / 'web/spool')
            data = path.read_text(encoding='utf-8').encode('utf-8')
            assert hashlib.sha256(data).hexdigest() == expected, key
    assert tuple(rec['view'] for rec in meta['views']) == VIEWS
    for rec in meta['views']:
        assert (rec['primary'], rec['draws']) == (200, 215)
        assert {-42, 37, 40, 42, 48}.issubset(rec['seats'])
    return meta


def rows(name):
    with (HERE / name).open('r', encoding='utf-8', newline='') as f:
        yield from csv.DictReader(f, delimiter='\t')


def path_q(path, t):
    if path in ('pause', 'away'):
        return min(42, -42 + 7*t) - (3*min(6, max(0, t-20)) if path == 'away' else 0)
    if path == 'slow':
        return -42 + 6*min(12, t) + min(12, max(0, t-12))
    if path == 'correct':
        return -42 + 79*min(12, t)/12 + min(3, max(0, t-20))
    if t == 6:
        return 48 if path == 'fast' else 48.25
    return -42 + 93*t/5


def replay(path, rule):
    q = [path_q(path, t) for t in range(ENDS[path]+1)]
    inside = [36 <= x <= 48 for x in q]
    placed = path != 'away' and inside[-1]
    samples = []
    clock = 0
    for i, x in enumerate(q[:-1]):
        if i:
            clock += int(inside[i-1] and inside[i]) - int(not inside[i])
            clock = min(6, max(0, clock))
        p = {'Hover': 0, 'Distance': max(0, 1-abs(x-42)/6)}.get(rule, clock/6)
        span = 12 if rule == 'Seat' else 9
        samples.append((x, 12-span*(3*p*p-2*p**3)))
    if placed:
        samples.append((q[-1], 0))
    return placed, samples


def footprint(view, q, h):
    if view == 'overhead':
        return q, 0
    # The ray through the seated grip meets the elevated grip plane closer
    # to the eye. Invert by similar triangles independently of pin.mjs.
    fraction = h/(8+300*S-26)
    return q*(1-fraction), (300*C-6)*fraction


def projector(view, width):
    height = {288: 216, 960: 600}[width]
    if view == 'overhead':
        scale = min(width/160, height/100)
        return lambda x, y, z: (x*scale, z*scale)
    focal = 300*min(width/166, height/112)

    def project(x, y, z):
        k = focal/(300-S*(y-8)-C*z)
        return x*k, (S*z-C*(y-8))*k
    return project


def expected(view, width, rule, path):
    placed, samples = replay(path, rule)
    project = projector(view, width)
    traces = {'cast': [], 'base': []}
    entries = exits = slide = 0
    for t, (q, h) in enumerate(samples):
        x, z = footprint(view, q, h)
        assert abs(x) <= 57 and abs(z) <= 26 and 0 <= h <= 20
        assert math.dist(project(q, 26, 6), project(x, h+26, z+6)) < EPS
        ref = project(q, 0, 0)
        for key, pos in [('cast', (x+.72*h, 0, z+.36*h)), ('base', (x, h, z))]:
            u, v = project(*pos)
            traces[key].append((u-ref[0], v-ref[1]))
        if 0 < t < ENDS[path]:
            old, prev = samples[t-1]
            entries += int(prev > 0 and h == 0)
            exits += int(prev == 0 and h > 0)
            if h == prev == 0:
                slide += abs(q-old)
    out = dict(entries=entries, exits=exits, slide=slide, commits=int(placed),
               finalX=samples[-1][0] if placed else -42, grab=1, stops=0)
    for key, values in traces.items():
        steps = [math.dist(a, b) for a, b in zip(values, values[1:])]
        peak = max(steps)
        out[key+'Peak'] = peak
        out[key+'Tick'] = next(i for i, v in enumerate(steps, 1) if peak-v <= EPS)
        out[key+'Up'] = steps[-1] if placed else '-'
    return out


def check_motion():
    data = {}
    for r in rows('motion.tsv'):
        key = r['view'], int(r['width']), r['method'], r['path']
        assert key not in data
        for field, value in expected(*key).items():
            if value == '-':
                assert r[field] == '-'
            else:
                assert abs(float(r[field])-value) <= EPS, (key, field, r[field], value)
        assert 0 <= float(r['error']) <= EPS
        data[key] = r
    assert set(data) == {(v, w, m, p) for v in VIEWS for w in (288, 960) for m in RULES for p in ENDS}
    return data


def check_pixels():
    # Check all expected pairs, nesting and duplicate projections. Rendering
    # from source is a separate check. No frame buffers have been archived.
    data, controls, known = {}, {}, {}

    def record(view, a, b, row):
        assert view in VIEWS and set(row) >= set(COLUMNS)
        values = tuple(int(row[k]) for k in COLUMNS)
        for i in (0, 4, 8):
            part = values[i:i+4]
            assert 0 <= part[3] <= part[2] <= part[1] <= part[0] <= 288*216
            removed = [v-w for v, w in zip(values[:4], part)]
            assert 0 <= removed[3] <= removed[2] <= removed[1] <= removed[0]
            assert removed[0] <= 49**2 * (1 if a[0] == b[0] else 2)
        poses = tuple(sorted((round(x, 8), round(y, 8)) for x, y in (a, b)))
        key = view, poses
        assert known.setdefault(key, values) == values, key
        if poses[0] == poses[1]:
            assert max(values) == 0
        return dict(zip(COLUMNS, values))

    for row in rows('pixels.tsv'):
        view, method, path = row['view'], row['method'], row['path']
        kind, t = row['kind'], int(row['tick'])
        key = view, method, path, kind, t
        assert key not in data
        samples = replay(path, method)[1]
        endpoint = samples[t-1] if kind == 'step' else (samples[t][0], 0)
        data[key] = record(view, samples[t], endpoint, row)
    required = set()
    for view in VIEWS:
        for method in RULES:
            for path, (start, end) in WINDOWS.items():
                first = start if path == 'away' else start+1
                for t in range(first, end+1):
                    required.add((view, method, path, 'step', t))
                if path in ('pause', 'correct'):
                    for t in range(12, 21):
                        required.add((view, method, path, 'place', t))
    assert set(data) == required

    for row in rows('controls.tsv'):
        view, label = row['view'], row['control']
        values = {col: int(row[col]) for col in COLUMNS}
        assert (view, label) not in controls
        if label.startswith('lit'):
            a, b = map(int, label[3:].split('-'))
            record(view, (42, a), (42, b), row)
        elif label.startswith('bare'):
            a, b = map(int, label[4:].split('-'))
            record(view, (42, -a-1), (42, -b-1), row)
            if view == 'overhead':
                assert not max(values.values())
        elif label.startswith('shadows'):
            h = int(label[7:])
            record(view, (42, -h-1), (42, h), row)
        else:
            assert not any(values.values())
        controls[view, label] = values
    names = ['repeat37', 'repeat42'] + ['prefix'+m for m in RULES]
    names += [mode+s for mode in ('lit', 'bare') for s in ('0-3', '0-12', '3-12')]
    names += ['shadows'+s for s in ('0', '3', '12')]
    assert set(controls) == {(v, n) for v in VIEWS for n in names}
    return data, controls


def decide(motion, pixels, column):
    result = []
    for m in RULES[1:]:
        keep = True
        for view in VIEWS:
            for path in ('pause', 'slow', 'correct', 'fast'):
                a = float(motion[view, 288, m, path]['castPeak'])
                b = float(motion[view, 288, 'Hover', path]['castPeak'])
                keep &= (a < b-EPS if path in ('pause', 'slow') else a <= b+EPS)
            for path in ('pause', 'correct'):
                for tick in range(12, 21):
                    a = pixels[view, m, path, 'place', tick][column]
                    b = pixels[view, 'Hover', path, 'place', tick][column]
                    keep &= a > 0 or b == 0
        if keep:
            result.append(m)
    return result


def main():
    if not __debug__:
        raise RuntimeError('Run without Python optimization to exercise assertions')
    if sys.argv[1:] not in ([], ['--figure']):
        raise SystemExit('Optional --figure redraws pause.svg')
    meta = verify_inputs()
    motion = check_motion()
    pixels, controls = check_pixels()
    decisions = {col: decide(motion, pixels, col) for col in COLUMNS}
    assert all(d == ['Reserve', 'Distance'] for d in decisions.values())
    print(len(motion), 'motion summaries,', len(pixels), 'pixel comparisons,', len(controls), 'controls')
    print('Pass in all twelve cover and threshold settings:', ', '.join(decisions['center12']))
    print('Each pair gives peak and release. Exposed pixels include pointer travel.')
    for view in VIEWS:
        print(view, '  288 px   pause        away         slow         correct      fast')
        for rule in RULES:
            area, cast = [], []
            for path, (lo, hi) in WINDOWS.items():
                first = lo if path == 'away' else lo+1
                changed = [pixels[view, rule, path, 'step', t]['center12'] for t in range(first, hi+1)]
                up = '-' if path == 'away' else str(changed[-1])
                area.append(f'{max(changed)}/{up}')
                v = motion[view, 288, rule, path]
                up = '-' if path == 'away' else f'{float(v["castUp"]):.2f}'
                cast.append(f'{float(v["castPeak"]):.2f}/{up}')
            for label, values in [('cast', cast), ('area', area)]:
                print(f'{rule:8} {label}     ' + ' '.join(f'{p:12}' for p in values).rstrip())
    for t in (1, 4, 12, 32):
        matches = [sum(d['center'+str(t)] == 0 for k, d in pixels.items()
                       if k[1] == rule and k[3] == 'place') for rule in RULES]
        print('Held matches of 36, cutoff', t, dict(zip(RULES, matches)))
    print('Saved renderer', meta['chromium'], 'Three', meta['three'])
    from figure import draw
    file = HERE / 'pause.svg'
    svg = draw(replay('pause', 'Reserve')[1], pixels, controls)
    if '--figure' in sys.argv:
        file.write_text(svg, encoding='utf-8', newline='\n')
    assert file.read_text(encoding='utf-8') == svg
    print('Matched', file.name)


if __name__ == '__main__':
    main()
