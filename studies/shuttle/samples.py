"""Count changes in a fixed two-ink tile. Each bit represents one tile origin."""

from dataclasses import dataclass
from math import floor, sqrt

W, H = 416, 240
CX, CY = W // 2, H // 2
TILES = {
    'bayer': (0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5),
    'twill': tuple(4 * ((x - y) % 4) + y for y in range(4) for x in range(4)),
}


def nearest(x):
    return floor(x + 0.5)


def cell(x, y):
    return (x & 3) + ((y & 3) << 2)


def ink(tile, count, offset, point):
    """White at bit k if the pattern was started at tile cell k."""
    x = (point & 3) - (offset & 3)
    y = (point >> 2) - (offset >> 2)
    return sum((tile[cell(x + (i & 3), y + (i >> 2))] < count) << i
               for i in range(16))


INK = {(name, n): [[ink(tile, n, s, p) for p in range(16)] for s in range(16)]
       for name, tile in TILES.items() for n in (5, 11)}


@dataclass
class Pairs:
    # Current winners are counted once. Misses are never counted as flips.
    visible: int = 0
    hidden: int = 0
    edge: int = 0
    matched: int = 0
    screen: int = 0


class Samples:
    def __init__(self):
        self.n = Pairs()
        self.colors = [0] * 16
        self.on_object = [0] * 256
        self.on_screen = [0] * 16

    def changed(self, current, previous):
        total = base = at_total = at_base = 0
        for key, count in enumerate(self.on_object):
            if count:
                diff = current[key >> 4] ^ previous[key & 15]
                total += count * diff.bit_count()
                base += count * (diff & 1)
        for key, count in enumerate(self.on_screen):
            diff = current[key] ^ previous[key]
            at_total += count * diff.bit_count()
            at_base += count * (diff & 1)
        return base, total, at_base, at_total


def changes(current, previous, surface):
    """Pull current samples into the previous pose, retaining physical visibility."""
    sample = Samples()
    counts = sample.n
    counts.visible = len(current.visible[surface])
    old = previous.visible[surface] if previous else ()
    for i, (a, b) in current.visible[surface].items():
        here = (i & 3) + (((i // W) & 3) << 2)
        sample.colors[here] += 1
        if not previous:
            continue
        if i in old:
            sample.on_screen[here] += 1
            counts.screen += 1
        j = previous.locate(surface, a, b)
        if j is None:
            counts.hidden += 1
        elif j not in old:
            counts.edge += 1
        else:
            counts.matched += 1
            there = (j & 3) + (((j // W) & 3) << 2)
            sample.on_object[(here << 4) + there] += 1
    if previous:
        assert counts.matched + counts.hidden + counts.edge == counts.visible
    return sample


class Record:
    def __init__(self, tile, shade):
        self.shade = shade
        self.ink = INK[tile, shade]
        self.matched = self.hidden = self.edge = self.screen = 0
        self.base = self.total = self.at_base = self.at_total = 0
        self.windows = self.skipped = self.error = self.base_error = 0
        self.worst = -1.0
        self.peak = 0

    def add(self, sample, n, shift, window, previous):
        data = sample.n
        pattern = self.ink[shift]
        if window is None:
            self.skipped += 1
        else:
            self.windows += 1
            target = self.shade * 35 / 16
            for phase in range(16):
                white = sum((pattern[key] >> phase) & 1 for key in window)
                squared = (white - target) ** 2
                self.error += squared
                if phase == 0:
                    self.base_error += squared
        if previous is None:
            previous = shift
        base, total, at_base, at_total = sample.changed(pattern, self.ink[previous])
        self.matched += data.matched
        self.hidden += data.hidden
        self.edge += data.edge
        self.screen += data.screen
        self.base += base
        self.total += total
        self.at_base += at_base
        self.at_total += at_total
        if data.matched and total / data.matched > self.worst:
            self.worst = total / data.matched
            self.peak = n
        white = sum(weight * (pattern[key] & 1) for key, weight in enumerate(sample.colors))
        return [white, base, at_base]

    def result(self):
        assert self.windows
        return [
            self.matched, self.hidden, self.edge, self.screen,
            100 * self.base / self.matched, 100 * self.total / (16 * self.matched),
            100 * self.at_base / self.screen, 100 * self.at_total / (16 * self.screen),
            self.windows, self.skipped, sqrt(self.base_error / self.windows),
            sqrt(self.error / (16 * self.windows)), self.peak, 100 * self.worst / 16,
        ]


COLUMNS = ('scene speed paint grid matches hidden edge common '
           'object0 object16 screen0 screen16 windows partial rms0 rms16 worst_at worst16').split()


def spans(pixels):
    """Inclusive runs of row-major indices for exact browser mask checks."""
    out = []
    for key in sorted(pixels):
        if out and key == out[-1] + 1:
            out[-1] = key
        else:
            out.extend((key, key))
    return out


def run(views, trace=False):
    records = {}
    previous = None
    frames = []
    for view in views:
        frame = {}
        for surface, shade in view.paints.items():
            pairs = changes(view, previous, surface)
            window = view.window(surface)
            series = {}
            for rule, phase in view.shifts(surface).items():
                before = previous.shifts(surface)[rule] if previous else None
                for tile in TILES:
                    key = (tile, surface, rule)
                    record = records.setdefault(key, Record(tile, shade))
                    series[tile + '-' + rule] = record.add(pairs, view.n, phase, window, before)
            if trace:
                frame[surface] = {
                    'runs': spans(view.visible[surface]), 'counts': vars(pairs.n), 'grids': series,
                }
        if trace:
            frames.append(frame)
        previous = view
    return records, frames
