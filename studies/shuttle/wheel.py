"""A translating eye and a turning wheel. Positions are scene units at the hub depth."""

from math import cos, floor, radians, sin, tan

from samples import CX, CY, W, cell, nearest, run


class Wheel:
    centers = {'east': 30, 'west': -30}
    paints = {'east': 11, 'west': 11}
    cos_tilt = cos(radians(28))
    scale = sin(radians(28)) * tan(radians(32)) / CX

    def __init__(self, n, spin):
        self.n = n
        self.hub = 140 - n * 1.5
        self.sin, self.cos = sin(radians(spin * n)), cos(radians(spin * n))
        self.visible = {kind: {} for kind in self.paints}
        for x in range(250, 410):
            u = (x + 0.5 - CX - self.hub) / (self.cos_tilt + (x + 0.5 - CX) * self.scale)
            for y in range(CY - 50, CY + 50):
                v = (y + 0.5 - CY) * (1 - self.scale * u)
                a = self.cos * u + self.sin * v
                b = self.cos * v - self.sin * u
                if (abs(a) - 30) ** 2 + b * b < 81:
                    kind = 'east' if a > 0 else 'west'
                    self.visible[kind][y * W + x] = (a, b)
                    assert 250 < x < 409 and CY - 50 < y < CY + 49

    def project(self, a, b):
        u = a * self.cos - b * self.sin
        v = a * self.sin + b * self.cos
        d = 1 - self.scale * u
        return CX + (self.hub + u * self.cos_tilt) / d, CY + v / d

    def face(self, x, y):
        """Invert a point on the picture for the illustration."""
        u = (x - CX - self.hub) / (self.cos_tilt + (x - CX) * self.scale)
        v = (y - CY) * (1 - self.scale * u)
        return self.cos * u + self.sin * v, self.cos * v - self.sin * u

    def locate(self, kind, a, b):
        x, y = self.project(a, b)
        return floor(x) + floor(y) * W

    def window(self, kind):
        x, y = self.project(self.centers[kind], 0)
        pixels = [i + j * W for i in range(floor(x) - 3, floor(x) + 4)
                  for j in range(floor(y) - 2, floor(y) + 3)]
        assert all(p in self.visible[kind] for p in pixels)
        return [cell(p % W, p // W) for p in pixels]

    def shifts(self, kind):
        a = self.centers[kind]
        initial = CX + (140 + a * self.cos_tilt) / (1 - self.scale * a)
        x, y = self.project(a, 0)
        return {'screen': 0, 'pan': 0, 'hub': cell(nearest(-1.5 * self.n), 0),
                'plate': cell(nearest(x - initial), nearest(y - CY))}


def reserve():
    output = []
    for spin in (5, 0):
        records, _ = run(Wheel(n, spin) for n in range(25))
        for (tile, surface, rule), item in records.items():
            assert records[tile, surface, 'screen'].result() == records[tile, surface, 'pan'].result()
            output.append([tile, spin, surface, rule, *item.result()])
    return output
