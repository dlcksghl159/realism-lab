"""Rebuild the silhouette measures and read the original 8-bit display samples."""
from pathlib import Path
import struct
import zlib

from ink import H, W, SS, INK, courier
from light import (DIFFUSE, EDGE, FROZEN, KEYS, PAINT, PAIR, PROBE_Y, TIMES,
                   WALK, WIDTH, close_pos, coverage, edge_cell, encode,
                   masks, mix, pair_pos, swatches, walk_pos)


def require(condition, msg):
    if not condition:
        raise ValueError(msg)


def read(name, bounds):
    """Read only the RGB8, single unfiltered IDAT layout produced by build.py."""
    data = (Path(__file__).resolve().parent/name).read_bytes()
    require(data.startswith(b'\x89PNG\r\n\x1a\n'), name)
    pos = 8
    for tag in (b'IHDR', b'IDAT', b'IEND'):
        n, kind = struct.unpack_from('>I4s', data, pos)
        end = pos + 8 + n
        require(kind == tag, name)
        require(zlib.crc32(data[pos+4:end]) == struct.unpack_from('>I', data, end)[0], name)
        chunk = data[pos+8:end]
        if kind == b'IHDR':
            require(struct.unpack('>IIBBBBB', chunk) == (*bounds, 8, 2, 0, 0, 0), name)
        elif kind == b'IDAT':
            raw = zlib.decompress(chunk)
        pos = end+4
    width, height = bounds
    stride = width*3+1
    require(len(raw) == stride*height and not any(raw[::stride]), name)

    def pixel(origin, x, y):
        h = (origin[1]+y)*stride + (origin[0]+x)*3+1
        return raw[h:h+3]
    return pixel


def stats(actor):
    """Column histograms are sufficient since both masks depend on horizontal position."""
    kinds = range(1, len(INK))
    columns = []
    for x in range(SS*W):
        col = bytes(row[x] for row in actor)
        columns.append([col.count(i) for i in kinds])
    n_all, n_ink, n_both = 0, 0, 0
    metrics = [[0., 0., 0.] for _ in (FROZEN, DIFFUSE)]
    signs = [[set() for _ in range(3)] for _ in (FROZEN, DIFFUSE)]
    largest = 0
    when = []
    for t in TIMES:
        counts = [[0]*4 for _ in INK]
        for x, column in enumerate(columns):
            a, b = masks(x, t)
            for i, count in enumerate(column, 1):
                counts[i][2*b + (a and i == 1)] += count
        n_ink += sum(counts[1])
        n_both += counts[1][3]
        largest = max(largest, counts[1][3])
        if counts[1][3]:
            when.append(t)
        for ink in kinds:
            target = swatches(t, PAINT, ink)
            n_all += sum(counts[ink])
            for policy in (FROZEN, DIFFUSE):
                candidate = swatches(t, policy, ink)
                for k, n in enumerate(counts[ink]):
                    if not n:
                        continue
                    err = [a-b for a, b in zip(candidate[k], target[k])]
                    for channel, d in enumerate(err):
                        if d != 0:
                            signs[policy][channel].add(d > 0)
                    mass = n*sum(abs(d) for d in err)/3
                    metrics[policy][0] += mass
                    if ink == 1:
                        metrics[policy][1] += mass
                        if k == 3:
                            metrics[policy][2] += mass
    # With the same error sign per channel, equal-weight area averaging preserves
    # the sum of absolute linear differences after normalizing for pixel area.
    require(all(len(s) <= 1 for channels in signs for s in channels), 'cancelling colors')
    require(n_all == len(TIMES)*sum(SS*W-row.count(0) for row in actor), 'silhouette count')
    print('Frames', len(TIMES), 'with overlap', len(when), 'from', when[0], 'to', when[-1])
    print(f'Overlap covers {n_both/n_all:.4%} of the figure over time, '
          f'{largest*len(TIMES)/n_all:.4%} at peak.')
    print('Linear mean absolute channel difference for figure, paper and overlap')
    totals = []
    for k, (all_err, paper, both) in enumerate(metrics):
        values = (all_err/n_all, paper/n_ink, both/n_both)
        totals.append(values)
        print(('Held palette', 'Two lights')[k], *(f'{v:.8f}' for v in values))
    for k in range(2):
        require(totals[DIFFUSE][k] < totals[FROZEN][k], 'global comparison')
    require(totals[FROZEN][2] == 0 < totals[DIFFUSE][2], 'overlap comparison')
    require((len(when), round(n_both/n_all, 6)) == (23, .010046), 'overlap changed')
    require([tuple(round(d, 6) for d in score) for score in totals] ==
            [(.038299, .120010, 0.), (.002896, .017369, .288270)], 'errors changed')


def accuracy(actor, board, origin, s, t, policy):
    """Compare display bytes with fresh area averages of the colored samples."""
    unit = SS*s
    by_ink = [swatches(t, policy, ink) for ink in range(len(INK))]
    for x in range(264//s, 339//s):
        y = int(PROBE_Y/s)
        rgb = [0., 0., 0.]
        for row in actor[y*unit:(y+1)*unit]:
            for i in range(x*unit, (x+1)*unit):
                ink = row[i]
                require(ink == 1, 'trace crossed a printed mark')
                a, b = masks(i, t)
                shade = by_ink[ink][a+2*b]
                for k in range(3):
                    rgb[k] += shade[k]
        target = encode([v/unit**2 for v in rgb])
        require(board(origin, x, y) == target, f'paper at {s}x, t={t}, x={x}')


def edges(s, walk, detail):
    """The second test and the additive control share both masks."""
    x, y = edge_cell(s)
    by_time = []
    for t in TIMES:
        true_mass = product_mass = 0
        for i in range(264//s, 339//s):
            a, b, q = coverage(i, t, s)
            true_mass += q
            product_mass += a*b
        expected = max(0., WIDTH-abs(WIDTH-t))
        require(abs(true_mass*s-expected) < 1e-12, 'intersection width')
        if true_mass != product_mass:
            by_time.append((t, true_mass, product_mass))
    print(f'1/{s} scale. Position, true width and product width in output pixels', by_time)
    require(by_time == [(0, 0., .25), (36, 36/s, 36/s-.5), (72, 0., .25)], 'edge cases')
    # Shift the edge half a full-size pixel. It is now aligned only in the large frame.
    worst = 0.
    for t in TIMES:
        for i in range(264//s, 339//s):
            a, b, joint = coverage(i, t, s, shift=.5)
            worst = max(worst, abs(joint - a*b))
    require(abs(worst - (0 if s == 1 else 2/9)) < 1e-12, 'phase sensitivity')
    print(f'Half-pixel shift, largest overlap fraction error {worst:.6f}')
    for j, (t, col) in enumerate(((0, 1), (36, 3))):
        a, b, q = coverage(x, t, s)
        require((a, b, q) == (.5, .5, j*.5), 'matched marginals')
        if s == 3:
            for row in (0, 1):
                for i in range(-5, 6):
                    a, b, q = coverage(x+i, t, s)
                    display = encode(mix(t, a, b, q if row else a*b))
                    require(detail(close_pos(j, row), 28*(i+5)+14, 40) == display, 'detail')
                    if row == 1:
                        require(walk(walk_pos(PAINT, col), x+i, y) == display, 'ride vs detail')


def check():
    pair = read('crossing.png', PAIR)
    walk = read('ride.png', WALK)
    detail = read('edges.png', EDGE)
    actor = courier()
    require(len(actor) == H*SS, 'height')
    stats(actor)
    for t in TIMES:
        ordinary = swatches(t, DIFFUSE)
        require(ordinary[:3] == swatches(t, PAINT)[:3], 'ordinary states changed')
        for sun, fold, post, both in zip(*ordinary):
            require(abs(fold + post - sun - both) < 1e-12, 'nonadditive control')
    for i, policy in enumerate((DIFFUSE, PAINT)):
        accuracy(actor, pair, pair_pos(i), 1, 36, policy)
        for j, rgb in enumerate(swatches(36, policy)):
            require(pair(pair_pos(i), j*150+11, 421) == encode(rgb), 'swatch mismatch')
    for j, t in enumerate(KEYS):
        for policy in (FROZEN, DIFFUSE, PAINT):
            accuracy(actor, walk, walk_pos(policy, j), 3, t, policy)
    for s in (1, 3):
        edges(s, walk, detail)
    print('Checks passed.')


if __name__ == '__main__':
    check()
