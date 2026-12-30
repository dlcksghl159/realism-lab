"""Read the published figures and test the moving reflection with only Python."""
import struct
import zlib
from functools import lru_cache
from pathlib import Path

from optics import (ANGLES, CASES, CX, CY, DECODE, FIG, H, NEAR, R, SWEEP,
                    TOP, W, aim, cell, finish, luma, panel, resolved, tint)

HERE = Path(__file__).resolve().parent
SCALES = (1, 4, 8)


def require(test, msg):
    if not test:
        raise ValueError(msg)


def read_png(name, size):
    """The builder writes non-interlaced RGB8 PNGs. Decode their scan lines."""
    data = (HERE/name).read_bytes()
    require(data[:8] == b'\x89PNG\r\n\x1a\n', name)
    compressed, off = bytearray(), 8
    while off < len(data):
        length, kind = struct.unpack_from('>I4s', data, off)
        end = off + 8 + length
        chunk = data[off+8:end]
        require(zlib.crc32(data[off+4:end]) == struct.unpack_from('>I', data, end)[0], name)
        if kind == b'IHDR':
            require(struct.unpack('>IIBBBBB', chunk) == (*size, 8, 2, 0, 0, 0), name)
        elif kind == b'IDAT':
            compressed.extend(chunk)
        elif kind == b'IEND':
            break
        off = end + 4
    width, height = size
    raw = zlib.decompress(compressed)
    n = 3*width
    require(len(raw) == height*(n+1), name)
    rows, prev = [], bytearray(n)
    for i in range(0, len(raw), n+1):
        mode, row = raw[i], bytearray(raw[i+1:i+n+1])
        if mode == 1:
            for x in range(3, n):
                row[x] = (row[x]+row[x-3]) & 255
        elif mode == 2:
            row[:] = bytes((c+b) & 255 for c, b in zip(row, prev))
        elif mode in (3, 4):
            for x, v in enumerate(row):
                a, b, c = row[x-3] if x >= 3 else 0, prev[x], prev[x-3] if x >= 3 else 0
                if mode == 3:
                    pred = (a+b)//2
                else:
                    pa, pb, pc = abs(b-c), abs(a-c), abs(a+b-2*c)
                    pred = a if pa <= pb and pa <= pc else b if pb <= pc else c
                row[x] = (v+pred) & 255
        else:
            require(mode == 0, name)
        rows.append(bytes(row))
        prev = row
    return rows


def region(rows, center, x, y, w, h):
    left, top = center[0]+x, center[1]+y
    return tuple(line[left*3:(left+w)*3] for line in rows[top:top+h])


def verify_pairs(main, sheet):
    # No markings over the floats. The first comparison includes the water below.
    left = [region(main, panel(i), 0, 0, W//2, H) for i in range(4)]
    require(left[0] == left[1] == left[3] != left[2], 'left gallery panels')
    for i in range(4):
        x, y = panel(i)
        for k in (0, 1):
            a = region(main, (x+CX[k], y+CY), -72, TOP, *NEAR)
            b = region(sheet, cell(i, 2, 1, k), -72, TOP, *NEAR)
            require(a == b, 'gallery vs centre of sweep')
    for j in range(len(ANGLES)):
        for s in SCALES:
            r = R//s
            bounds = (-72, TOP, *NEAR) if s == 1 else (-r, -r, 2*r, 2*r)
            for k, matches in ((0, (0, 1, 3)), (1, (0, 2))):
                cut = [region(sheet, cell(i, j, s, k), *bounds) for i in matches]
                require(all(c == cut[0] for c in cut[1:]), 'receiver mismatch')


def verify_detail(sheet):
    detail = read_png('probe.png', (1312, 362))
    x, y = cell(1, 0, 8, 1)
    u, v = aim(ANGLES[0], 8)
    for i in range(17):
        for j in range(17):
            source = region(sheet, (x+u, y+v), i-8, j-8, 1, 1)
            for dx in (24, 322):
                zoom = region(detail, (dx, 58), i*16+8, j*16+8, 1, 1)
                require(zoom == source, 'magnified crop mismatch')


def linear(rgb):
    return tuple(DECODE[c] for c in rgb)


def scan(sheet, j, s):
    """Measure peak x and contiguous half-peak width on the predicted row."""
    x, y = cell(0, j, s, 0)
    y += aim(ANGLES[j], s)[1]
    r = NEAR[0]//2//s
    vals = [luma(linear(sheet[y][3*t:3*t+3])) for t in range(x-r, x+r)]
    peak = max(vals)
    mid = lo = hi = vals.index(peak)
    while lo and vals[lo-1] >= peak/2:
        lo -= 1
    while hi+1 < len(vals) and vals[hi+1] >= peak/2:
        hi += 1
    require(lo > 0 and hi+1 < len(vals), 'truncated peak')
    return mid-r+.5, hi-lo+1, peak


@lru_cache(None)
def samples(j, s, k, radius):
    angle = ANGLES[j]
    u, v = aim(angle, s)
    return [(x, y, *resolved(x, y, angle, k, s))
            for y in range(v-radius, v+radius+1)
            for x in range(u-radius, u+radius+1)]


def measure(sheet, i, j, s, k, radius=2):
    x, y = cell(i, j, s, k)
    colors = []
    for u, v, room, light in samples(j, s, k, radius):
        p = (x+u)*3
        rgb = tuple(sheet[y+v][p:p+3])
        expect = finish(room, light, CASES[i][k])
        require(rgb == expect, f'pixel mismatch at {i}, {j}, {s}, {k}, {u}, {v}')
        colors.append(linear(rgb))
    return (sum(r-b for r, g, b in colors)/len(colors),
            sum(map(luma, colors))/len(colors))


def boundary(j, s, threshold):
    """Exhaust the tint dial at constant Y. The right float alone changes."""
    points = samples(j, s, 1, 2)
    results = []
    for q in range(256):
        require(abs(luma(tint(q/255))-1) < 1e-12, 'tint altered luminance')
        pixels = [linear(finish(room, extra, q/255)) for _, _, room, extra in points]
        results.append(sum(r-b for r, g, b in pixels)/len(points))
    require(results == sorted(results), 'nonmonotone response')
    first = next((q for q, v in enumerate(results) if v >= threshold), 256)
    return first, results[first-1:first+1]


def check():
    sheet = read_png('sweep.png', SWEEP)
    verify_pairs(read_png('floats.png', FIG), sheet)
    verify_detail(sheet)
    scores = {(i, j, s, k): measure(sheet, i, j, s, k)
              for s in SCALES for j in range(5) for i in range(4) for k in range(2)}
    a = scores[0, 2, 1, 0][0]
    d = scores[3, 2, 1, 1][0]
    cut = (a+d)/2
    require(round(cut, 6) == .302154, 'calibration changed')
    print(f'Near anchors {a:.6f}, {d:.6f}. Midpoint {cut:.6f}.')
    maxima = []
    steps = []
    for s in SCALES:
        print(f'\n1/{s}    angle    x    width   peak Y      R-B left A    right A     B     C     D')
        scans = [scan(sheet, j, s) for j in range(len(ANGLES))]
        if s == 1:
            widths = [row[1] for row in scans]
            require(scans[-1][0] - scans[0][0] == 89, 'near travel changed')
            require((min(widths), max(widths)) == (21, 25), 'near width changed')
        if s == 8:
            require(all(w == 3 for _, w, _ in scans), 'small width changed')
        for j, angle in enumerate(ANGLES):
            x, width, peak = scans[j]
            hero = scores[0, j, s, 0][0]
            rivals = [scores[i, j, s, 1][0] for i in range(4)]
            delta = abs(scores[1, j, s, 1][1] - scores[3, j, s, 1][1])
            maxima.append(delta)
            require(hero >= cut > scores[2, j, s, 0][0], 'lamp control')
            require(max(rivals[0], rivals[2], rivals[3]) < cut, 'false alarm')
            steps.append((boundary(j, s, cut), s, angle))
            print(f'{angle:10}  {x:5.1f}    {width:2}     {peak:.4f}       {hero:.4f}     ',
                  ' '.join(f'{v:6.4f}' for v in rivals))
        matches = [ANGLES[j] for j in range(5) if scores[1, j, s, 1][0] >= cut]
        require(matches == list(ANGLES[1:] if s == 8 else ANGLES), 'B changed')
        print('B crosses at', matches)
        if s == 8:
            for k in range(2):
                for j in range(5):
                    for i in range(4):
                        score = measure(sheet, i, j, s, k, 1)[0]
                        require((score >= cut) == bool(CASES[i][k]), '3x3 test')
    require(max(maxima) < .00143, 'B vs D brightness control')
    require(min(t[0][0] for t in steps) == 132, 'tint boundary changed')
    require(sum(step[0] == 132 and s == 1 for step, s, _ in steps) == 4,
            'tint boundary count changed')
    print('Smallest frame at -52 degrees, lacquer in B')
    for radius in (2, 1):
        score, _ = measure(sheet, 1, 0, 8, 1, radius)
        print(f'  {radius*2+1}px sample {score:.6f}, margin {score-cut:+.6f}')
    print(f'Maximum patch mean B vs D Y difference {max(maxima):.6f}')
    print('First failing code by view (256 means no crossing)',
          [values[0] for values, s, a in steps])
    first = min(t[0][0] for t in steps)
    for (q, scores), s, angle in steps:
        if q == first:
            print(f'1/{s} at {angle:+d} degrees. Code {q-1} gives {scores[0]:.6f}. '
                  f'Code {q} gives {scores[1]:.6f}.')
    print('Checks passed.')


if __name__ == '__main__':
    check()
