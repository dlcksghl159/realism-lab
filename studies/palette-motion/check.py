"""Read-only replay with Python 3.10 or later. See README.md for output fields."""
from pathlib import Path
import sys

from bend import SWATCHES, Pose, plans
from chart import chart
from draw import hud, hud_pixel, picture, shot
from measure import evaluate, observe
from phase import phases, summary
from search import choices, shortlist

HERE = Path(__file__).resolve().parent


def require(ok, detail):
    if not ok:
        raise ValueError(detail)


def line(*fields):
    return '\t'.join(f'{x:.5f}' if isinstance(x, float) else str(x) for x in fields)


def display(anchors):
    canvas = shot()
    picture('bend.png', canvas, 4)
    require(len(set(SWATCHES)) == 32 and {k for r in canvas.rows for k in r} == set(range(32)), 'palette')
    overlay = hud()
    steady = [hud_pixel(p, k, 0) for p, k in overlay.items()]
    require(steady == [canvas.rows[y][x] for x, y in overlay], 'locked overlay')
    require(len(overlay) == 2664 and list(overlay.values()).count(254) == 48, 'HUD size')
    changed = 0
    for n, origin in enumerate(anchors):
        require(not any(xy in overlay for xy, *_ in Pose('bend', n).pixels()), 'overlap')
        moving = [hud_pixel(p, k, origin) for p, k in overlay.items()]
        require(all(a == b for a, b, k in zip(moving, steady, overlay.values()) if k != 254), 'glyph')
        if n:
            flips = sum(x != y for x, y in zip(previous, moving))
            require(flips in (0, 48), 'meter')
            changed += int(flips > 0)
        previous = moving
    require(changed == 27, 'meter changes')


def replay():
    results = ['run windows links plan a b quarters origin shade_dots worst_dots tracked_pct '
               'peak_pct screen_pct jump_rgb_pct'.replace(' ', '\t')]
    lookup = ['run allowed budget fits a b quarters origin shade_dots jump_rgb_pct'.replace(' ', '\t')]
    trace = ['run mode tracked_pct peak_pct screen_pct jump_rgb_pct complete_flips '
             'skip2_mismatch skip3_mismatch last2_diff last3_diff phase_bits'.replace(' ', '\t')]
    for run in ('rest', 'pan', 'half', 'bend', 'far'):
        cache = {}
        obs = observe(run, cache=cache)
        windows = sum(sum(g[0].values()) for g in obs[0])
        links = sum(sum(g[0].values()) for g in obs[1])
        for tag, q in ([(run, 2), ('quarter', 1)] if run == 'bend' else [(run, 2)]):
            data = evaluate(obs, q)
            if q == 2:
                half_mix = data
            for (label, origin), values in data.items():
                results.append(line(tag, windows, links, label, *plans(q)[label], origin, *values))
                if run == 'rest':
                    require(max(values[2:]) == 0, 'stopped pose')
            if run in ('pan', 'half'):
                require(data['wide', 'screen'][2] == 100, 'pan')
                require(abs(data['wide', 'surface'][0] - (8 if run == 'half' else 0)) < 1e-10, run)
            if run in ('bend', 'far'):
                all_pairs = list(choices(obs, q))
                require(len(all_pairs) == 4496, 'search space')
                for scope, budget, fits, best in shortlist(all_pairs):
                    if best is None:
                        lookup.append(line(tag, scope, budget, 0, *(['-']*6)))
                        continue
                    jump, shade, key, origin = best
                    lookup.append(line(tag, scope, budget, fits, *key, origin, shade, jump))
                for key, origin, error, jump in all_pairs:
                    for label in ('wide', 'close'):
                        if key == plans(q)[label]:
                            v = data[label, origin]
                            require(abs(error-v[0])+abs(jump-v[-1]) < 1e-9, 'mask moments')
        if run in ('bend', 'far'):
            seq = phases(run, obs)
            rows = summary(obs, seq)
            sparse = [phases(run, observe(run, step, cache), step) for step in (2, 3)]
            for mode in ('screen', 'center', 'surface'):
                value = half_mix['close', mode]
                require(max(abs(x-y) for x, y in zip(value[2:], rows[mode][0])) < 1e-9, mode)
            for mode, bits in seq.items():
                values, steps = rows[mode]
                mismatch = [sum(a != b for a, b in zip(bits[::s], z[mode]))
                            for s, z in zip((2, 3), sparse)]
                final = [int(bits[-1] != z[mode][-1]) for z in sparse]
                trace.append(line(run, mode, *values, sum(k == n for k, n in steps),
                                  *mismatch, *final, ''.join(map(str, bits))))
            require(rows['vote'][0][1] <= 50, 'majority')
            if run == 'bend':
                display(obs[3])
            else:
                figure = chart(seq, rows)
    return {'results.tsv': '\n'.join(results), 'search.tsv': '\n'.join(lookup),
            'phase.tsv': '\n'.join(trace), 'phase.svg': figure}


if __name__ == '__main__':
    outputs = replay()
    if len(sys.argv) == 3 and sys.argv[1] == '--show':
        print(outputs[sys.argv[2]])
    else:
        require(len(sys.argv) == 1, 'use no arguments, or --show with a table or SVG name')
        for name, value in outputs.items():
            require((HERE / name).read_text(encoding='ascii').rstrip() == value, name)
        print('Palette motion passed. 32 colors, six runs, two held changes, HUD and both figures.')
