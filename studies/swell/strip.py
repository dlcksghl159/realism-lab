"""Reproduce the original stopping result. The single refinement is opt-in."""
import argparse
from math import cos, exp, fsum, sin, sqrt, tau
from pathlib import Path

from signal_math import G, band, components, projection, sign, square_projection


def independent_strip(short_direction, speed, sigma, factor):
    """Convolve three periodic height samples in space and difference the results."""
    size = 512 * factor
    dx, dt = 128/size, 1/(30*factor)
    long_c = sqrt(G * 128 / tau)
    short_c = short_direction * sqrt(G * 16 / tau)
    radius = int(6 * sigma / dx)
    taps = [(i, exp(-0.5 * (i * dx / sigma)**2)) for i in range(-radius, radius + 1)]
    total = fsum(w for _, w in taps)

    def frame(t):
        h = []
        for i in range(size):
            x = i * dx + speed * t
            h.append(cos(tau * (x - long_c * t) / 128)
                     + 0.5 * cos(tau * (x - short_c * t) / 16))
        return [fsum(w * h[(i - j) % size] for j, w in taps) / total for i in range(size)]

    before, middle, after = [frame(t) for t in (-dt, 0, dt)]
    return -fsum((middle[(i + 1) % size] - middle[i - 1]) / (2 * dx)
                 * (after[i] - before[i]) / (2 * dt) for i in range(size)) / size


def finite_grid(short_direction, speed, sigma, factor):
    """Apply the two difference responses and the exact sampled blur per mode."""
    dx, dt = 0.25 / factor, 1 / (30 * factor)
    grid = [j * dx for j in range(1, round(6 * sigma / dx) + 1)]
    weights = [exp(-x*x/(2 * sigma*sigma)) for x in grid]
    norm = 1 + 2 * fsum(weights)
    result = 0.0
    for length, amplitude, d in [(128, 1, 1), (16, 0.5, short_direction)]:
        k = tau / length
        encounter = sqrt(G * k) - speed * d * k
        blur = (1 + 2 * fsum(w * cos(k * x) for x, w in zip(grid, weights))) / norm
        slope = sin(d * k * dx) / dx
        rate = sin(encounter * dt) / dt
        result += 0.5 * amplitude**2 * blur**2 * slope * rate
    return result


def rows_for(factor):
    if factor not in (1, 2):
        raise ValueError("Unplanned grid")
    for alpha2, expected in [(90, 1), (270, 1), (0, 0), (180, 0)]:
        m, n = projection(None, 0, 90), square_projection(alpha2, 100, 90)
        if (m, n) != (0, expected):
            raise ValueError("Opposing beams failed")

    rows = [("short", "camera_m_s", "sigma_m", "continuum", "sampled", "finite_grid",
             "divisor", "D_continuum", "D_sampled", "absolute_gap_over_divisor",
             "continuum_sign", "sampled_sign", "original_rule", "grid_rule")]
    failures = []
    for d in (-1, 1):
        sea = []
        for length, amplitude, source in [(128, 1, 270), (16, 0.5, 90 if d < 0 else 270)]:
            f = sqrt(G / (tau * length))
            sea.append(band(f, amplitude**2 / 2, projection(source, 100, 90),
                            square_projection(source, 100, 90)))
        for speed in (0, 7):
            for sigma in (2, 12):
                height, analytic, divisor = components(sea, sigma, speed)
                sampled = independent_strip(d, speed, sigma, factor)
                exact = finite_grid(d, speed, sigma, factor)
                error = abs(analytic - sampled) / divisor
                grid_error = abs(exact - sampled) / divisor
                predicted, seen = sign(analytic / divisor), sign(sampled / divisor)
                if height < 0.25 or predicted == "." or predicted != seen:
                    raise ValueError("Missing or reversed sign")
                if not grid_error < 1e-10:
                    raise ValueError("Discrete prediction failed")
                if not error < 0.01:
                    failures.append((d, speed, sigma))
                values = (analytic, sampled, exact, divisor, analytic/divisor, sampled/divisor, error)
                rows.append(("left" if d < 0 else "right", speed, sigma,
                             *(f"{x:.10f}" for x in values), predicted, seen,
                             "fail" if error >= 0.01 else "pass", "pass"))
    expected = [(-1, 7, 2)] if factor == 1 else []
    if failures != expected:
        raise ValueError(f"Unexpected strip failures on grid {factor}: {failures}")
    return rows


def reproduce(refine=False, write=False):
    for factor, filename in [(1, "strip.tsv"), (2, "refined.tsv")]:
        if factor == 2 and not refine:
            return
        rows = rows_for(factor)
        result = "".join("\t".join(map(str, row)) + "\n" for row in rows)
        path = Path(__file__).with_name(filename)
        if write and (factor == 2) == refine:
            path.write_text(result, encoding="ascii", newline="\n")
        elif path.read_text(encoding="ascii") != result:
            raise ValueError(f"Changed strip results in {path.name}")
        count = sum(row[-2] == "pass" for row in rows[1:])
        print(f"{filename}: continuum {count}/8, signs 8/8, discrete prediction 8/8")
        if factor == 1:
            print("Original stop preserved for leftward short wave, speed 7, blur 2.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--refine", action="store_true", help="also check the later numerical addendum")
    parser.add_argument("--write", action="store_true", help="save the selected table")
    args = parser.parse_args()
    reproduce(args.refine, args.write)
