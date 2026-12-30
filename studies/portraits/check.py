"""Read-only replay for A Fleck of Gold. Use --save only to replace the ledgers."""
import argparse
import csv
import io
import json
import math
from pathlib import Path

HERE = Path(__file__).resolve().parent
POSES = json.loads((HERE / 'poses.js').read_text(encoding='utf-8').split('const PILOT_KEYS = ')[1])
PINS = [(28, 9), (47, 13), (34, 28)]
SPOT, CHECK = (37, 17), (33, 21)
INSET = [tuple((a + b) / 2 for a, b in zip(point, SPOT)) for point in PINS]
METHODS = ['original', 'pivot', 'skull', 'keys', 'pins', 'crease']
KEYS = [0, 14, 20, 30, 42]
HOLDS = [14, 20, 25, 30]


def rad(deg):
    return deg * math.pi / 180


def setup(pose):
    yaw, lift, x, y = pose[:4]
    a, b = rad(yaw), rad(lift)
    sa, ca, sb, cb = math.sin(a), math.cos(a), math.sin(b), math.cos(b)
    # Two rows of the composite transform in homogeneous coordinates.
    return ((ca, 0, sa, 174 + x), (sa * sb, cb, -ca * sb, 159 + y))


def project(pose, point):
    return tuple(sum(a * b for a, b in zip(row, (*point, 1))) for row in setup(pose))


def cheek(pose, uv, dent, crease=False):
    u, v = uv
    smile, puff = pose[4:6]
    depth = 82 * math.sqrt(1 - u * u / 7396 - v * v / 12321)
    a = smile * math.exp(-((abs(u) - 37) ** 2 / 900 + (v - 23) ** 2 / 625))
    b = puff * math.exp(-((abs(u) - 39) ** 2 / 576 + (v - 24) ** 2 / 441))
    inward = smile * max(0, 1 - math.dist(uv, SPOT) ** 2 / 25) ** 2 if dent else 0
    slip = smile if crease else 0
    # All test addresses lie in the positive half.
    return (u + 2.8 * a + 3.1 * b + 9 * slip,
            v - 6 * a + 2 * b - 2.25 * inward - 10 * slip,
            depth + 2 * a + 9 * b - .65 * inward + 3 * slip)


def skin(pose, uv, dent):
    return project(pose, cheek(pose, uv, dent))


def weights(uv, pins=PINS):
    # Solve a 2 × 2 system with the last pin as the origin.
    (a, c), (b, d), (x, y) = [(u - pins[2][0], v - pins[2][1]) for u, v in (*pins[:2], uv)]
    first = (d * x - b * y) / (a * d - b * c)
    second = (a * y - c * x) / (a * d - b * c)
    if pins == PINS or uv == SPOT:
        assert 0 < first < 1 and 0 < second < 1 - first
    return first, second, 1 - first - second


def ink(index, uv, dent, method, sampling=None, poses=POSES):
    pose = poses[index]
    if method == 'original':
        return skin(pose, uv, dent)
    if method == 'pivot':
        return project(pose, (0, 0, 0))[0] + uv[0], project(pose, (0, 0, 0))[1] + uv[1]
    if method == 'skull':
        return project(pose, cheek(POSES[0], uv, False))
    if method == 'keys':
        for i, j in zip(KEYS, KEYS[1:]):
            if i <= index <= j:
                a, b = (skin(poses[k], uv, dent) for k in (i, j))
                return tuple((x * (j - index) + y * (index - i)) / (j - i) for x, y in zip(a, b))
    assert method in ('pins', 'crease', 'inset')
    triangle = INSET if method == 'inset' else PINS
    pins = []
    for n, q in enumerate(triangle):
        p = project(pose, cheek(pose, q, dent, method == 'crease' and n == 2))
        if sampling:
            scale, *phase = sampling
            p = tuple((math.floor(scale * x + a + .5) - a) / scale for x, a in zip(p, phase))
        pins.append(p)
    return tuple(sum(k * p for k, p in zip(weights(uv, triangle), axis)) for axis in zip(*pins))


def marks(dent, method, sampling=None, poses=POSES):
    previous = {}
    for i, pose in enumerate(poses):
        row = [i, 'dent' if dent else 'broad', method]
        for uv in (SPOT, CHECK):
            target = skin(pose, uv, dent)
            paint = ink(i, uv, dent, method, sampling, poses)
            delta = tuple(x - y for x, y in zip(paint, target))
            change = math.dist(delta, previous.get(uv, delta))
            previous[uv] = delta
            if uv == SPOT:
                row.extend([*target, *paint])
            row.extend([math.hypot(*delta), change])
        yield row


def eye(pose, rule, aim, side, density=40):
    smile, puff, lid, brow = pose[4:8]
    a, b = map(rad, pose[:2])
    horizontal, vertical = rad(26), rad({'upper': 6, 'lower': -8, 'high': 21}[aim])
    px, py = project(pose, (side * 32, -13, 58))
    px += 17.5 * math.sin(horizontal) * math.cos(vertical)
    py -= 17.5 * math.sin(vertical)
    # Invert the two-dimensional projected disc. At any x the unit circle
    # inequality is a quadratic in the vertical coordinate of that disc.
    ax = 9.1 * math.cos(horizontal)
    bx = 9.1 * math.sin(horizontal) * math.sin(vertical)
    by = 9.1 * math.cos(vertical)
    c = 1 + (bx / ax) ** 2
    x0 = project(pose, (side * 12, -11, 78))[0]
    x1 = project(pose, (side * 52, -15, 64))[0]
    width = abs(x1 - x0)
    linear = 40 * side * math.cos(a)
    quad = -14 * math.sin(a)
    if rule == 'plane':
        linear, quad = linear + quad, 0
    assert min(linear * side, (linear + 2 * quad) * side) > 0
    # Split at the nasal border to avoid a white-area bias on narrow poses.
    cuts = [min(x0, x1), max(x0, x1)]
    if cuts[0] < px < cuts[1]:
        cuts.insert(1, px)
    inside = white = 0
    for x_start, x_end in zip(cuts, cuts[1:]):
        n = math.ceil((x_end - x_start) * density)
        dx = (x_end - x_start) / n
        for j in range(n):
            x = x_start + dx * (j + .5)
            u = x - x0
            t = 2 * u / (linear + side * math.sqrt(linear * linear + 4 * quad * u))
            assert 0 <= t <= 1
            height = (4 * t - 4 * t * t) ** .85
            v = -11 - 4 * t - 1.5 * smile + 3.2 * height * (1 - lid)
            z = 78 - 14 * (t if rule == 'plane' else t ** 2)
            y = 159 + pose[3] + v * math.cos(b) + (side * (12 + 40 * t) * math.sin(a) - z * math.cos(a)) * math.sin(b)
            unit = height * lid * math.cos(b)
            upper = y - (10.4 + .9 * brow - 1.2 * smile + .8 * puff) * unit
            lower = y + (6.4 - 3.5 * smile + 1.2 * puff) * unit
            h = (x - px) * bx / (ax * ax)
            root = math.sqrt(max(0, h * h - c * (((x - px) / ax) ** 2 - 1)))
            top = py + by * (h - root) / c
            bottom = py + by * (h + root) / c
            length = max(0, min(bottom, lower) - max(top, upper))
            inside += length * dx
            if (x - px) * side < 0:
                white += (lower - upper - length) * dx
    return width, 100 * inside / (math.pi * ax * by), white, px, py


def check_setup():
    assert len(POSES) == 43 and POSES[0] == POSES[-1]
    assert all(len(row) == 10 for row in POSES)
    assert all(POSES[i][0] == 38 for i in HOLDS)
    assert POSES[14][:4] == POSES[20][:4]
    assert POSES[25][:4] == POSES[30][:4]
    for i, pose in enumerate(POSES):
        for q in (*PINS, *INSET, CHECK):
            assert skin(pose, q, True) == skin(pose, q, False)
        for q in (SPOT, CHECK):
            still = [*pose[:4], 0, 0]
            assert ink(i, q, False, 'skull') == skin(still, q, False)
        # Local front-facing check at the paint and the surrounding dent.
        for x in range(32, 43):
            for y in range(12, 23):
                p, a, b = (skin(pose, pt, True) for pt in ((x, y), (x + .1, y), (x, y + .1)))
                assert (a[0] - p[0]) * (b[1] - p[1]) > (a[1] - p[1]) * (b[0] - p[0])
    for method in METHODS:
        assert math.dist(ink(0, SPOT, False, method), skin(POSES[0], SPOT, False)) < 1e-10
    assert all(math.dist(ink(i, SPOT, True, 'keys'), skin(POSES[i], SPOT, True)) < 1e-10 for i in KEYS)
    for aim in ('upper', 'lower', 'high'):
        for s in (-1, 1):
            assert eye(POSES[0], 'plane', aim, s) == eye(POSES[0], 'curve', aim, s)

def ledger(name, rows, save):
    out = io.StringIO()
    writer = csv.writer(out, delimiter='\t', lineterminator='\n')
    for row in rows:
        writer.writerow([format(v, '.4f') if isinstance(v, float) else v for v in row])
    target = HERE / name
    if save and (not target.exists() or out.getvalue() != target.read_text(encoding='utf-8')):
        target.write_text(out.getvalue(), encoding='utf-8', newline='\n')
    elif out.getvalue() != target.read_text(encoding='utf-8'):
        raise SystemExit(f'{name} differs from replay')


def second_pass(save, heading):
    print('Inset spot and check weights', weights(SPOT, INSET), weights(CHECK, INSET))
    assert all(math.dist(q, SPOT) > 5 for q in INSET)
    mirror = [[-p[0], *p[1:]] for p in POSES]
    data = [heading]
    transfer = ['turn surface method scale phase_x phase_y peak_px drawing peak_step_px check_px missed'.split()]
    grids = [(s, x, y) for s in (1, 2) for x in (0., .5) for y in (0., .5)]
    for side, poses in [('far', POSES), ('near', mirror)]:
        for dent in (False, True):
            for method in ('pins', 'inset'):
                for sample in [None, *grids]:
                    rows = list(marks(dent, method, sample, poses))
                    if side == 'far' and method == 'inset' and sample is None:
                        data.extend(rows)
                    peak = max(rows, key=lambda r: r[7])
                    missed = sum((r[7] > 1.5 or r[8] > 1) and r[9] <= 1.5 and r[10] <= 1 for r in rows)
                    transfer.append([side, peak[1], method, *(sample or ('raw', '-', '-')), peak[7], peak[0],
                                     max(r[8] for r in rows), max(r[9] for r in rows), missed])
                print(side, peak[1], method, 'raw and worst 1x, 2x', [
                    (round(max(r[6] for r in group), 3), round(max(r[8] for r in group), 3))
                    for group in (transfer[-9:-8], transfer[-8:-4], transfer[-4:])])
    ledger('inset.tsv', data, save)
    ledger('transfer.tsv', transfer, save)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--save', action='store_true', help='write the tables after replay')
    save = parser.parse_args().save
    check_setup()
    data = ['drawing surface method target_x target_y ink_x ink_y error_px step_px check_px check_step_px'.split()]
    phases = ['surface method scale phase_x phase_y peak_px peak_step_px'.split()]
    for dent in (False, True):
        for method in METHODS:
            rows = list(marks(dent, method))
            data.extend(rows)
            worst = max(rows, key=lambda r: r[7])
            step = max(rows, key=lambda r: r[8])
            missed = [r[0] for r in rows if (r[7] > 1.5 or r[8] > 1) and r[9] <= 1.5 and r[10] <= 1]
            print(worst[1], method, 'peak %.3f at %d, step %.3f at %d, check %.3f, missed %d' %
                  (worst[7], worst[0], step[8], step[0], max(r[9] for r in rows), len(missed)))
            if method in ('pins', 'crease'):
                for scale in (1, 2):
                    for x in (0., .5):
                        for y in (0., .5):
                            shifted = list(marks(dent, method, (scale, x, y)))
                            phases.append([worst[1], method, scale, x, y, max(r[7] for r in shifted), max(r[8] for r in shifted)])
                    print('   ', scale, 'x', [round(max(r[i] for r in phases[-4:]), 3) for i in (5, 6)])
    eyes = ['drawing opening aim side width_px iris_pct inner_white_px2 pupil_x pupil_y'.split()]
    high = [eyes[0]]
    for rule in ('plane', 'curve'):
        for aim in ('upper', 'lower', 'high'):
            holds = []
            for i, pose in enumerate(POSES):
                for side in (1, -1):
                    result = eye(pose, rule, aim, side)
                    assert 0 <= result[1] <= 100.001 and result[2] >= 0
                    if i in HOLDS:
                        fine = eye(pose, rule, aim, side, 160)
                        assert abs(result[1] - fine[1]) < .01 and abs(result[2] - fine[2]) < .02
                        holds.append([result[1], i, side, result[2]])
                    (high if aim == 'high' else eyes).append([i, rule, aim, side, *result])
            least, at, which, _ = min(holds)
            print(rule, aim, 'least iris %.2f at %d on %d, least inner white %.2f' %
                  (least, at, which, min(h[3] for h in holds)))
    ledger('marks.tsv', data, save)
    ledger('rounding.tsv', phases, save)
    ledger('eyes.tsv', eyes, save)
    ledger('high.tsv', high, save)
    second_pass(save, data[0])
    print('Verified', len(data) - 1 + 2 * len(POSES), 'mark placements,', len(phases) - 1, 'phase tests,',
          len(eyes) + len(high) - 2, 'eye masks and 72 transfer conditions')


if __name__ == '__main__':
    main()
