"""Independent replay of the 90%, crossing, 60 Hz case. No JS or third-party code."""

from math import cos, dist, exp, hypot, sin, sqrt, tau
from statistics import fmean

N = 6
HZ = 60
LENGTH = 0.12
MASS = 0.012
DRAG = 15.0
COMPLIANCE = 0.0004


def need(ok, label):
    if not ok:
        raise RuntimeError(label)


def close(value, expected, tolerance=1e-6):
    need(abs(value - expected) <= tolerance, (value, expected, tolerance))


def difference(p, q):
    errors = [1000 * dist(a, b) for a, b in zip(p, q, strict=True)]
    return sqrt(fmean(x * x for x in errors)), max(errors)


def component(row, key):
    return tuple(row[key + "_" + axis] for axis in "xyz")


def wind(i):
    t = tau * i / (8 * HZ)
    return (25 + 5 * sin(19 * t), -9.81 + 7 * sin(11 * t), 4.8 * cos(13 * t))


def pilot_root(t):
    """Rebuild the three-wave mast with plain fixed-point inversion."""
    h = hypot(0.91, -0.39)
    waves = (
        (1, 0, tau / 4, 0.90, 0.2, -5 * tau * t / 8),
        (0.5, sqrt(0.75), tau / (4 * (5 / 8) ** 2), 0.042, 0.046, 1.97 - tau * t),
        (0.91 / h, -0.39 / h, tau / (4 * (5 / 13) ** 2), 0.019, 0.013, -0.47 - 13 * tau * t / 8),
    )

    def height(x, z):
        u, v = x, z
        for _ in range(1000):
            a, b, y = x, z, 0.0
            for dx, dz, k, s, amplitude, phase in waves:
                theta = k * (u * dx + v * dz) + phase
                step = s * sin(theta) / k
                a += step * dx
                b += step * dz
                y += amplitude * cos(theta)
            # The map's contraction bound is 0.961. At this residual the
            # coordinate bound is under 3e-11 m before floating-point noise.
            if hypot(a - u, b - v) < 1e-12:
                return y
            u, v = a, b
        raise RuntimeError("mast inversion did not settle")

    r = 0.37
    nx = -0.34 * (height(r, 0) - height(-r, 0)) / (2 * r)
    nz = -0.34 * (height(0, r) - height(0, -r)) / (2 * r)
    mast = 1.433 / hypot(nx, 1, nz)
    bracket = 0.126 / hypot(nx, 1)
    return (bracket + nx * mast, height(0, 0) + mast - nx * bracket, nz * mast)


def xpbd(pins, substeps, passes, pose, tag):
    """Scalar prediction and ordered length passes with stored multipliers."""
    inv = [0.0] + [1 / MASS] * N
    dt = 1 / (HZ * substeps)
    loss = exp(-DRAG * dt)
    alpha = COMPLIANCE / dt**2
    root = pins[0]
    p = [[root[0] + i * LENGTH, root[1], root[2]] for i in range(N + 1)]
    velocity = [[0.0] * 3 for _ in p]
    samples = []
    for loop in range(2):
        for i, start in enumerate(pins):
            if loop:
                samples.append(tuple(p[-1]))
                if pose and i == pose[0]["i"]:
                    for sample, point in zip(pose, p, strict=True):
                        close(1000 * dist(component(sample, tag), point), 0, 1e-4)
            end = pins[(i + 1) % len(pins)]
            g = wind(i)
            for k in range(substeps):
                w = (k + 1) / substeps
                prev = p
                p = [[a + w * (b - a) for a, b in zip(start, end)]]
                for j in range(1, N + 1):
                    p.append(
                        [prev[j][d] + dt * (loss * velocity[j][d] + dt * g[d]) for d in range(3)]
                    )
                lam = [0.0] * N
                for _ in range(passes):
                    for j in range(N):
                        a, b = p[j], p[j + 1]
                        dx, dy, dz = b[0] - a[0], b[1] - a[1], b[2] - a[2]
                        span = sqrt(dx * dx + dy * dy + dz * dz)
                        dl = (LENGTH - span - alpha * lam[j]) / (inv[j] + inv[j + 1] + alpha)
                        lam[j] += dl
                        ka = dl * inv[j] / span
                        kb = dl * inv[j + 1] / span
                        a[0] -= ka * dx
                        a[1] -= ka * dy
                        a[2] -= ka * dz
                        b[0] += kb * dx
                        b[1] += kb * dy
                        b[2] += kb * dz
                for j in range(1, N + 1):
                    for d in range(3):
                        velocity[j][d] = (p[j][d] - prev[j][d]) / dt
    return samples


def rhs(state, pin, g):
    """Six position triples followed by six velocity triples. No projection."""
    n = 3 * N
    v = state[n:]
    a = [x - DRAG * y for x, y in zip(g * N, v)]
    x, y, z = pin
    for j in range(0, n, 3):
        dx, dy, dz = state[j] - x, state[j + 1] - y, state[j + 2] - z
        r = sqrt(dx * dx + dy * dy + dz * dz)
        if not r > 1e-5:
            raise ArithmeticError("short edge in independent check")
        k = (1 - LENGTH / r) / (MASS * COMPLIANCE)
        fx, fy, fz = k * dx, k * dy, k * dz
        a[j] -= fx
        a[j + 1] -= fy
        a[j + 2] -= fz
        if j:
            a[j - 3] += fx
            a[j - 2] += fy
            a[j - 1] += fz
        x, y, z = state[j], state[j + 1], state[j + 2]
    return v + a


def three_eighths(pins, rate=5760):
    """Another fourth-order tableau, sampling at thirds inside each step."""
    n = rate // HZ
    need(n * HZ == rate, "step must divide a tick")
    dt = 1 / rate
    x, y, z = pins[0]
    state = [q for i in range(1, N + 1) for q in (x + i * LENGTH, y, z)] + [0.0] * (3 * N)
    result = []
    for loop in range(2):
        for i, root in enumerate(pins):
            if loop:
                result.append(tuple(state[3 * N - 3 : 3 * N]))
            g = wind(i)
            end = pins[(i + 1) % len(pins)]

            # The last stage uses the wind inside the tick, before the jump.
            def pin(t):
                return tuple(x + (y - x) * (t / n) for x, y in zip(root, end))

            for k in range(n):
                a = rhs(state, pin(k), g)
                b = rhs([s + dt * x / 3 for s, x in zip(state, a)], pin(k + 1 / 3), g)
                c = rhs([s + dt * (y - x / 3) for s, x, y in zip(state, a, b)], pin(k + 2 / 3), g)
                d = rhs([s + dt * (x - y + z) for s, x, y, z in zip(state, a, b, c)], pin(k + 1), g)
                state = [
                    s + dt * (x + 3 * (y + z) + w) / 8 for s, x, y, z, w in zip(state, a, b, c, d)
                ]
    return result


def verify_pilot(rows, pose):
    need([row["i"] for row in rows] == list(range(8 * HZ)), "pilot samples")
    index = max(rows, key=lambda row: row["B_T"])["i"]
    need(
        [(r["i"], r["node"]) for r in pose] == [(index, j) for j in range(N + 1)],
        "illustrated pose",
    )
    pins = [component(row, "pin") for row in rows]
    expected = [pilot_root(i / HZ) for i in range(len(pins))]
    _, mast_peak = difference(pins, expected)
    need(mast_peak <= 0.003, ("mast", mast_peak))
    paths = {"T": [component(row, "T") for row in rows]}
    for name, steps, passes in [("A", 1, 6), ("B", 6, 1), ("R", 36, 2), ("F", 144, 4)]:
        paths[name] = xpbd(pins, steps, passes, pose if name != "F" else [], name)
    for i, row in enumerate(rows):
        for pair in ("A_R", "B_R", "A_F", "B_F", "A_T", "B_T", "R_T", "F_T", "R_F"):
            first, last = pair.split("_")
            close(1000 * dist(paths[first][i], paths[last][i]), row[pair], 1e-4)
    alternate = three_eighths(pins)
    rms, peak = difference(alternate, paths["T"])
    need(rms < 0.003 and peak < 0.02, ("3/8 comparison", rms, peak))
    return mast_peak, rms, peak
