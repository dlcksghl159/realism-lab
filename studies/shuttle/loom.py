"""Analytic pixel-center test for two pieces of paint behind one raised peg."""

from math import atan, cos, floor, radians, sin, tan

from samples import CX, CY, W, H, cell, nearest


def paint(x, y, center):
    # Only the middle section of the boat reaches the measured band.
    if not (-7 <= y < 7) or (65 <= x < 75 and y >= 1):
        return None
    u = x - center
    if 40 <= u < 58 and -5 <= y < 5:
        return 'tip'
    half = 70 - abs(y)
    if -164 <= x < 164 and not -half <= u < half:
        return 'rail'
    return None


class Loom:
    paints = {'rail': 5, 'tip': 11}

    def __init__(self, n, mode, speed, angle):
        self.n = n
        t = n - 20
        self.shift = -t if mode != 'hold' else 0
        self.center = -20 + speed * t
        self.f = CX / tan(radians(angle / 2))
        yaw = -self.shift * radians(angle) / W if mode == 'turn' else 0
        self.yaw = yaw
        self.sin = sin(yaw)
        self.cos = cos(yaw)
        self.scroll = self.shift if mode == 'flat' else 0
        self.visible = {key: {} for key in self.paints}

        # Inverse ray for each column. Stations have different depths but pure
        # yaw reprojects every point at the same original bearing together.
        for x in range(W):
            bearing = x + 0.5 - CX - self.scroll
            u = self.f * tan(atan(bearing / self.f) + yaw) if yaw else bearing
            stretch = self.cos + u * self.sin / self.f
            assert stretch > 0.6
            for y in range(CY - 12, CY + 12):
                v = (y + 0.5 - CY) * stretch
                kind = paint(u, v, self.center)
                if kind:
                    self.visible[kind][y * W + x] = (u - (self.center if kind == 'tip' else 0), v)

    def u(self, station):
        if not self.yaw:
            return CX + station + self.scroll
        return CX + self.f * tan(atan(station / self.f) - self.yaw)

    def locate(self, kind, a, b):
        x = a + self.center if kind == 'tip' else a
        if paint(x, b, self.center) != kind:
            return None
        stretch = self.cos + x * self.sin / self.f
        u = floor(CX + self.scroll + (x * self.cos - self.f * self.sin) / stretch)
        v = floor(CY + b / stretch)
        if 0 <= u < W and 0 <= v < H:
            return v * W + u
        return None

    def window(self, kind):
        at = floor(self.u(self.center + 49 if kind == 'tip' else 157))
        patch = [y * W + x for y in range(CY - 2, CY + 3) for x in range(at - 3, at + 4)]
        if all(p in self.visible[kind] for p in patch):
            return [cell(p % W, p // W) for p in patch]
        return None

    def shifts(self, kind):
        pan = cell(self.shift, 0)
        shuttle = cell(nearest(self.u(self.center + 49) - (CX + 29)), 0)
        return {'screen': 0, 'pan': pan, 'split': shuttle if kind == 'tip' else pan}


def crossing(mode, speed, angle):
    # First frame with the leading point on or beyond a peg axis.
    events = [None, None]
    for n in range(41):
        pose = Loom(n, mode, speed, angle)
        for i, x in enumerate((0, 70)):
            if events[i] is None and pose.u(pose.center + 70) >= pose.u(x):
                events[i] = n
        yield pose
    assert events[0] < events[1]
    if speed == 5:
        assert events == [10, 24]
    elif speed == 4:
        assert events == [8, 25]


def main_shots():
    for mode in ('flat', 'turn', 'hold'):
        for speed in (5, 4):
            yield mode, speed, 64
    yield 'turn', 4.5, 64
    yield 'turn', 5, 88
