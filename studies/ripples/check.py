"""Recompute all published water tables from analytic functions and small grids.

Run with Python 3.10+. This reads the chapters and figure but writes no files.
"""

from argparse import ArgumentParser
from math import (
    acos,
    asin,
    atan,
    cos,
    degrees,
    exp,
    fsum,
    hypot,
    isclose,
    pi,
    radians,
    sin,
    sqrt,
    tau,
)
from pathlib import Path
from statistics import fmean

HERE = Path(__file__).resolve().parent
LENGTH, AMP, STEEP = 4.0, 0.20, 0.65
K = tau / LENGTH
OMEGA = sqrt(9.81 * K)
RIPPLE_K = tau / 0.20
RIPPLE_A = 0.006
DT, DX, SPEED = 1 / 60, 0.05, 1.8
R = SPEED * DT / DX


def near(value, target, tol=1e-10):
    if not isclose(value, target, abs_tol=tol, rel_tol=tol):
        raise ValueError(f"Expected {target}, found {value}")


def row(*values):
    return "| " + " | ".join(map(str, values)) + " |"


# A vertical cut through one traveling wave. Phase is measured at rest label p=0.
def cut(p, phase, s):
    angle = K * p + phase
    return p - s / K * sin(angle), AMP * cos(angle)


def solve(x, phase, s):
    # Horizontal movement is bounded, and x(p) is increasing for |s| < 1.
    if abs(s) >= 1:
        raise ValueError("This inverse needs a monotone cut")
    limit = abs(s) / K
    lo, hi = x - limit, x + limit
    for _ in range(50):
        middle = (lo + hi) / 2
        if cut(middle, phase, s)[0] < x:
            lo = middle
        else:
            hi = middle
    p = (lo + hi) / 2
    near(cut(p, phase, s)[0], x)
    return p


def inverse_rows():
    near(OMEGA / K, 2.49905, 1e-5)
    near(tau / OMEGA, 1.60061, 1e-5)
    for s in (0, STEEP, 0.95):
        peaks = [0.0] * 4
        samples = []
        for j in range(2048):
            phase = -tau * j / 2048
            exact = cut(solve(0, phase, s), phase, s)[1]
            samples.append(exact)
            p = 0.0
            for i in range(13):
                x, y = cut(p, phase, s)
                # The same vertical error certificate extends to several waves.
                if abs(y - exact) > AMP * K * abs(x) / (1 - s) + 1e-12:
                    raise ValueError("Height residual bound failed")
                if i in (0, 4, 12):
                    index = (0, 4, 12).index(i)
                    peaks[index] = max(peaks[index], abs(y - exact))
                if i < 12:
                    p -= x
            peaks[3] = max(peaks[3], abs(x))
        mean = fmean(samples)
        near(mean, -AMP * s / 2)
        yield row(
            f"{s:.2f}",
            *(f"{1000 * p:.3f}" for p in peaks),
            f"{1000 * mean if s else 0:.3f}",
        )


def mesh_rows():
    for count in (4, 8, 16, 32):
        step = LENGTH / count
        errors = []
        for j in range(256):
            phase = -tau * j / 256
            p = solve(0, phase, STEEP)
            exact = cut(p, phase, STEEP)[1]
            for shift in range(8):
                # Find the drawn segment using only its deformed endpoints.
                i = -count
                left = cut((i + shift / 8) * step, phase, STEEP)
                while True:
                    i += 1
                    right = cut((i + shift / 8) * step, phase, STEEP)
                    if right[0] >= 0:
                        break
                    left = right
                x0, y0 = left
                x1, y1 = right
                t = -x0 / (x1 - x0)
                near((1 - t) * x0 + t * x1, 0)
                errors.append(abs((1 - t) * y0 + t * y1 - exact) * 1000)
        yield row(count, f"{fmean(errors):.2f}", f"{max(errors):.2f}")


def unit(v):
    size = hypot(*v)
    return tuple(c / size for c in v)


def normal(tx, tz):
    # Cross z-tangent with x-tangent for Y up.
    a, b, c = tz
    d, e, f = tx
    return unit((b * f - c * e, c * d - a * f, a * e - b * d))


def angle(a, b):
    return degrees(2 * asin(hypot(*(x - y for x, y in zip(a, b))) / 2))


def surface(u, v, t, crossing, detail):
    """Return position and three normal constructions at a rest coordinate."""
    waves = [(1, 0, K, AMP, STEEP, 0)]
    if crossing:
        waves.append((0.6, 0.8, tau / 1.25, 0.035, 0.20, 0.73))
    x, y, z = u, 0.0, v
    xx, xz, zz = 1.0, 0.0, 1.0  # symmetric horizontal Jacobian
    yu, yv = 0.0, 0.0
    for a, b, k, amplitude, s, offset in waves:
        theta = k * (a * u + b * v) - sqrt(9.81 * k) * t + offset
        co, si = cos(theta), sin(theta)
        x -= a * s / k * si
        z -= b * s / k * si
        y += amplitude * co
        xx -= a * a * s * co
        xz -= a * b * s * co
        zz -= b * b * s * co
        yu -= a * k * amplitude * si
        yv -= b * k * amplitude * si
    # Vertical detail evaluated at displaced world XZ.
    phi = RIPPLE_K * (0.8 * x + 0.6 * z - SPEED * t)
    y += detail * RIPPLE_A * sin(phi)
    slope = detail * RIPPLE_A * RIPPLE_K * cos(phi)
    rx, rz = 0.8 * slope, 0.6 * slope
    height_only = unit((-yu - rx, 1, -yv - rz))
    mixed = normal((xx, yu + rx, xz), (xz, yv + rz, zz))
    tx = (xx, yu + xx * rx + xz * rz, xz)
    tz = (xz, yv + xz * rx + zz * rz, zz)
    return (x, y, z), normal(tx, tz), height_only, mixed


def normal_rows():
    for name, crossing, detail in (
        ("One wave", False, False),
        ("Crossing", True, False),
        ("Crossing + ripple", True, True),
    ):
        heights, mixed = [], []
        for j in range(32):
            for i in range(32):
                for t in (0, 0.37, 0.79, 1.41):
                    u, v = i / 8, j / 8
                    args = (t, crossing, detail)
                    _, full, height, mix = surface(u, v, *args)
                    eps = 1e-5

                    def chord(du, dv):
                        high = surface(u + du, v + dv, *args)[0]
                        low = surface(u - du, v - dv, *args)[0]
                        return tuple(a - b for a, b in zip(high, low))

                    reference = normal(chord(eps, 0), chord(0, eps))
                    near(angle(full, reference), 0, 2e-6)
                    heights.append(angle(height, reference))
                    mixed.append(angle(mix, reference))
        scores = (fmean(heights), max(heights), fmean(mixed), max(mixed))
        yield row(name, *(f"{s:.3f}" for s in scores))


def intersection(a, b, c, d):
    """Compare the diagonals at the same world XZ, corners in perimeter order."""

    def cross(u, v):
        return u[0] * v[2] - u[2] * v[0]

    ac = tuple(y - x for x, y in zip(a, c))
    bd = tuple(y - x for x, y in zip(b, d))
    ab = tuple(y - x for x, y in zip(a, b))
    t = cross(ab, bd) / cross(ac, bd)
    s = cross(ab, ac) / cross(ac, bd)
    if not (0 < t < 1 and 0 < s < 1):
        raise ValueError("Non-convex projected cell")
    first = tuple(x + t * dx for x, dx in zip(a, ac))
    second = tuple(x + s * dx for x, dx in zip(b, bd))
    near(first[0], second[0])
    near(first[2], second[2])
    return first, second


def cells(count, crossing):
    for t in (0, 0.37, 0.79, 1.41):
        grid = [
            [
                surface(4 * i / count, 4 * j / count, t, crossing, False)[0]
                for i in range(count + 1)
            ]
            for j in range(count + 1)
        ]
        for j in range(count):
            for i in range(count):
                quad = (grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i])
                a, b = intersection(*quad)
                yield abs(a[1] - b[1]) * 1000, quad, (i, j, t)


def diagonal_rows():
    for count in (8, 16, 32):
        control = max(e for e, *_ in cells(count, False))
        near(control, 0)
        gaps = [e for e, *_ in cells(count, True)]
        yield row(count, f"{control:.2f}", f"{fmean(gaps):.2f}", f"{max(gaps):.2f}")


def step(old, now, r, damping, edge="wall"):
    """Cell-centered grid. One row gives a line. damping[i] is gamma[i] * dt."""
    result = []
    periodic = edge == "periodic"
    for j, line in enumerate(now):
        up = now[j - 1] if j or periodic else line
        down = now[(j + 1) % len(now)] if j + 1 < len(now) or periodic else line
        if periodic:
            padded = [line[-1], *line, line[0]]
        else:
            right = -line[-1] if edge == "pinned" else line[-1]
            padded = [line[0], *line, right]
        updated = []
        for i, h in enumerate(line):
            lap = padded[i] + padded[i + 2] + up[i] + down[i] - 4 * h
            d = damping[i]
            updated.append((2 * h - (1 - d) * old[j][i] + r * r * lap) / (1 + d))
        result.append(updated)
    return result


def growth_rows():
    for rows, r in ((1, 0.72), (16, R), (16, 0.72)):
        old = now = [[(-1) ** (i + j) for i in range(16)] for j in range(rows)]
        d = 1.4 * DT
        gain = 1.0
        dimensions = 1 if rows == 1 else 2
        a = b = 1.0
        for _ in range(60):
            old, now = now, step(old, now, r, [d] * 16, "periodic")
            a, b = b, ((2 - 4 * dimensions * r * r) * b - (1 - d) * a) / (1 + d)
            near(now[0][0], b)
            gain = max(gain, abs(now[0][0]))
        yield row(f"{dimensions}D", f"{r:.2f}", f"{gain:.4g}", f"{abs(now[0][0]):.4g}")


def speed_rows():
    for samples, r in ((4, R), (4, R / 2), (8, R), (16, R)):
        ratios = []
        size = samples * 5
        for a, b in ((5, 0), (3, 4)):
            kx, kz = tau * a / size, tau * b / size
            basis = [[cos(kx * i + kz * j) for i in range(size)] for j in range(size)]
            old = now = basis
            projections = []
            for _ in range(18):
                projections.append(
                    fsum(x * y for u, v in zip(now, basis) for x, y in zip(u, v))
                )
                old, now = now, step(old, now, r, [0] * size, "periodic")
            # Fit q[n-1] + q[n+1] = 2 cos(omega dt) q[n] without seeding omega.
            q = projections
            numer = fsum(y * (x + z) for x, y, z in zip(q, q[1:], q[2:]))
            omega_dt = acos(numer / (2 * fsum(y * y for y in q[1:-1])))
            near(omega_dt, 2 * asin(r * hypot(sin(kx / 2), sin(kz / 2))))
            ratios.append(omega_dt / (r * hypot(kx, kz)))
        yield row(samples, f"{r:.2f}", *(f"{ratio:.5f}" for ratio in ratios))


def impact_rows():
    width = 48
    d = 1.4 * DT
    for name, x in (("Middle", 23.5), ("Near wall", 1.5)):
        # Discretely normalize each part *after* clipping to the wet cells.
        radius2 = [
            (i - x) ** 2 + (j - 23.5) ** 2 for j in range(width) for i in range(width)
        ]

        def weights(sigma):
            field = [exp(-r2 / (2 * sigma**2)) for r2 in radius2]
            total = fsum(field)
            return [v / total for v in field]

        inner, outer = weights(2), weights(4)
        for label, ring in (("Dent", 0), ("Dent + rim", 1)):
            stamp = [ring * b - a for a, b in zip(inner, outer)]
            peak = abs(min(stamp))
            kick = [v / peak for v in stamp]
            zero = [0.0] * width
            old = [zero] * width
            now = [
                [DT * v for v in kick[i : i + width]]
                for i in range(0, len(kick), width)
            ]
            for _ in range(179):
                old, now = now, step(old, now, R, [d] * width)
            level = fmean(v for line in now for v in line)
            ratio = (1 - d) / (1 + d)
            near(level, DT * fmean(kick) * (1 - ratio**180) / (1 - ratio))
            if ring:
                near(level, 0)
            yield row(name, label, f"{abs(1000 * level):.4f}")


def echo(edge, cells, power, sigma, width=240):
    """Send one right-going packet into the far edge, recording the same probe."""

    def pulse(i, t):
        u = ((i + 0.5) * DX - 4 - SPEED * t) / sigma
        return (1 - u * u) * exp(-u * u / 2)

    old = [[pulse(i, -DT) for i in range(width)]]
    now = [[pulse(i, 0) for i in range(width)]]
    damping = [0.0] * width
    if cells:
        ramp = [(i + 0.5) ** power for i in range(cells)]
        # Match the one-way integral of gamma / speed, even across widths.
        damping[-cells:] = [3 * R * v / fsum(ramp) for v in ramp]
    probe = []
    for _ in range(540):
        probe.append(now[0][150])
        old, now = now, step(old, now, R, damping, edge)
    return probe


def edge_rows():
    trials = [
        ("Wall", "wall", 0, 0),
        ("Pinned", "pinned", 0, 0),
        ("1 m flat", "wall", 20, 0),
        ("1 m ramp", "wall", 20, 2),
        ("2 m ramp", "wall", 40, 2),
    ]
    results = {label: [] for label, *_ in trials}
    for sigma in (0.15, 0.40):
        reference = echo("wall", 0, 0, sigma, 480)
        incident = max(map(abs, reference[:240]))
        for label, edge, cells, power in trials:
            probe = echo(edge, cells, power, sigma)
            near(max(abs(a - b) for a, b in zip(probe[:180], reference)), 0, 1e-7)
            reflected = [a - b for a, b in zip(probe[240:], reference[240:])]
            if label == "Wall":
                hard = reflected
            elif label == "Pinned":
                near(max(abs(a + b) for a, b in zip(hard, reflected)), 0, 1e-7)
            peak = max(reflected, key=abs) / incident
            results[label].append(f"{peak:+.4f}")
    for label, scores in results.items():
        yield row(label, *scores)


def slope_rows():
    for count in (2, 4, 8, 16):
        delta = tau / count
        true, sampled = [], []
        for j in range(128):
            p = tau * j / 128
            true.append(cos(p))
            sampled.append((sin(p + delta) - sin(p - delta)) / (2 * delta))
        gain = hypot(*sampled) / hypot(*true)
        near(gain, sin(delta) / delta)
        yield row(count, f"{gain:.5f}")


def glint_rows():
    # A single directional stripe, with angles measured from the up axis.
    slope = RIPPLE_A * RIPPLE_K
    for tilt in (0, 10):
        target = radians(tilt)

        def brightness(gradient):
            return max(0, cos(atan(gradient) - target)) ** 128

        for width in (0.25, 1.0, 2.0):
            extent = pi * width
            errors = [0.0] * 4
            for j in range(128):
                phase = tau * j / 128

                def integrate(n):
                    return fmean(
                        brightness(slope * cos(phase + extent * ((2 * i + 1) / n - 1)))
                        for i in range(n)
                    )

                reference = integrate(1024)
                near(integrate(512), reference, 2e-6)
                center = slope * cos(phase)
                candidates = (
                    brightness(center),
                    brightness(center * sin(extent) / extent),
                    integrate(4),
                    integrate(8),
                )
                for i, result in enumerate(candidates):
                    errors[i] += abs(result - reference) / 128
            yield row(tilt, f"{width:.2f}", *(f"{e:.4f}" for e in errors))


def camera_rows():
    for velocity, hz in ((0, 30), (-2.4, 30), (-2.4, 60), (SPEED, 30), (2.4, 30)):
        frequency = (SPEED - velocity) * RIPPLE_K / tau
        folded = (frequency + hz / 2) % hz - hz / 2
        extent = pi * frequency / (2 * hz)  # half-frame exposure
        gain = sin(extent) / extent if extent else 1.0
        for i in range(2 * hz):
            phase = 0.37 - tau * frequency * i / hz
            near(sin(phase), sin(0.37 - tau * folded * i / hz))
            exposed = fmean(
                sin(phase + extent * ((2 * j + 1) / 512 - 1)) for j in range(512)
            )
            near(exposed, sin(phase) * gain, 1e-6)
        yield row(
            f"{velocity:+.1f}", hz, f"{frequency:+.1f}", f"{folded:+.1f}", f"{gain:.4f}"
        )


def measurements():
    for chapter, tests in (
        ("crest.md", (inverse_rows, mesh_rows, diagonal_rows, normal_rows)),
        ("tank.md", (growth_rows, speed_rows, impact_rows, edge_rows)),
        ("sampling.md", (slope_rows, glint_rows, camera_rows)),
    ):
        for test in tests:
            yield chapter, test.__name__, "\n".join(test())


def figure():
    """Plot one fixed post and the two possible diagonals of one projected cell."""
    phase = -pi / 3
    x, guess = cut(0, phase, STEEP)
    _, actual = cut(solve(0, phase, STEEP), phase, STEEP)
    shifted = 246 + 180 * x
    top, bottom = 225 - 450 * guess, 225 - 450 * actual
    trace = []
    for px in range(30, 619, 2):
        p = solve((px - 246) / 180, phase, STEEP)
        trace.append(f"{px},{225 - 450 * cut(p, phase, STEEP)[1]:.2f}")
    gap, quad, _ = next(v for v in cells(8, True) if v[2] == (0, 2, 1.41))
    first, second = intersection(*quad)

    def plan(point):
        return 700 + 330 * (point[0] - quad[0][0]), 122 + 330 * (point[2] - quad[0][2])

    points = [f"{x:.2f},{z:.2f}" for x, z in map(plan, quad)]
    cx, cz = plan(first)
    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1100 388" width="1100" height="388" role="img" aria-labelledby="title desc">
<title id="title">A post in a wave and a cell with two possible diagonals</title>
<desc id="desc">At one sixth of a period the label p equals zero has moved right of the post. On the right, two possible edges cross in plan at different heights.</desc>
<rect width="1100" height="388" fill="#f8f6ee"/>
<g font-family="Arial, sans-serif" fill="#163c42" font-size="18">
<path d="M645 26 V362" stroke="#bfcdc8" stroke-width="2"/>
<g fill="#116960" font-weight="bold" font-size="15" letter-spacing="2">
<text x="30" y="37">SIDE VIEW</text><text x="678" y="37">TOP VIEW</text>
</g>
<g font-weight="bold" font-size="27">
<text x="30" y="74">Which point touches the post?</text>
<text x="678" y="74">Which edge carries the buoy?</text>
</g>
<polygon points="{" ".join(trace)} 618,333 30,333" fill="#bde4da"/>
<path d="M30 225 H618" stroke="#6d928d" stroke-dasharray="4 6"/>
<polyline points="{" ".join(trace)}" fill="none" stroke="#087466" stroke-width="4"/>
<path d="M246 110 V333" stroke="#163c42" stroke-width="4"/>
<path d="M205 {top:.2f} H{shifted:.2f}" stroke="#aa491e" stroke-width="2" stroke-dasharray="6 4"/>
<path d="M205 {bottom:.2f} H246" stroke="#163c42" stroke-width="2"/>
<circle cx="246" cy="{top:.2f}" r="6.5" stroke="#aa491e" stroke-width="3" fill="#f8f6ee"/>
<circle cx="{shifted:.2f}" cy="{top:.2f}" r="7" fill="#aa491e" stroke="#f8f6ee" stroke-width="2"/>
<circle cx="246" cy="{bottom:.2f}" r="7" fill="#163c42" stroke="#f8f6ee" stroke-width="2"/>
<text x="30" y="{top + 6:.2f}" fill="#a34219">Lookup {guess * 1000:+.1f} mm</text>
<text x="30" y="{bottom + 6:.2f}">Surface {actual * 1000:+.1f} mm</text>
<path d="M{shifted:.2f} {top + 11:.2f} V294 H330" stroke="#a34219" stroke-width="2" fill="none"/>
<text x="339" y="300" fill="#923914" font-weight="bold">Label p = 0 moved here</text>
<text x="30" y="365">Post at x = 0 m. Vertical scale enlarged 2.5 times.</text>
<polygon points="{" ".join(points)}" fill="#e4eae4" stroke="#698582" stroke-width="2"/>
<path d="M{points[0]} L{points[2]}" stroke="#087466" stroke-width="4"/>
<path d="M{points[1]} L{points[3]}" stroke="#aa491e" stroke-width="4" stroke-dasharray="8 5"/>
<circle cx="{cx:.2f}" cy="{cz:.2f}" r="7" fill="#163c42" stroke="#f8f6ee" stroke-width="2"/>
<g font-weight="bold">
<text x="681" y="120">A</text><text x="831" y="123">B</text>
<text x="843" y="324">C</text><text x="686" y="314">D</text>
<text x="888" y="165" fill="#087466">AC, solid</text>
<text x="888" y="242" fill="#a34219">BD, dashed</text>
<text x="888" y="315" font-size="23">{gap:.1f} mm apart</text>
</g>
<text x="888" y="192">{first[1] * 1000:+.1f} mm</text>
<text x="888" y="269">{second[1] * 1000:+.1f} mm</text>
<text x="678" y="365">Same four vertices. Same horizontal point.</text>
</g></svg>
"""


def main():
    parser = ArgumentParser(description=__doc__)
    views = parser.add_mutually_exclusive_group()
    views.add_argument(
        "--tables", action="store_true", help="print results for inspection"
    )
    views.add_argument("--plot", action="store_true", help="print the SVG")
    args = parser.parse_args()
    if args.plot:
        print(figure(), end="")
        return
    count = 0
    for chapter, name, table in measurements():
        if args.tables:
            print(chapter, name)
            print(table)
        elif (HERE / chapter).read_text(encoding="utf-8").count(table) != 1:
            raise SystemExit(f"{chapter} {name} differs from recomputation\n{table}")
        count += 1
    if (
        not args.tables
        and (HERE / "contact.svg").read_text(encoding="utf-8") != figure()
    ):
        raise SystemExit("contact.svg differs from recomputation")
    print(f"Ripples: {count} tables {'computed' if args.tables else 'verified'}")


if __name__ == "__main__":
    main()
