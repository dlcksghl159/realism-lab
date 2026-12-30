"""Width and coverage of perspective-projected crowns along matched rides."""

from dataclasses import dataclass
from functools import lru_cache
from math import ceil, hypot

from grove import (
    CLOSE, COUNTS, ENTER, EXIT, EYE, FOCUS, FRESH, FULL, H, HORIZON, RULES, STEP, W, WATCH,
    grove, path, sample, scale, split,
)


def widths_for(trees):
    """Only horizontal position and depth contribute to width in this camera."""
    meshes = []
    for tree in trees:
        data = tree['parts']
        low = [[(x * FOCUS, z) for part in data for x, _, z in part[i]] for i in (0, 1, 2)]
        mids = [[(x * FOCUS, z) for part in data for x, _, z in split(part[i])] for i in (0, 1)]
        meshes.append((low, mids))

    @lru_cache(None)
    def width(i, d, match, amount):
        low, mids = meshes[i]
        if amount in (0, 10_000):
            points = low[2 if amount else match]
            xs = [x / (z + d) for x, z in points]
        else:
            w = amount / 10_000
            xs = [(a + (x - a) * w) / (d + b + (z - b) * w)
                  for (a, b), (x, z) in zip(mids[match], low[2])]
        return max(xs) - min(xs)

    return width


def raster(parts, d, shape, amount, density, two_sided=False):
    """Rasterize closed meshes at subpixel centres. Pack each subrow into bits."""
    w, h = W * density, H * density
    rows = [0] * h
    top, bottom = h, 0
    for part in parts:
        points, triangles = sample(part, shape, amount)
        # Subtract half a sample so integer raster addresses are sample centres.
        screen = [((HORIZON - FOCUS * (y - EYE) / (z + d)) * density - 0.5,
                   (W / 2 + FOCUS * x / (z + d)) * density - 0.5) for x, y, z in points]
        for i, j, k in triangles:
            (a, b), (c, e), (f, g) = screen[i], screen[j], screen[k]
            if not two_sided and (e - b) * (f - a) <= (c - a) * (g - b):
                continue
            (y0, x0), (y1, x1), (y2, x2) = sorted((screen[i], screen[j], screen[k]))
            if ceil(y0) == ceil(y2):
                continue
            long = (x2 - x0) / (y2 - y0)
            for a, b, c, e in ((y0, x0, y1, x1), (y1, x1, y2, x2)):
                start, stop = max(0, ceil(a)), min(h, ceil(c))
                if start >= stop:
                    continue
                top, bottom = min(top, start), max(bottom, stop)
                short = (e - b) / (c - a)
                for row in range(start, stop):
                    left = ceil(x0 + long * (row - y0))
                    right = ceil(b + short * (row - a))
                    if left > right:
                        left, right = right, left
                    if left < 0:
                        left = 0
                    if right > w:
                        right = w
                    if right > left:
                        rows[row] |= ((1 << (right - left)) - 1) << left
    packed = b''.join(row.to_bytes(w // 8, 'little') for row in rows[top:bottom])
    return int.from_bytes(packed, 'little') << (top * w)


def coverage(trees, tables, density, two_sided=False):
    """Work in order of eye position. Pair errors are symmetric under reversal."""
    totals = {key: [] for key in tables}
    last = {}
    for d in path(24):
        images = {}

        def stand(states):
            image = 0
            for i, (shape, amount) in enumerate(states):
                key = i, shape if amount != 10_000 else 0, amount
                if key not in images:
                    images[key] = raster(trees[i]['parts'], d, key[1], amount, density, two_sided)
                image |= images[key]
            return image

        ref = stand([(False, 10_000)] * len(trees))
        area = ref.bit_count()
        assert area
        for key, poses in tables.items():
            candidate = stand(poses[d])
            surplus = candidate & ~ref
            missing = ref & ~candidate
            wrong = surplus.bit_count() + missing.bit_count()
            change = 0
            if key in last:
                pa, ps, pm = last[key]
                # A switch between −1 and +1 contributes twice, as required.
                count = (surplus ^ ps).bit_count() + (missing ^ pm).bit_count()
                change = 200 * count / (area + pa)
            totals[key].append((100 * wrong / area, change))
            last[key] = area, surplus, missing
    return {k: (sum(e for e, _ in data) / len(data), max(c for _, c in data))
            for k, data in totals.items()}


def wobble(rule, start):
    """Arrive from either side. The initial arrival is outside the count."""
    entry = rule.entry(WATCH)
    high = False
    for delta in range(start, 0, -200 if start > 0 else 200):
        high, _ = rule.state(WATCH, entry + delta, high)
    high, _ = rule.state(WATCH, entry, high)
    flips = 0
    cycle = [200, 400, 600, 800, 600, 400, 200, 0, -200, -400, -600, -800, -600, -400, -200, 0]
    for delta in [0] * 30 + cycle * 3:
        new, _ = rule.state(WATCH, entry + delta, high)
        flips += high != new
        high = new
    return flips


def ride(seed, rule, speed, retreat, half, width, trace, tables):
    near = [False] * 12
    exact, triangles, errors = True, [], []
    first, second = (None, None)
    key = rule.key, 'out' if retreat else 'in'
    regular = speed == 24 and not half
    if regular:
        tables[key] = {}
    for d in path(speed, retreat, half):
        poses, error = [], []
        for i in range(len(near)):
            near[i], amount = rule.state(i, d, near[i])
            if d + i // 4 * STEP <= CLOSE and amount != 10_000:
                exact = False
            ref = width(i, d, False, 10_000)
            # Profiles 1 and 3 have identical x and z for every vertex.
            w = width(i, d, rule.shape != 0 and amount != 10_000, amount)
            error.append(w - ref)
            poses.append((rule.shape, amount))
            if regular and i == WATCH:
                trace.setdefault((seed, key[1], d), {})[rule.key] = w
        triangles.append(sum(COUNTS[flag] for flag in near))
        errors.append(error)
        if regular:
            tables[key][d] = poses
            if d == ENTER:
                first = error
            if d == ENTER - 9600:
                second = error
    step, row, six = 0, 0, 0
    where = 0
    which = 0
    positions = path(speed, retreat, half)
    for frame in range(1, len(errors)):
        delta = [abs(a - b) for a, b in zip(errors[frame], errors[frame - 1])]
        step = max(step, max(delta))
        for i in (0, 4, 8):
            group = sum(delta[i:i + 4])
            if group > row:
                row, where, which = group, positions[frame], i // 4 + 1
        if frame >= 6:
            six = max(six, max(abs(a - b) for a, b in zip(errors[frame], errors[frame - 6])))
    hitch = None if not regular else max(abs(a - b) for a, b in zip(first, second))
    return dict(seed=seed, rule=rule.key, m_s=speed, leg=key[1], phase='half' if half else 'grid',
                samples=len(errors), step_px=step, row_px=row, row_id=which or '',
                eye_m=where / 1000 if which else '', drift_px=six,
                mean_pct=100 * sum(triangles) / (len(triangles) * FULL),
                peak_pct=100 * max(triangles) / FULL, hitch_px=hitch,
                shape_pct=None, change_pct=None, near_exact=int(exact))


def height_steps(trees, tables):
    """Extra vertical check on the two fits and instant switch."""
    peaks, last = {}, {}
    for d in path(24):
        @lru_cache(None)
        def height(i, shape, amount):
            ys = [FOCUS * (y - EYE) / (d + z) for p in trees[i]['parts']
                  for x, y, z in sample(p, shape, amount)[0]]
            return max(ys) - min(ys)

        for key in ('cut', 'both', 'shoulders'):
            current = [height(i, s, a) - height(i, 0, 10_000)
                       for i, (s, a) in enumerate(tables[key, 'in'][d])]
            if key in last:
                step = max(abs(a - b) for a, b in zip(last[key], current))
                peaks[key] = max(peaks.get(key, 0), step)
            last[key] = current
    return peaks


@dataclass(frozen=True)
class GroundRule:
    key: str
    shape: int
    close: int
    offsets: tuple

    def state(self, tree, d, was_fine):
        depth = d + tree // 4 * STEP
        distance = hypot(depth, self.offsets[tree])
        if self.key == 'cut':
            return (True, 10_000) if distance <= ENTER else (False, 0)
        level = (ENTER - distance) / (ENTER - self.close)
        return distance <= (EXIT if was_fine else ENTER), min(10_000, max(0, level * 10_000))


def ground_distance(seed, trees, width):
    offsets = tuple(t['foot'][0] for t in trees)
    finish = ceil(hypot(CLOSE, max(map(abs, offsets))) / 1000) * 1000
    rows = []
    for rule in (GroundRule('cut', 0, ENTER, offsets), GroundRule('shoulders', 3, CLOSE, offsets),
                 GroundRule('earlier', 3, finish, offsets)):
        legs = [ride(seed, rule, v, back, half, width, {}, {})
                for v in (3, 24) for back in (False, True) for half in (False, True)]
        levels = [rule.state(i, CLOSE - i // 4 * STEP, False)[1] for i in range(len(offsets))]
        rows.append(dict(seed=seed, rule=rule.key, finish_m=rule.close / 1000,
                         step_px=max(item['step_px'] for item in legs),
                         row_px=max(item['row_px'] for item in legs),
                         mean_pct=max(item['mean_pct'] for item in legs),
                         near_exact=all(item['near_exact'] for item in legs),
                         full_at_42=levels.count(10_000), min_detail_pct=min(levels) / 100))
    return rows


def screen(seed, trees, tables):
    """Replay the final ten-way exploratory check on the development stands."""
    def altered(part, size, lift):
        points = part[1]
        middle = (points[6][1] + points[7][1]) / 2
        half = (points[6][1] - points[7][1]) / 2
        centre = tuple(sum(p[i] for p in points[:6]) / 6 for i in range(3))
        q = scale(points, centre, size)
        ring = [(x, round(middle + (lift if j % 2 else -lift) * half), z)
                for j, (x, _, z) in enumerate(q[:6])]
        return part[:3] + (ring + q[6:],)

    reference = {}
    for d in path(24)[::5]:
        mask = 0
        for tree in trees:
            mask |= raster(tree['parts'], d, 0, 10_000, 1)
        reference[d] = mask
    for size in (1, 1.04):
        for lift in (.4, .5, .55, .6, .65):
            shapes = [[altered(p, size, lift) for p in t['parts']] for t in trees]
            total = 0
            for d, ref in reference.items():
                mask = 0
                for i, (_, amount) in enumerate(tables['shoulders', 'in'][d]):
                    mask |= raster(shapes[i], d, 3, amount, 1)
                total += (mask ^ ref).bit_count() / ref.bit_count()
            yield dict(seed=seed, size=size, lift=lift, shape_pct=100 * total / len(reference))


def run(seed, extra=False):
    trees = grove(seed)
    rules = [r for r in RULES if seed not in FRESH or r.key in ('cut', 'both', 'shoulders')]
    width, trace, tables = widths_for(trees), {}, {}
    rides = [ride(seed, rule, speed, retreat, half, width, trace, tables)
             for rule in rules for speed in (3, 24)
             for retreat in (False, True) for half in (False, True)]
    radial = ground_distance(seed, trees, width)
    width.cache_clear()
    masks = coverage(trees, tables, 2)
    heights = height_steps(trees, tables)
    samples = []
    if extra:
        subset = {k: v for k, v in tables.items() if k[0] in heights}
        for density in (1, 2, 3):
            scores = coverage(trees, subset, density, two_sided=True)
            for key, (shape, change) in scores.items():
                if density == 2:
                    assert masks[key] == (shape, change), (key, seed)
                samples.append(dict(seed=seed, rule=key[0], leg=key[1], samples_per_px=density**2,
                                    shape_pct=shape, change_pct=change))
    for leg in rides:
        scores = masks[leg['rule'], leg['leg']] if leg['hitch_px'] is not None else (None, None)
        leg['shape_pct'], leg['change_pct'] = scores
    summary = []
    for rule in rules:
        rows = [leg for leg in rides if leg['rule'] == rule.key]
        checks = {}
        for field in ('step_px', 'row_px', 'drift_px', 'mean_pct', 'peak_pct',
                      'shape_pct', 'change_pct', 'hitch_px'):
            checks[field] = max(leg[field] for leg in rows if leg[field] is not None)
        checks['flips_in'] = wobble(rule, 2400)
        checks['flips_out'] = wobble(rule, -2400)
        gates = {
            'tree': checks['step_px'] <= 1,
            'row': checks['row_px'] <= 3,
            'repeat': max(checks['flips_in'], checks['flips_out']) <= 1,
            'budget': checks['mean_pct'] <= 65 and checks['peak_pct'] <= 100,
            'detail': all(leg['near_exact'] for leg in rows),
        }
        for i, field in enumerate(('shape', 'change')):
            gates[field] = all(masks[rule.key, leg][i] <= masks['cut', leg][i] for leg in ('in', 'out'))
        failed = [key for key, passed in gates.items() if not passed]
        summary.append(dict(seed=seed, rule=rule.key, **checks, height_step_px=heights.get(rule.key),
                            failed=','.join(failed) or 'pass'))
    track = [dict(seed=s, leg=leg, eye_m=d / 1000, **data) for (s, leg, d), data in trace.items()]
    sweep = list(screen(seed, trees, tables)) if extra and seed not in FRESH else []
    return summary, rides, track, samples, radial, sweep
