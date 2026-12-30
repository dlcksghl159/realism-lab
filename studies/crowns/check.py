"""Replay every leg and compare committed tables without third-party packages."""

import argparse
import csv
import io
import json
import os
from concurrent.futures import ProcessPoolExecutor
from dataclasses import asdict
from pathlib import Path

import grove as g
from measure import raster, run

HERE = Path(__file__).resolve().parent
ALL = g.SEEDS + g.FRESH


def dataset():
    """The offline viewer reads these same positions, indices and rule constants."""
    return dict(
        width=g.W, height=g.H, focus=g.FOCUS, horizon=g.HORIZON, eye=g.EYE,
        start=g.FRONT, end=g.BACK, row=g.STEP, watch=g.WATCH,
        enter=g.ENTER, release=g.EXIT, close=g.CLOSE,
        coarse=g.COARSE, fine=g.FINE, edges=g.EDGES, counts=g.COUNTS, full=g.FULL,
        rules=[dict(**asdict(rule), cutoffs=[rule.entry(i) for i in range(12)]) for rule in g.RULES],
        stands={seed: g.grove(seed) for seed in ALL},
    )


def det(a, b, c):
    x, y, z = a
    r, s, t = b
    u, v, w = c
    return x * (s * w - t * v) + y * (t * u - r * w) + z * (r * v - s * u)


def check_orientation(part):
    """Sufficient sign test for every point on a continuous shoulder morph."""
    centre = [(a + b) / 2 for a, b in zip(part[2][6], part[2][7])]
    low, high = ([tuple(x - y for x, y in zip(p, centre)) for p in points]
                 for points in (g.split(part[3]), part[2]))
    for i, j, k in g.FINE:
        a, b, c = low[i], low[j], low[k]
        d, e, f = high[i], high[j], high[k]
        # Signed volume is cubic. Group by the number of fine endpoints in a term.
        assert det(a, b, c) > 0 and det(d, e, f) > 0
        assert det(a, b, f) + det(a, e, c) + det(d, b, c) > 0
        assert det(a, e, f) + det(d, b, f) + det(d, e, c) > 0


def validate():
    assert (len(g.EDGES), len(g.COARSE), len(g.FINE), g.FULL) == (18, 12, 48, 2880)
    for faces in (g.COARSE, g.FINE):
        directed = [(a, b) for i, j, k in faces for a, b in ((i, j), (j, k), (k, i))]
        assert len(directed) == len(set(directed))
        assert set(directed) == {(b, a) for a, b in directed}
    for speed in (3, 24):
        for half in (False, True):
            grid = g.path(speed, half=half)
            assert grid[::-1] == g.path(speed, True, half)
            assert grid[0] + grid[-1] == g.FRONT + g.BACK
    for seed in ALL:
        for i, tree in enumerate(g.grove(seed)):
            assert tree['foot'][2] == i // 4 * g.STEP
            for part in tree['parts']:
                assert [len(v) for v in part] == [8, 8, 26, 8]
                d = g.CLOSE - tree['foot'][2]
                for points in part:
                    for x, y, z in points:
                        assert 0 <= g.W / 2 + g.FOCUS * x / (z + d) <= g.W
                        assert 0 <= g.HORIZON - g.FOCUS * (y - g.EYE) / (z + d) <= g.H
                assert [(x, z) for x, y, z in part[1]] == [(x, z) for x, y, z in part[3]]
                assert part[1][6:] == part[3][6:]
                check_orientation(part)
                # Every midpoint must land on its coarse edge with zero detail.
                v = g.split(part[3])
                for j, (a, b) in enumerate(g.EDGES, 8):
                    assert all(2 * m == p + q for m, p, q in zip(v[j], v[a], v[b]))
        # Compare both sides including a near and an intermediate state.
        crown = g.grove(seed)[g.WATCH]['parts']
        for amount in (0, 4000, 10_000):
            a = raster(crown, 52_000 - amount, 3, amount, 2)
            b = raster(crown, 52_000 - amount, 3, amount, 2, two_sided=True)
            assert a and a == b


def tsv(rows):
    fields = list(dict.fromkeys(key for row in rows for key in row))
    buf = io.StringIO()
    writer = csv.DictWriter(buf, fieldnames=fields, delimiter='\t', lineterminator='\n')
    writer.writeheader()
    for row in rows:
        writer.writerow({k: f'{v:.5f}' if isinstance(v, float) else v for k, v in row.items()})
    return buf.getvalue()


def probes():
    """Independent sample counts for the browser test, including a moving pose."""
    counts = []
    for seed in ALL:
        trees = g.grove(seed)
        for frame in (19, 20, 26, 44):
            d = g.path(24)[frame]
            for rule in (g.RULES[0], g.RULES[-1]):
                mask = 0
                for i, tree in enumerate(trees):
                    _, amount = rule.state(i, d, False)
                    mask |= raster(tree['parts'], d, rule.shape, amount, 2)
                counts.append(dict(seed=seed, frame=frame, rule=rule.key, covered=mask.bit_count()))
    return counts


def replay(extra, serial):
    workers = min(len(ALL), os.cpu_count() or 1)
    if serial or workers == 1:
        yield from (run(seed, extra) for seed in ALL)
    else:
        with ProcessPoolExecutor(max_workers=workers) as pool:
            yield from pool.map(run, ALL, [extra] * len(ALL))


def compare(name, value, save):
    target = HERE / name
    if save:
        target.write_text(value, encoding='utf-8', newline='\n')
    elif target.read_text(encoding='utf-8') != value:
        raise SystemExit(f'{name} differs from replay')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--extra', action='store_true', help='also check shape selection and three sample grids')
    parser.add_argument('--save', action='store_true', help='run all checks and rebuild tables and viewer data')
    parser.add_argument('--serial', action='store_true', help='replay the stands one at a time')
    args = parser.parse_args()
    extra = args.extra or args.save
    validate()
    sets = {'summary.tsv': [], 'rides.tsv': [], 'trace.tsv': [], 'sampling.tsv': [],
            'radial.tsv': [], 'screen.tsv': []}
    for seed, data in zip(ALL, replay(extra, args.serial)):
        for table, rows in zip(sets.values(), data):
            table.extend(rows)
        summary = {row['rule']: row for row in data[0]}
        for field in ('step_px', 'row_px', 'drift_px', 'mean_pct', 'hitch_px'):
            assert summary['both'][field] == summary['shoulders'][field]
        if seed in g.SEEDS:
            assert summary['fine']['shape_pct'] == summary['fine']['change_pct'] == 0
            assert summary['fine']['failed'] == 'budget'
            assert summary['cheap']['mean_pct'] == 25
        passing = [r['rule'] for r in data[0] if r['failed'] == 'pass']
        print(f"Seed {seed} passed {', '.join(passing) or 'none'}")
    for name, rows in sets.items():
        if rows:
            compare(name, tsv(rows), args.save)
    compare('probes.tsv', tsv(probes()), args.save)
    model = json.dumps(dataset(), separators=(',', ':'))
    compare('grove-data.js', '// Generated by check.py --save\nconst GROVE = ' + model + '\n', args.save)
    print(f"Verified {len(sets['rides.tsv'])} legs and {len(sets['trace.tsv'])} positions")


if __name__ == '__main__':
    main()
