"""Policy checks, complete-window counts and a separate time-interval challenge."""

from math import sqrt

from loom import crossing
from samples import COLUMNS, INK, TILES, changes, cell


def windows():
    lines = [['tile', 'white', 'width', 'height', 'min', 'max', 'rms']]
    for name, tile in TILES.items():
        assert sorted(tile) == list(range(16))
        for count in (5, 11):
            for w, h in ((7, 5), (5, 7), (9, 5)):
                whites = [
                    sum(tile[cell(x + i, y + j)] < count for x in range(w) for y in range(h))
                    for i in range(4) for j in range(4)
                ]
                mean = count * w * h / 16
                assert sum(whites) / 16 == mean
                rms = sqrt(sum((n - mean) ** 2 for n in whites) / 16)
                lines.append([name, count, w, h, min(whites), max(whites), rms])
    return lines


def choose(test, tip_cost=5, shade=1.5, fixed=False):
    for method in ('pan', 'split'):
        rail, tip = test['rail'][method], test['tip'][method]
        if max(rail['rms16'], tip['rms16']) > shade:
            continue
        if test['rail']['screen']['object16'] - rail['object16'] < 10:
            continue
        if tip['object16'] - test['tip']['screen']['object16'] > tip_cost:
            continue
        if fixed and max(rail['screen16'], tip['screen16']) > 5:
            continue
        return method
    if any(v['screen']['rms16'] > shade for v in test.values()):
        return 'none'
    return 'screen'


def choices(shots):
    lines = [['tile', 'scene', 'speed', 'standard', 'tip4', 'tip6', 'shade2', 'fixed']]
    for tile, rows in shots.items():
        grouped = {}
        for scene, speed, paint, rule, *values in rows:
            by_paint = grouped.setdefault((scene, speed), {'tip': {}, 'rail': {}})
            by_paint[paint][rule] = dict(zip(COLUMNS[4:], values))
        for (scene, speed), test in grouped.items():
            lines.append([tile, scene, speed, choose(test), choose(test, 4),
                          choose(test, 6), choose(test, shade=2), choose(test, fixed=True)])
    return lines


def intervals():
    lines = [['lag', 'paint', 'tile', 'grid', 'matches', 'hidden', 'edge', 'object16']]
    views = list(crossing('turn', 5, 64))
    for lag in (1, 3, 4, 7, 8, 15, 16):
        for name, shade in views[0].paints.items():
            totals = {(tile, method): 0 for tile in TILES for method in views[0].shifts(name)}
            count = hidden = edge = 0
            for i in range(16, 41):
                a, b = views[i], views[i - lag]
                pair = changes(a, b, name)
                count += pair.n.matched
                hidden += pair.n.hidden
                edge += pair.n.edge
                for tile, method in totals:
                    lut = INK[tile, shade]
                    _, total, _, _ = pair.changed(lut[a.shifts(name)[method]], lut[b.shifts(name)[method]])
                    totals[tile, method] += total
            for (tile, method), ink in totals.items():
                lines.append([lag, name, tile, method, count, hidden, edge, 100 * ink / (count * 16)])
    return lines
