"""Dye on the surface of a demitasse. The velocity field is designed, not measured.

Bake these scalar fields before rendering the moving shots. A single static
crema is also available from the same deterministic integrator.
"""

from pathlib import Path
from math import sin, cos
import argparse
import numpy as np
from advect import grid, Donors, bfecc, paths, invert
from flow import FALL, RADIUS, stream, rise

CACHE = Path(__file__).resolve().parents[3] / ".local" / "illumination" / "foam"
SIZE = 512
FPS = 30


def noise(grid_size, x, y, rng):
    """Smoothly interpolated values on a torus."""
    f = rng.uniform(-1, 1, size=(grid_size, grid_size)).astype(np.float32)

    def span(w):
        p = (w + 1) * (0.5 * grid_size)
        i = np.floor(p)
        d = p - i
        i = i.astype(np.int32)
        return i % grid_size, (i + 1) % grid_size, d * d * (3 - 2 * d)

    i, j, s = span(x)
    k, l, t = span(y)
    return (1 - t) * ((1 - s) * f[k, i] + s * f[k, j]) + t * ((1 - s) * f[l, i] + s * f[l, j])


class Foam:
    """Advect a light foam concentration through a slow set of varying eddies."""

    def __init__(self, n=SIZE):
        self.x, self.y = grid(n, np.float32)
        self.r2 = self.x**2 + self.y**2
        self.r = np.sqrt(self.r2)
        self.edge = np.clip((0.977 - self.r) * 12.4, 0, 1)
        rng = np.random.default_rng(180922)
        theta = 1.69 * self.r2 + 0.27 * noise(9, self.x, self.y, rng)
        u, v = (
            self.x * np.cos(theta) + self.y * np.sin(theta),
            self.y * np.cos(theta) - self.x * np.sin(theta),
        )
        self.dye = (
            0.348
            + 0.197 * noise(9, u, v, rng)
            + 0.104 * noise(16, u, v, rng)
            + 0.062 * noise(46, u, v, rng)
        )
        self.dye += 0.078 * noise(188, u, v, rng)
        self.dye += 0.038 * rng.standard_normal(u.shape, dtype=np.float32)
        self.bed = 0.346 + 0.069 * noise(8, u, v, rng)
        self.grain = 0.037 * rng.standard_normal(u.shape, dtype=np.float32)
        self.film = np.clip((0.962 - self.r) * 15.4, 0, 1)
        self.spots = [
            (0.45, 0.13, 0.23, 1.96, 0.61),
            (-0.14, 0.31, 0.18, -2.41, 0.86),
            (-0.57, -0.15, 0.23, 1.37, -0.45),
            (0.18, -0.46, 0.174, -1.81, 0.27),
            (0.12, 0.086, 0.096, 3.85, -1.4),
            (-0.172, -0.043, 0.087, -3.2, 0.9),
        ]

    def step(self, t, dt, method="bfecc"):
        """Small, prescribed displacements. Use ±dt as the two approximate traces."""
        px, py, _ = stream(FALL - rise(t), t)
        x, y = self.x - px / RADIUS, self.y - py / RADIUS
        r2 = x * x + y * y
        strength = (0.042 + 0.007 * cos(8.61 * t)) / (0.013 + r2)
        u = x * strength - 0.169 * y
        v = y * strength + 0.169 * x
        for a, b, r, w, f in self.spots:
            tx = a * cos(f * t) - b * sin(f * t)
            ty = a * sin(f * t) + b * cos(f * t)
            dx = x - tx
            dy = y - ty
            scale = w * np.exp(-(dx**2 + dy**2) / (r * r))
            u -= dy * scale
            v += dx * scale
        u += 0.021 * np.cos(15.2 * y + 4.73 * t) * np.sin(8.0 * x - 3.27 * t)
        v += 0.032 * np.sin(13 * x - 3.44 * t) * np.cos(12.2 * y + 6.21 * t)
        dx = u * self.edge * dt
        dy = v * self.edge * dt
        back = Donors(self.x - dx, self.y - dy)
        if method == "inverse":
            self.dye = bfecc(self.dye, back, Donors(*invert(self.x, self.y, dx, dy)))
        elif method == "bfecc":
            forward = Donors(self.x + dx, self.y + dy)
            self.dye = bfecc(self.dye, back, forward)
        elif method == "limited":
            forward = Donors(self.x + dx, self.y + dy)
            self.dye = paths(self.dye, back, forward)[0]
        elif method == "bilinear":
            self.dye = back.fetch(self.dye)
        else:
            raise ValueError(method)
        # Reset the impact patch, keep changing its color. Restore weak contrast at the rim.
        injection = np.exp(-r2 / 0.0138) * min(1.0, dt * 32.0)
        color = (
            0.241
            + 0.14 * sin(6.2 * t + 1.61)
            + 0.096 * np.sin(38.0 * y + 9.0 * x + 5.56 * t)
            + 0.081 * np.sin(42.0 * x + 4.1 * t)
        )
        self.dye += injection * (color - self.dye)
        self.dye += dt * 0.17 * (self.bed - self.dye)
        return dx, dy

    def display(self):
        v = self.dye + 0.035 + self.grain
        v *= 0.327 + 0.673 * self.film
        return np.clip(v, 0, 1)


def field(index):
    return CACHE / f"dye-{index:04}.npy"


def preview():
    f = Foam()
    for j in range(60):
        f.step((j - 60) / FPS, 1 / FPS)
    return f.display()


def bake(n=540, start=-8.0, method="bfecc"):
    folder = CACHE if method == "bfecc" else CACHE.with_name("foam-" + method)
    folder.mkdir(exist_ok=True, parents=True)
    f = Foam()
    for i in range(-60, n):
        f.step(start + (i - 0.5) / FPS, 1 / FPS, method)
        if i >= 0:
            np.save(
                folder / field(i).name,
                np.rint(f.display() * 65535).astype("<u2"),
                allow_pickle=False,
            )
            if i % 30 == 0:
                print("SCALAR", i, n, flush=True)


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--count", type=int, default=540)
    p.add_argument("--start", type=float, default=-8.0)
    p.add_argument("--method", choices=("bilinear", "limited", "bfecc", "inverse"), default="bfecc")
    a = p.parse_args()
    bake(a.count, a.start, a.method)
