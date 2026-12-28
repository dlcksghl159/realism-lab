"""Wind anchors, branch frames and sprays around the terrace."""

import argparse
import numpy as np
from loom import Loom, X, Y, unit, rot, curve, material, tau, triplane
from outcrops import ground, polar

# Crown angle, distance, trunk height above slab, limb span, species and lean.
# Distances are in metres. Crowns overlap rock outcrops in the game camera.
FAN = 0
PALM = 1
NEEDLE = 2
STANDS = [
    (1.205, 12.57, 7.62, 3.89, FAN, 0.265),
    (2.728, 12.638, 5.91, 3.547, PALM, -0.388),
    (1.41, 18.48, 3.69, 2.44, PALM, 0.244),
    (2.628, 19.39, 5.88, 3.3, FAN, -0.214),
    (2.293, 22.98, 4.27, 2.32, NEEDLE, -0.115),
    (1.63, 24.04, 5.924, 2.74, NEEDLE, 0.289),
    (1.528, 27.826, 4.294, 1.73, NEEDLE, -0.233),
    (0.916, 17.84, 6.33, 3.14, NEEDLE, 0.341),
    (0.526, 12.49, 4.25, 3.1, PALM, -0.142),
    (0.224, 17.54, 7.83, 2.47, FAN, 0.117),
    (0.034, 12.118, 6.912, 3.23, NEEDLE, 0.311),
    (3.021, 18.31, 5.954, 2.481, NEEDLE, -0.392),
    (3.39, 11.979, 4.712, 3.1, PALM, 0.184),
    (3.702, 17.966, 6.41, 3.68, NEEDLE, 0.245),
    (4.112, 12.888, 7.911, 3.633, FAN, -0.188),
    (4.401, 16.104, 4.32, 2.79, PALM, -0.13),
    (4.824, 13.939, 4.165, 2.26, NEEDLE, -0.621),
    (5.508, 13.86, 4.997, 2.644, PALM, 0.103),
    (5.712, 12.916, 7.948, 2.018, NEEDLE, -0.379),
    (5.997, 17.775, 4.519, 3.631, PALM, 0.311),
]


class Sprays:
    def __init__(self, rng):
        self.items = []
        self.rng = rng

    def sprig(self, species, start, axis, normal, length, shade):
        # The atlas has four columns. Reserve the fourth for individual
        # leaves, the last two pine cells for ground cover.
        rng = self.rng
        key = int(rng.integers(2 if species == NEEDLE else 3)) + 4 * species
        t = rng.uniform(-1.0, 1.0)
        dye = np.array([0.932, 0.879, 0.81])
        if species == FAN:
            dye += [0.064 * t, 0.152 * t, -0.074 * t]
        elif species == PALM:
            dye += [0.132 * t, 0.347 * t, 0.051 * t]
        else:
            dye += [0.271 * t, 0.178 * t, 0.206 * t]
        self.add(key, start, axis, normal, length, rng.uniform(0.71, 1.136), dye, shade)

    def add(self, key, start, axis, normal, length, aspect, dye, shade):
        self.items.append((key, start, axis, normal, length, aspect, dye, shade))

    def mesh(self):
        rng = self.rng
        s = Loom()
        key, o, up, n, length, aspect, dye, shade = [np.array(a) for a in zip(*self.items)]
        count = len(key)
        assert count > 1
        v = unit(up)
        u = unit(np.cross(v, n))
        bad = np.linalg.norm(u, axis=1) < 0.5
        if bad.any():
            u[bad] = unit(np.cross(v[bad], np.eye(3)[np.argmin(np.abs(v[bad]), axis=1)]))
        w = unit(np.cross(u, v))
        # Six vertices per gently curved spray, with one bend across the middle.
        x = np.array([-0.5, 0.5, -0.5, 0.5, -0.5, 0.5])
        y = np.array([0, 0, 0.55, 0.55, 1.0, 1.0])
        bend = np.array([0.0, 0.0, 0.086, 0.086, -0.036, -0.036])
        width = length * aspect
        p = o[:, None, :] + u[:, None, :] * x[None, :, None] * width[:, None, None]
        p += (
            v[:, None, :] * (y - 0.092)[None, :, None] + w[:, None, :] * bend[None, :, None]
        ) * length[:, None, None]
        soft = unit(w * 0.576 + unit(n) * 0.525 + Y * 0.381)
        norm = unit(
            soft[:, None, :]
            + u[:, None, :] * x[None, :, None] * 0.417
            + v[:, None, :] * y[None, :, None] * 0.19
        )
        uv = np.stack((key[:, None] % 4 + (x + 0.5), key[:, None] // 4 + 1 - y), -1) * 1000
        faces = np.array([[0, 1, 2], [2, 1, 3], [2, 3, 4], [4, 3, 5]])
        f = faces[None, :, :] + 6 * np.arange(count)[:, None, None]
        sat = np.clip(dye * 255, 0, 255)
        s.add(p * 1000, f.reshape(-1, 3), norm, material("ffffff"), uv, color=sat[:, None, :])
        attr = s.layers[-1][3]
        attr["albedo"][:, 3] = np.repeat(key, 6)
        surf = attr["props"].reshape(count, 6, 4)
        surf[:, :, 0] = np.clip((p[:, :, 1] + 0.491) * 23, 0, 229)
        surf[:, :, 1] = np.clip(shade[:, None] * (0.764 + 0.236 * y) * 255, 53, 255)
        surf[:, :, 2] = y * y * 255
        surf[:, :, 3] = rng.integers(0, 256, (count, 1))
        return s


def branch(s, path, radii, m, k, rng):
    distance = triplane(path)
    # A shared cylindrical chart. The far side is an integral repeat.
    u = np.linspace(0.0, 1.0, k + 1)
    scale = np.ceil(max(0.01, radii[0] * tau) / 0.786)
    uv = np.stack(np.meshgrid(u * scale * 786, distance * 703), -1)
    radius = np.array(radii) * 1000
    s.rope(np.array(path) * 1000, radius, m, k, uv=uv)
    p, n, f, a = s.layers[-1]
    # Warp bark ridges and slightly flute a thicker stem.
    if k > 6:
        bumps = rng.normal(0.0, 0.094, k)
        phase = np.r_[bumps, bumps[0]][None, :]
        phase = phase + 0.044 * np.sin(distance[:, None] * 3.418 + 22.0 * u * tau)
        p += n * (radius[:, None] * phase).reshape(-1, 1)
    a["props"][:, 0] = np.clip((p[:, 1] * 0.001 + 0.491) * 23, 0, 229)


def form(i, timber, sprays, rng):
    az, r, height, reach, kind, lean = STANDS[i]
    center = polar(az, r)
    root = ground(center[0], center[2]) - 0.277
    up = height - max(-0.4, root)
    start = center + Y * max(-0.4, root)
    m = material("805337" if kind == NEEDLE else "6d584a" if kind == FAN else "604339", 1, 0.78)
    tilt = rot(Y, az) @ X
    forward = polar(az, 1.0)
    # The trunk starts in the terrain, curves through the stone ledge,
    # and narrows gradually toward the last fork.
    knots = [center + Y * root]
    for t in np.linspace(0, 1, 9):
        a = t * 0.519 + 0.062 * i
        side = (np.sin(a * tau) - np.sin(0.062 * i * tau)) * 0.268 + up * lean * t * t
        side += rng.normal(0, 0.113)
        offset = 0.27 * np.sin(a * 4.1) + rng.uniform(-0.067, 0.144)
        knots.append(start + tilt * side + forward * offset + Y * t * up)
    path = curve(knots, 3)
    step = np.linspace(0, 1, len(path))
    radius = reach * (0.012 + 0.094 * (1.0 - step) ** 1.05)
    radius[:4] += np.array([0.198, 0.087, 0.042, 0.018])
    branch(timber, path, radius, m, 14 if i < 2 else 9, rng)
    amount = 17 if i < 2 else 13 if i in [8, 12, 14, 17] else 10
    for j in range(amount):
        t = (j + rng.uniform(0.05, 0.99)) / amount
        segment = (0.31 if kind == NEEDLE else 0.209) + (0.663 if kind == NEEDLE else 0.775) * t
        k = 3 + int(round(segment * (len(path) - 4)))
        p = path[k]
        yaw = az + i * 1.513 + j * 2.399 + rng.uniform(-0.244, 0.244)
        main = polar(yaw, 1.0)
        vx = rot(Y, yaw) @ X
        spread = reach * (0.832 + 0.315 * np.sin(t * np.pi)) * rng.uniform(0.798, 1.16)
        if kind != PALM:
            spread *= 1.0 - 0.71 * t**1.57
        pitch = rng.uniform(0.17, 0.61) if kind == FAN else rng.uniform(-0.139, 0.376)
        if kind == NEEDLE:
            pitch = rng.uniform(-0.144, 0.047)
        if kind == PALM and j < 3:
            pitch += 0.237
        side = rng.uniform(-0.451, 0.251)
        route = [p]
        for u in [0.21, 0.45, 0.63, 0.8, 1.0]:
            y0 = pitch * u + 0.079 * np.sin(u * tau * 1.3) + 0.087 * u * u + rng.normal(0.0, 0.044)
            route.append(
                p + spread * (main * u + Y * y0 + vx * (u * side + rng.uniform(-0.079, 0.083)))
            )
        line = curve(route, 2 if i < 2 else 1)
        m0 = max(0.04, radius[k] * rng.uniform(0.48, 0.7))
        branch(timber, line, np.geomspace(m0, 0.018, len(line)), m, 7 if i < 2 else 5, rng)
        # Second order limbs and short shoots. All sprays start on an
        # actual branch, including the ones that project against the sky.
        n2 = 7 if i < 2 else 5
        for side_i in range(n2):
            v = 0.31 + 0.674 * (side_i + rng.random()) / n2
            start0 = line[int(round(v * (len(line) - 1)))]
            sgn = 1.0 if side_i % 2 else -1.0
            aim = (
                main * rng.uniform(0.01, 0.57)
                + vx * sgn * rng.uniform(0.39, 1.02)
                + Y * rng.uniform(0.036, 0.74)
            )
            if kind == NEEDLE:
                aim *= np.array([1.0, 0.49, 1.0])
            span = reach * rng.uniform(0.19, 0.419) * (0.967 - 0.286 * v)
            q = start0 + aim * span
            sub = np.array([start0, start0 * 0.618 + q * 0.382 + Y * rng.uniform(-0.114, 0.149), q])
            branch(timber, sub, [m0 * 0.437, 0.021, 0.009], m, 5, rng)
            for a0 in range(4 if i < 2 else 3):
                r0 = rng.random() * 0.67 + 0.33
                a1 = sub[1] if r0 < 0.61 else sub[2]
                d = unit(aim * 0.32 + Y * 0.23 + rng.normal(0, 0.611, 3))
                if a0 == 0:
                    a1, d = line[-1], main
                end = a1 + d * rng.uniform(0.162, 0.483)
                if i < 2:
                    branch(timber, [a1, end], [0.015, 0.005], m, 4, rng)
                else:
                    end = a1
                for _ in range(5 if i < 2 else 4):
                    angle = rng.uniform(0.0, tau)
                    stem = (
                        d * 0.23
                        + polar(angle, rng.uniform(0.269, 0.911))
                        + Y * rng.uniform(-0.261, 0.921)
                    )
                    if kind == NEEDLE:
                        stem[1] *= 0.57
                    normal = Y * 0.845 + d * 0.22 + rng.normal(0.0, 0.53, 3)
                    length = (
                        rng.uniform(0.519, 0.841) if kind != NEEDLE else rng.uniform(0.41, 0.727)
                    )
                    if i >= 2:
                        length *= 1.19
                    shade = rng.uniform(0.682, 1.115) * (0.84 + 0.263 * v)
                    sprays.sprig(kind, end, stem, normal, length, shade)


def grove(samples, limit=None):
    timber = Loom()
    shots = Sprays(np.random.default_rng(8173))
    for i, tree in enumerate(STANDS[:limit]):
        form(i, timber, shots, np.random.default_rng(2176 + i))
    print(len(shots.items), "leaf sprays")
    timber.save("timber", pitch=0.987, ao=samples, reach=0.579, bias=0.004)
    shots.mesh().save("crown", pitch=0.987)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--limit", type=int)
    parser.add_argument("--samples", type=int, default=16)
    opt = parser.parse_args()
    grove(opt.samples, opt.limit)
