"""Offline audit of the published Glasshouse corner witnesses. Python 3.10+."""
from csv import DictReader
from math import acos, atan2, cos, degrees, hypot, pi, sin, sqrt
from pathlib import Path
from struct import pack, unpack

HERE = Path(__file__).resolve().parent
RATE = pi / 3
EPS = 1e-9  # subdivision target in meters, tighter than the 5 nm reporting guard
A, B, G = .6, .2, .62
WIDE = atan2(B, A) / RATE
OFFSET = sqrt(A*A + B*B - G*G) + acos(G/hypot(A, B))/RATE
EARLY, LATE = -WIDE - OFFSET, -WIDE + OFFSET
TURNS = dict(T37=-37/60, T38=-38/60, touch=EARLY, early05=EARLY-.0005,
             early15=EARLY-.0015, straight=None, wide=-WIDE, late05=LATE+.0005)


def single(n):
    return unpack('<f', pack('<f', n))[0]


a, b, g = map(single, (A, B, G))
R, ALPHA = hypot(a, b), atan2(b, a)
CUTS = {'line': (g, 0., 0.)}
for key, span, half in [('strip', G, .001), ('wall', .624, .0225)]:
    h = single(half)
    CUTS[key + '+'] = single(span), h, h
    CUTS[key + '-'] = single(span), -h, -h
    CUTS[key] = single(span), -h, h


def require(ok, detail):
    if not ok:
        raise ValueError(detail)


def near(x, y, tol=4e-12):
    require(abs(x - y) <= tol, (x, y, tol))


def table(name, header):
    with (HERE / (name + '.tsv')).open(encoding='ascii', newline='') as src:
        rows = DictReader(src, delimiter='\t')
        require(rows.fieldnames == header.split(), name)
        result = list(rows)
        require(all(None not in r and None not in r.values() for r in result), name)
        return result


def angle(t, press):
    return 0 if press is None else RATE * min(1, max(0, t - press))


def world(u, v, t, theta):
    c, s = cos(theta), sin(theta)
    return u*c - v*s, u*s + v*c - t


def support(t, theta, lo, hi):
    """Maximum |X| of the local bounding box in a world depth interval."""
    c, s = cos(theta), sin(theta)
    extent = a*s + b*c
    if t + lo > extent or t + hi < -extent:
        return -1.
    # On the right, x <= (a - s q)/c and x <= (b + c q)/s for q = t + Z.
    # These lines meet at the outer corner. Reflect q to test the left side.
    tip = a*s - b*c

    def right(l, r):
        if l > tip:
            return (a - s*l)/c
        # For nearly parallel edges the unrestricted bound avoids division.
        if r < tip and s > 1e-4:
            return (b + c*r)/s
        return a*c + b*s

    return max(right(t + lo, t + hi), right(-t - hi, -t - lo))


def bound_pass(press, lo, hi, witness):
    """Exclude any more severe pose by bounding whole time intervals."""
    require(R + max(abs(lo), abs(hi)) < 1, 'time domain')
    queue = [(-1., 1.)]
    while queue:
        left, right = queue.pop()
        mid, dt = (left + right)/2, (right - left)/2
        peak = min(angle(right, press), max(angle(left, press), ALPHA))
        if a*cos(peak) + b*sin(peak) + 2e-12 < witness + EPS:
            continue
        dx = R * RATE * dt
        dz = dx + dt + 2e-14
        upper = support(mid, angle(mid, press), lo - dz, hi + dz) + dx
        if upper + 2e-12 < witness + EPS:
            continue
        require(dt > 1e-13, ('reach unresolved', press, lo, hi, mid, upper, witness))
        queue.extend(((left, mid), (mid, right)))


def check():
    cards = table('poses', 'turn press_s at_s yaw_deg score_mm')
    rows = table('cuts', 'turn section pose_side pose_mm local_x_m local_z_m kind '
                 'pass_side pass_mm at_s yaw_deg')
    require([r['turn'] for r in cards] == list(TURNS), 'commands')
    require([(r['turn'], r['section']) for r in rows] ==
            [(k, h) for k in TURNS for h in CUTS], 'sections')
    at, score, data = {}, {}, {}
    for row in cards:
        name = row['turn']
        press = TURNS[name]
        if press is None:
            require(row['press_s'] == '-', name)
        else:
            near(float(row['press_s']), press)
        t = at[name] = float(row['at_s'])
        theta = angle(t, press)
        near(float(row['yaw_deg']), degrees(theta), 1e-8)
        score[name] = float(row['score_mm'])
        if press is None:
            near(t, 0.)
            limit = A
        else:
            corners = [world(i, j, t, theta) for i in (-A, A) for j in (-B, B)]
            limit = max(abs(x) for x, z in corners if abs(z) < 4e-12)
        near((G - limit)*1000, score[name], 6e-8)

    for row in rows:
        name, section = row['turn'], row['section']
        gate, lo, hi = CUTS[section]
        press, t = TURNS[name], at[name]
        theta = angle(t, press)
        u, v = float(row['local_x_m']), float(row['local_z_m'])
        require(abs(u) <= a + 1e-12 and abs(v) <= b + 1e-12, row)
        x, z = world(u, v, t, theta)
        require(lo - 2e-12 <= z <= hi + 2e-12, row)
        require(row['pose_side'] == ('L' if x < 0 else 'R'), row)
        near((gate-abs(x))*1000, float(row['pose_mm']), 6e-8)
        near(abs(x), support(t, theta, lo, hi), 1e-11)
        end_fitting = name == 'straight' or (name == 'late05' and section == 'wall+')
        require(int(row['kind']) == int(end_fitting), row)
        if end_fitting:
            require(abs(v) <= single(.0805), row)
        if section == 'line':
            near(score[name], float(row['pose_mm']), .001)

        t = float(row['at_s'])
        theta = angle(t, press)
        near(float(row['yaw_deg']), degrees(theta), 1e-8)
        sign = {'L': -1, 'R': 1}[row['pass_side']]
        reach = gate - float(row['pass_mm'])/1000
        vertices = [world(i, j, t, theta) for i in (-a, a) for j in (-b, b)]
        require(any(abs(x - sign*reach) < 6e-11 and lo-2e-12 <= z <= hi+2e-12
                    for x, z in vertices), row)
        bound_pass(press, lo, hi, reach)
        data[name, section] = row

    details = table('detail', 'turn pose at_s front_mm center_mm rear_mm right_center_mm '
                    'right_x_m right_z_m right_kind z_min_mm z_max_mm')
    require([(r['turn'], r['pose']) for r in details] ==
            [(n, k) for n in ('T37', 'T38', 'early05', 'late05') for k in ('card', 'strip')], 'detail')
    _, lo, hi = CUTS['strip']
    for row in details:
        name = row['turn']
        t = float(row['at_s'])
        near(t, at[name] if row['pose'] == 'card' else float(data[name, 'strip']['at_s']))
        theta = angle(t, TURNS[name])
        for key, d in [('front_mm', hi), ('center_mm', 0.), ('rear_mm', lo)]:
            near(float(row[key]), (g - support(t, theta, d, d))*1000, 7e-8)
        u, v = float(row['right_x_m']), float(row['right_z_m'])
        px, pz = world(u, v, t, theta)
        near(pz, 0.)
        near((g - px)*1000, float(row['right_center_mm']), 6e-8)
        if name == 'late05':
            require(int(row['right_kind']) == 1 and abs(v) < single(.0805), row)
            near(u, a)
        else:
            require(int(row['right_kind']) == 2 and abs(u) < .10, row)
            near(v, -single(.195))
            box = (B + t*cos(theta))/sin(theta)
            near(box - px, (B + v)/sin(theta), 4e-12)
            if name == 'T37' and row['pose'] == 'card':
                near((G - box)*1000, 431.390, .0005)
                near((g - px - G + box)*1000, 10.113, .0005)
        x, z = world(-a, b, t, theta)
        if x > -g:
            require(row['z_min_mm'] == row['z_max_mm'] == '-', row)
        else:
            slope = sin(theta)/cos(theta)
            near(float(row['z_min_mm']), max(lo, z + (g+x)/slope)*1000, 7e-8)
            near(float(row['z_max_mm']), min(hi, z - (g+x)*slope)*1000, 7e-8)
    return details


def rounding():
    """Interpolate a cap edge at Z=0 after two arithmetic choices."""
    t = -sqrt(A*A + B*B - G*G)
    theta = angle(t, EARLY)
    gaps = []
    for round_to in (float, single):
        c, s, shift = map(round_to, (cos(theta), sin(theta), t))

        def endpoint(u):
            x = round_to(round_to(u*c) - round_to(b*s))
            z = round_to(round_to(u*s) + round_to(b*c))
            return x, round_to(z - shift)

        x, z = endpoint(-a)
        u, v = endpoint(-single(.538))
        require(z < 0 < v, 'edge')
        gaps.append(((x+g) - z*(u-x)/(v-z))*1e9)
    require(-2 < gaps[0] < 0 < gaps[1] < 14, gaps)
    return gaps


if __name__ == '__main__':
    import sys
    from chart import chart

    detail = check()
    delta = rounding()
    tips = []
    for row in (detail[1], detail[0]):
        t = float(row['at_s'])
        theta = angle(t, TURNS[row['turn']])
        x, z = world(-a, b, t, theta)
        tips.append(((x + g)*1000, z*1000, theta))
    drawing = chart([detail[1], detail[0]], tips)
    if sys.argv[1:] == ['--svg']:
        print(drawing)
    else:
        require(not sys.argv[1:], 'use no arguments or --svg')
        require(drawing == (HERE / 'corner.svg').read_text(encoding='ascii').rstrip(), 'corner.svg')
        print(f'{len(TURNS)} commands, {len(TURNS)*len(CUTS)} bounds, {len(detail)} inserts and figure passed')
        print(f'Edge at ideal touch in nm, binary64 {delta[0]:.3f}, stepwise binary32 {delta[1]:.3f}')
