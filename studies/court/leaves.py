"""Draw original twig, spur and ground-cover masks. The stem starts at bottom center."""

import math
import cv2
import numpy as np
from swatches import maps
from loom import tau

FAN = np.array([247.0, 180.0, 21.0])
MAPLE = np.array([215.0, 44.0, 13.0])
PINE = np.array([72.0, 104.0, 74.0])
RUSSET = np.array([197.0, 79.0, 18.0])
BARK = np.array([87.0, 54.0, 29.0])
FERN = np.array([91.0, 118.0, 50.0])
DRY = np.array([201.0, 154.0, 72.0])


def spoke(a):
    return np.array([math.sin(a), -math.cos(a)])


def maple_points():
    # A five-lobed outline with two small basal lobes and serrated margins.
    a = []
    for j in range(-3, 4):
        turn = j * 0.668
        direction = spoke(turn)
        across = spoke(turn + tau / 4)
        r = 1.0 - 0.058 * j * j
        for x, y in [
            (0, 0.232),
            (-0.124, 0.378),
            (-0.194, 0.45),
            (-0.142, 0.476),
            (-0.179, 0.57),
            (-0.134, 0.558),
            (-0.137, 0.689),
            (-0.095, 0.653),
            (-0.103, 0.779),
            (-0.064, 0.738),
            (0, 1),
            (0.067, 0.736),
            (0.091, 0.754),
            (0.092, 0.65),
            (0.155, 0.698),
            (0.128, 0.549),
            (0.165, 0.554),
            (0.126, 0.479),
            (0.208, 0.444),
            (0.144, 0.388),
        ]:
            a.append(r * (x * across + y * direction))
    return np.array(a)


def fan_points():
    angle = np.linspace(-0.966, 0.966, 61)
    r = 1.0 + 0.028 * np.sin(38.0 * angle + 0.3) + 0.024 * np.sin(75.0 * angle)
    r -= 0.267 * np.exp(-((angle / 0.082) ** 2))
    return np.vstack(
        (
            [[0, 0], [-0.332, -0.351]],
            np.stack((np.sin(angle), -np.cos(angle)), -1) * r[:, None],
            [[0.314, -0.354]],
        )
    )


MAPLE_POINTS = maple_points()
FAN_POINTS = fan_points()


class Drawing:
    def __init__(self, size, seed):
        self.rng = np.random.default_rng(seed)
        self.size = size
        self.canvas = np.zeros((size, size, 4), np.uint8)

    @staticmethod
    def ink(col):
        return (*np.clip(col, 0.0, 255.0).tolist(), 255.0)

    def p(self, pts):
        return np.int32(np.rint((np.asarray(pts) * 0.874 + 0.063) * (self.size - 1)))

    def fill(self, p, col):
        cv2.fillPoly(self.canvas, [self.p(p)], self.ink(col))

    def stroke(self, p, q, col, t):
        cv2.line(self.canvas, self.p(p), self.p(q), self.ink(col), max(1, round(self.size * t)))

    def leaf(self, p, a, w, col, fan):
        rng = self.rng
        u = spoke(a + tau / 4) * w * rng.uniform(0.717, 1.123)
        v = spoke(a) * -w
        basis = np.stack((u, v))
        end = p + spoke(a) * w * 0.223
        light = col * 0.662 + np.array([119, 85, 45])
        self.stroke(p, end, light * 0.66, 0.029 * w)
        shape = FAN_POINTS if fan else MAPLE_POINTS
        s = shape @ basis
        self.fill(end + s, col)
        # Fine venation is visible on the single-leaf cards. Mipmaps
        # integrate it into the twig's color at a distance.
        if fan:
            for k in range(-9, 10):
                direction = spoke(k * 0.099)
                target = end + (direction @ basis) * (0.92 if k else 0.619)
                fork = end + direction @ basis * 0.373
                self.stroke(end, target, light, 0.006 * w)
                self.stroke(fork, target + u * 0.039, light * 0.9, 0.004 * w)
        else:
            for j in range(-3, 4):
                vec = spoke(j * 0.668) @ basis * (0.961 - 0.058 * j * j)
                self.stroke(end, end + vec * 0.88, light, 0.015 * w)
                self.stroke(end + vec * 0.32, end + vec * 0.588 + u * 0.087, light, 0.006 * w)
        for j in range(int(w * 95)):
            k = rng.integers(0, len(s))
            at = end + s[k] * rng.uniform(0.31, 0.91)
            self.stroke(at, at + u * 0.019, col * rng.uniform(0.39, 0.76), w * 0.017)

    def spurs(self, fan, version):
        rng = self.rng

        def tone():
            color = FAN if fan else MAPLE
            mix = rng.uniform(0.0, 0.60)
            other = [255.0, 231.0, 50.0] if fan else [255.0, 126.0, 16.0]
            return (color * (1 - mix) + np.array(other) * mix) * rng.uniform(0.66, 1.106)

        origin = np.array([0.5, 0.982])
        if version == 3:
            self.leaf([0.493, 0.858], 0.14, 0.536, FAN if fan else MAPLE, fan)
            return
        # A twig holds several short lateral spurs. Use opposing leaves for
        # maple and groups of three to five fans along a ginkgo spray.
        jobs = []
        current = origin
        for i in range(7):
            u = (i + 1) / 7
            aim = np.array(
                [
                    0.49 + 0.045 * np.sin(6 * u + version) + 0.066 * (version - 1) * u,
                    0.961 - 0.715 * u,
                ]
            )
            self.stroke(current, aim, BARK, 0.012 * (1.0 - 0.71 * u))
            for side in [-1.0, 1.0]:
                if (i + version * 2) % 3 == 0 and side < 0 and i < 5:
                    continue
                delta = spoke(side * rng.uniform(0.72, 1.56))
                delta *= 0.137 + 0.092 * math.sin(u * tau / 2) + rng.uniform(-0.052, 0.054)
                last = aim
                for t in [0.55, 1.0]:
                    p = aim + t * delta
                    self.stroke(last, p, BARK, 0.0051)
                    count = rng.integers(3, 6) if fan else 2
                    for j in range(count):
                        phi = (
                            side * 0.779
                            + (j - (count - 1) * 0.5) * (0.716 if fan else 2.012)
                            + rng.uniform(-0.238, 0.221)
                        )
                        r = rng.uniform(0.055, 0.113) if fan else rng.uniform(0.073, 0.123)
                        jobs.append((p, phi, r, tone()))
                    last = p
            current = aim
        for j in range(5):
            jobs.append((current, (j - 2) * 0.747, rng.uniform(0.089, 0.136), tone()))
        for p, a, w, col in jobs:
            self.leaf(p, a, w, col, fan)

    def needles(self):
        rng = self.rng
        for k in range(9):
            a = rng.uniform(-0.56, 0.56)
            y = 0.945 - rng.uniform(0.12, 0.64)
            v = np.array([0.5, y])
            self.stroke([0.5, 0.994], v, BARK, 0.013)
            r = rng.uniform(0.11, 0.32)
            if k % 2:
                a += 0.822
            else:
                a -= 0.822
            d = spoke(a)
            self.stroke(v, v + d * r, BARK, 0.007)
            for j in range(56):
                p = v + d * r * (0.146 + 0.842 * j / 56)
                a0 = a + rng.uniform(-1.366, 1.366)
                w = rng.uniform(0.073, 0.215)
                col = PINE * rng.uniform(0.615, 1.37)
                self.fill(
                    [
                        p - spoke(a0 + tau / 4) * 0.005,
                        p + w * spoke(a0),
                        p + spoke(a0 + tau / 4) * 0.006,
                    ],
                    col,
                )

    def frond(self, alt):
        rng = self.rng
        for j in range(-2, 3):
            start = np.array([0.5, 0.991])
            height = rng.uniform(0.669, 0.847) - 0.144 * abs(j)
            last = start
            for i in range(18):
                t = (i + 1) / 18
                p = start + [
                    j * (0.18 + 0.022 * alt) * t**1.4,
                    -height * t * (1.0 - 0.045 * j * j * t),
                ]
                self.stroke(last, p, FERN, 0.011 - 0.006 * t)
                for side in [1, -1]:
                    a = side * rng.uniform(0.797, 1.27) + j * 0.274
                    u = spoke(a) * (0.017 + 0.087 * (1.0 - t * t)) * rng.uniform(0.875, 1.49)
                    v = spoke(a + tau / 4) * rng.uniform(0.012, 0.027)
                    self.fill(
                        [p, p + u * 0.29 - v, p + u, p + u * 0.36 + v],
                        FERN * rng.uniform(0.689, 1.489),
                    )
                last = p

    def grasses(self, alt, tan):
        rng = self.rng
        for _ in range(64):
            start = np.array([rng.uniform(0.391, 0.609), 0.999])
            t = np.linspace(0.0, 1.0, 11)
            h = rng.uniform(0.286, 0.977)
            reach = rng.uniform(-0.358, 0.358)
            k = abs(reach) * 1.656
            x = start[0] + reach * (0.381 * t + 0.619 * t * t) + 0.013 * np.sin(t * 5)
            y = 0.996 - h * t * (1.0 - k * t)
            pt = np.stack([x, y], -1)
            lift = rng.uniform(0.566, 1.373)
            col = (DRY if tan else FERN) * lift
            u = rng.uniform(0.004, 0.016) * (1.0 - t) ** 0.682
            off = np.stack([u, u * reach * t * 6.53], 1)
            self.fill(np.vstack((pt + off, (pt - off)[::-1])), col)
            self.stroke(pt[0], pt[4], col * 0.78, 0.004)
            if alt and rng.random() < 0.258 and abs(reach) < 0.225:
                for j in range(15):
                    point = pt[-1] + [reach * j * 0.042, -0.007 * j]
                    self.stroke(
                        point, point + [rng.uniform(-0.031, 0.031), -0.031], DRY * 1.23, 0.005
                    )

    def finish(self, size):
        a = cv2.resize(self.canvas, (size, size), interpolation=cv2.INTER_AREA).astype("f") / 255
        rgb = a[:, :, :3]
        alpha = a[:, :, 3]
        rgb /= np.maximum(0.001, alpha[:, :, None])
        # Dilate foreground color into uncovered texels before reduction.
        _, labels = cv2.distanceTransformWithLabels(
            np.uint8(alpha < 0.3), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL
        )
        rgb[:] = rgb[alpha >= 0.3][labels - 1]
        alpha[:] = np.maximum(alpha, 1.0 / 255)
        # Keep taps away from adjacent tiles after a few mip reductions.
        alpha[:7, :] = alpha[-7:, :] = alpha[:, :7] = alpha[:, -7:] = 1.0 / 255
        return a


def atlas():
    size = 448
    out = []
    for row in range(4):
        cols = []
        for j in range(4):
            draw = Drawing(size * 3, 5198 + 4 * row + j)
            if row < 2:
                draw.spurs(row == 0, j)
            elif row == 2:
                if j < 2:
                    draw.needles()
                else:
                    draw.frond(j - 2)
            else:
                draw.grasses(j % 2, j > 1)
            cols.append(draw.finish(size))
        out.append(np.column_stack(cols))
    texture = np.vstack(out)
    maps.save("shoot", texture, quality=89)
    return texture


if __name__ == "__main__":
    atlas()
