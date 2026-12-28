"""Curved lacquer covers with wire and individually cut shell inlay.

s runs from shoulder to tail. u goes from the seam down the flank, measured
on the unrolled wing. All ornament is drawn here in these two coordinates.
"""

import numpy as np
from bench import (
    BLUE,
    BRASS,
    BRONZE,
    GOLD,
    H,
    LIGHT,
    NIGHT,
    OPAL,
    PEARL,
    T,
    Y,
    Z,
    bezier,
    norm,
    orient,
    style,
)
from kit import power

MOSS = style("146760", 2, 0.184)
LAKE = style("146e72", 1, 0.252)
COPPER = style("e89159", 1, 0.25)
SHELL = [
    PEARL,
    style("e6ccf1", 3, 0.233),
    style("7fd4cb", 3, 0.186),
    style("e6f4e2", 3, 0.218),
    style("87bfe0", 3, 0.215),
    style("fde1b6", 3, 0.25),
]


class Cover:
    def __init__(self, studio, side, fit=False):
        self.fit = fit
        self.s = studio
        self.sign = side
        self.d = studio.detail
        self.rng = np.random.default_rng(14 + (side == 1))

    def locus(self, s, u):
        # Sample a longitudinal arc first, then wrap it around the body.
        a = s * 2.431 - 0.89
        b = u * 1.678
        ca, sa = np.cos(a), np.sin(a)
        cb, sb = np.cos(b), np.sin(b)
        w = power(ca, 0.86)
        # A sweep at the front leaves room for the dial.
        z = 0.764 + 1.673 * sa - 0.268 * (1 - s) ** 5 * sb**2 + 0.078 * ca * sb**3
        if self.fit:
            z += (0.114 + 0.071 * sb**2) * (1 - s) ** 5
        r = 1.325 * (1 - 0.029 * sa) * w
        y = 1.014 - 0.127 * sa + 1.061 * w * cb + 0.038 * sb * ca
        x = 0.022 + r * sb
        return np.stack((self.sign * x, y, z), axis=-1)

    def normal(self, s, u):
        h = 0.0001
        dv = self.locus(s + h, u) - self.locus(s - h, u)
        du = self.locus(s, u + h) - self.locus(s, u - h)
        return norm(np.cross(dv, du) * self.sign)

    def position(self, p, offset=0):
        s, u = np.moveaxis(np.asarray(p), -1, 0)
        point = self.locus(s, u)
        if np.any(offset):
            point = point + self.normal(s, u) * np.asarray(offset)[..., None]
        return point

    def wire(self, p, r, mat, h=0.0, n=None):
        self.s.tube(self.position(p, h), r, mat, n or [4, 5, 8][self.d], ref=Y)

    def body(self):
        s = self.s
        d = self.d
        n, m = [19, 30, 60][d], [12, 22, 46][d]
        v, u = np.meshgrid(np.linspace(0, 1, n + 1), np.linspace(0, 1, m + 1), indexing="ij")
        p = self.locus(v, u)
        normals = self.normal(v, u)
        weave = 0.98 + 0.034 * np.cos(u * 34 + v * 7)
        shade = (0.664 + 0.405 * np.sin(u * 3.24)) * weave * (1 - 0.206 * v)
        s.grid(p, MOSS, normals, np.stack((u, v), axis=2), shade, flip=self.sign > 0)
        inside = p - 0.045 * normals
        s.grid(inside, NIGHT, -normals, flip=self.sign < 0)
        for a, b, reverse in [
            (p[0], inside[0], False),
            (p[-1], inside[-1], True),
            (p[:, 0], inside[:, 0], True),
            (p[:, -1], inside[:, -1], False),
        ]:
            s.grid(np.stack([a, b]), BRASS, flip=reverse == (self.sign > 0))
        # Main shoulder bead, side rail, doubled hairline along the seam.
        for k, r, mat in [(0, 0.0215, GOLD), (1, 0.037, BRASS)]:
            s.tube(p[:, k * m], r, mat, 6 + 2 * d, ref=Y)
        s.tube(p[0], 0.038, LIGHT, 6 + 2 * d, ref=Z)
        s.tube(p[-1], 0.02, GOLD, 5 + d)
        path = np.linspace(0.023, 0.964, n)
        self.wire(
            np.column_stack((path, 0.075 + 0.022 * np.sin(path * 6.276))), 0.011, BRASS, 0.003
        )
        if d:
            self.wire(
                np.column_stack((path, 0.936 + 0.011 * np.sin(path * 8))), 0.014, GOLD, 0.002
            )
            path2 = np.linspace(0.07, 0.923, m)
            self.wire(
                np.column_stack((0.037 + 0.007 * np.sin(path2 * 6), path2)), 0.009, GOLD, 0.003
            )
            for k in range(16):
                u = 0.121 + k * 0.051
                self.dot((0.017, u), 0.013 if k % 3 else 0.019, LIGHT)
            for k in range(19):
                v = 0.061 + k * 0.047
                self.dot((v, 0.966), 0.014 if k % 3 else 0.022, LIGHT)

    def dot(self, at, r, mat, flat=0.35, h=0.007):
        axis = self.normal(*at)
        self.s.oval(
            self.position(at, h),
            (r, r * flat, r),
            mat,
            6 + 3 * self.d,
            4 + self.d,
            orient(axis),
        )

    def leaf(self, at, to, width, mat=None, h=0.008):
        """Tapered lozenge with a slight central ridge and a curved grain."""
        a, b = np.array(at), np.array(to)
        f = norm((b - a) * [3.4, 1.85])
        lateral = f[::-1] * np.array([-1, 1]) / [3.4, 1.85]
        row = np.linspace(0, 1, 3 + self.d * 3)[:, None]
        edge = np.sin(row * 2 * H) ** 0.83
        along = a + row * (b - a) + lateral * width * edge * (0.5 - row) * 0.52
        width = width * edge * lateral
        q = np.stack([along - width, along, along + width], axis=1)
        cap = h + np.column_stack((edge * 0, edge * 0.009, edge * 0))
        v, u = np.moveaxis(q, -1, 0)
        normal = self.normal(v, u)
        m = mat or SHELL[int(self.rng.integers(len(SHELL)))]
        shade = np.broadcast_to(np.array([0.896, 1, 0.944]), u.shape)
        # Local lateral crossed with along points away on the left wing.
        self.s.grid(self.position(q, cap), m, normal, shade=shade, flip=self.sign > 0)

    def flower(self, at, radius, petals, phase):
        p = np.array(at)
        for k in range(petals):
            a = T * k / petals + phase
            v = np.array([np.cos(a) / 3.33, np.sin(a) / 1.82])
            self.leaf(p + v * radius * 0.226, p + v * radius, radius * 0.235)
            if self.d > 0:
                self.dot(p + v * radius * 1.12, 0.019, LIGHT)
            if self.d >= 2:
                self.wire(
                    np.array([p + v * radius * 0.238, p + v * radius * 0.53]),
                    0.0065,
                    BRONZE,
                    0.018,
                    5,
                )
        self.dot(at, radius * 0.31, GOLD, h=0.014)
        self.dot(at, radius * 0.19, BLUE, flat=0.59, h=0.025)
        self.dot(at, radius * 0.079, OPAL, h=0.054)

    def garden(self):
        # A single turning stem, then two smaller branchlets. Leave the tail quiet.
        n = 9 + self.d * 5
        main = bezier([0.889, 0.202], [0.59, 0.173], [0.656, 0.692], [0.377, 0.538], n * 2)
        optional = bezier([0.377, 0.538], [0.164, 0.413], [0.354, 0.123], [0.104, 0.184], n)
        self.wire(np.vstack([main, optional[1:]]), 0.015, GOLD, 0.005)
        branch = bezier([0.56, 0.54], [0.336, 0.636], [0.362, 0.96], [0.165, 0.719], n * 2)
        self.wire(branch, 0.011, LIGHT, 0.005)
        if self.d:
            self.wire(
                bezier([0.331, 0.54], [0.312, 0.51], [0.124, 0.625], [0.114, 0.4], n),
                0.01,
                BRASS,
                0.004,
            )
            b = bezier([0.628, 0.43], [0.371, 0.335], [0.503, 0.112], [0.402, 0.19], n * 2)
            self.wire(b, 0.011, BRASS, 0.004)
            self.dot([0.402, 0.19], 0.042, PEARL)
        self.flower([0.373, 0.535], 0.353, 8, 0.16)
        self.flower([0.163, 0.729], 0.216, 6, 0.48)
        self.flower([0.645, 0.396], 0.158, 5, 0.2)
        for c, a, w in [
            ((0.214, 0.241), (0.195, 0.398), 0.068),
            ((0.23, 0.259), (0.298, 0.165), 0.063),
            ((0.506, 0.56), (0.568, 0.679), 0.069),
            ((0.346, 0.753), (0.446, 0.84), 0.074),
            ((0.514, 0.304), (0.573, 0.218), 0.047),
            ((0.725, 0.27), (0.663, 0.16), 0.048),
            ((0.754, 0.258), (0.798, 0.489), 0.068),
            ((0.68, 0.348), (0.706, 0.591), 0.068),
            ((0.152, 0.195), (0.15, 0.326), 0.061),
        ]:
            self.leaf(c, a, w)
        if self.d:
            for at, w in [
                ((0.08, 0.18), 0.044),
                ((0.115, 0.396), 0.057),
                ((0.583, 0.716), 0.037),
                ((0.603, 0.776), 0.025),
                ((0.475, 0.874), 0.028),
                ((0.117, 0.342), 0.031),
                ((0.608, 0.171), 0.025),
                ((0.685, 0.697), 0.033),
                ((0.824, 0.528), 0.018),
            ]:
                self.dot(at, w, PEARL)
        if self.d >= 2:
            # Tiny cuts of shell. Each cut follows the changing surface normal.
            for k in range(28):
                v = 0.067 + k * 0.0285
                self.leaf((v, 0.044), (v + 0.017, 0.044), 0.012)
            for k in range(12):
                v = 0.135 + k * 0.05
                self.dot((v, 0.886), 0.014, BRASS)


def covers(s, fit=False):
    for side, key in [(-1, "WingL"), (1, "WingR")]:
        pivot = np.array([side * 0.176, 1.855, -0.413])
        with s.component(key, pivot):
            with s.frame(-pivot):
                cover = Cover(s, side, fit)
                cover.body()
                cover.garden()
