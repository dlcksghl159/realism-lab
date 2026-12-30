"""Offline replay and independent controls for one cloth window. Never writes."""

from math import acos, asin, cos, degrees, dist, isfinite, pi, radians, sin, sqrt, tan, tau
from pathlib import Path
from struct import unpack
import sys
from xml.etree import ElementTree
from zlib import crc32, decompressobj

sys.dont_write_bytecode = True

from cloth import Chart, dot, rolled_normals
from figures import bowed, swings
from measure import bends, marks, measurements, profile, tsv
from preview import render, weave

HERE = Path(__file__).resolve().parent
A = radians(8)
K = tan(A)
W = tau / 5
SIZE = {"stitch": 6, "relief": 12, "bend": 14, "roll": 8}


def require(ok, where):
    if not ok:
        raise ValueError(where)


def near(value, expected, where, tol=1e-9):
    require(abs(value - expected) <= tol, f"{where} got {value}, expected {expected}")


def table(name, expected):
    actual = (HERE / (name + ".tsv")).read_text(encoding="utf-8")
    if actual == expected:
        return
    # libm differences can affect the last decimal of the numerical secants.
    require(name in ("relief", "roll"), f"{name}.tsv differs from replay")
    lines = actual.splitlines()
    target = expected.splitlines()
    require(len(lines) == len(target) and lines[0] == target[0], name + " header or length")
    for j, (line, wanted) in enumerate(zip(lines[1:], target[1:]), 2):
        a, b = line.split("\t"), wanted.split("\t")
        require(len(a) == len(b) and a[:3] == b[:3], f"{name} row {j}")
        for i in range(3, len(a)):
            near(float(a[i]), float(b[i]), f"{name} row {j} column {i+1}", 2.1e-8)


def chart_tests():
    # A non-square, oblique patch and a mirrored, scaled and skewed atlas island.
    rest = ((20, 4), (43, 17), (7, 40))
    atlas = tuple((0.8 - u/90 + v/360, 0.1 + v/120) for u, v in rest)
    a = (1.7, -0.15, 0.43)
    b = (0.24, 0.63, -0.2)
    world = [tuple(3.75 + x*u + y*v for x, y in zip(a, b)) for u, v in rest]
    mm, uv = Chart.triangle(rest, world), Chart.triangle(atlas, world)
    for d in ((1, 0), (0, 1), (0.6, -0.8), (-0.17, 0.23), (0, 0)):
        x, y = d
        arrow = (-x/90 + y/360, y/120)
        slope = (-90*x, 120*(y+x/4))
        target = tuple(i*x + j*y for i, j in zip(a, b))
        for f, t, g in ((mm, d, d), (uv, arrow, slope)):
            near(dist(f.tangent(t), target), 0, "atlas thread")
            out = f.gradient(g)
            near(dot(out, a), x, "derivative along first edge")
            near(dot(out, b), y, "derivative along second edge")
            near(dist(out, mm.gradient(d)), 0, "atlas slope")
    for chart, surface in (
        ([(0, 0), (1, 0), (2, 0)], world),
        (rest, [(0, 0, 0), (1, 0, 0), (2, 1e-9, 0)]),
        (rest, [world[0]]*3),
    ):
        try:
            Chart.triangle(chart, surface)
        except ValueError:
            continue
        raise ValueError("singular input accepted")


def unit_slope(x, y):
    length = sqrt(1 + x*x + y*y)
    return (-x/length, -y/length, 1/length)


def angle(a, b):
    return degrees(2 * asin(dist(a, b) / 2))


def plane_tests(rows, history):
    """Local coordinates give a second calculation with no mesh or cross products."""
    for fixture, axis, rule, peak, rake, head, swing, ref_swing, halve in rows:
        poses = history[fixture, axis]
        worst = delta = 0.0
        err = err_head = 0.0
        for j in range(32):
            phi = A * sin(tau*j/32)
            scale = 1 if fixture == "slide" else cos(phi)
            k = tan(phi)
            miss = -50 * k * scale if rule == "square" else 0
            for shift in ((0, 0), (157.25, -349.5)):
                dx, da = marks(fixture, phi, rule, shift)
                near(dx, miss, "translated endpoints")
                near(da, abs(degrees(phi)) if rule == "square" else 0, "thread angle")
            for i in range(128):
                strength = -0.3 * W * cos(tau*i/128)

                def exact(m):
                    if axis == "v":
                        return unit_slope(0, m/scale)
                    return unit_slope(m, -k*m)

                # Exact central difference of a sinusoid has the sinc attenuation.
                ref = exact(strength * sin(W/1000) / (W/1000))
                fine = exact(strength * sin(W/2000) / (W/2000))
                if rule == "separate":
                    test = exact(strength)
                elif axis == "u":
                    test = unit_slope(strength, 0)
                elif rule == "square":
                    test = unit_slope(0, strength)
                else:
                    test = unit_slope(strength*sin(phi), strength*cos(phi))
                worst = max(worst, angle(ref, test))
                delta = max(delta, angle(ref, fine))
                along = 0 if axis == "v" else 1
                val = (12*test[along] + 5*test[2]) / 13
                base = (12*ref[along] + 5*ref[2]) / 13
                err += abs(val - base)
                err_head += abs(test[2] - ref[2])
                if i == 64:
                    near(poses[rule][j], val, "rake record")
                    near(poses["reference"][j], base, "reference record")
                if j == 0:
                    near(angle(test, exact(strength)), 0, "zero shear")
        near(worst, peak, "planar angle", 2e-8)
        near(delta, halve, "finite step change", 2e-8)
        near(err/4096, rake, "rake MAE")
        near(err_head/4096, head, "head MAE")
        for name, value in ((rule, swing), ("reference", ref_swing)):
            near(max(poses[name]) - min(poses[name]), value, "swing")
    # Double the pose and spatial sampling independently of the secant spacing.
    for fixture, axis in history:
        doubled, _ = profile(fixture, axis, count=64, samples=256)
        original = [row for row in rows if row[:2] == (fixture, axis)]
        for first, second in zip(original, doubled):
            near(first[3], second[3], "refined peak angle", 1e-7)
            near(first[4], second[4], "refined mean", 5e-5)


def roll_tests(rows):
    for radius, lift, axis, plain, offset, change in rows:
        worst = 0.0
        for i in range(128):
            p = tau*(i/128 - 0.5)
            h = lift + 0.3*sin(p)
            g = 0.3*W*cos(p)
            x, y = (g, -K*g) if axis == "u" else (0, g)
            nx = x*radius/(radius+h)
            worst = max(worst, angle(unit_slope(x, y), unit_slope(nx, y)))
            a, b, ref, fine = rolled_normals(radius, lift, axis, 25 + p/W, 0.001)
            near(angle(a, b), angle(unit_slope(x, y), unit_slope(nx, y)), "rolled chart")
            require(angle(b, fine) < 1.5e-6 and angle(ref, fine) < 4e-6, "rolled secants")
        near(plain, worst, "curvature effect", 5.2e-6)
        require(offset < 5.2e-6 and change < 4e-6, "rolled maximum")


def bow_peak(phase, spans):
    """Find extrema between knots analytically, even off the sample grid."""
    def x(t):
        return 50*K/tau * (sin(t + phase) - sin(phase))

    count = spans if isinstance(spans, int) else 1
    peak = 0.0
    for j in range(count):
        a, b = tau*j/count, tau*(j+1)/count
        m = (x(b) - x(a)) / (b - a)
        if spans == "tangent":
            m = 50*K/tau * cos(phase)
        root = acos(max(-1.0, min(1.0, m * tau / (50*K))))
        points = [a, b]
        points.extend(r + turn - phase for r in (root, -root) for turn in (0, tau, 2*tau))
        peak = max(peak, *(abs(x(t) - x(a) - m*(t-a)) for t in points if a <= t <= b))
    return peak


def bend_tests(rows):
    for row, retry in zip(rows, bends(4092)):
        label, spans, top, middle, peak, rms, limit = row
        phase = 0 if label == "zero" else pi/4
        maximum = bow_peak(phase, spans)
        near(peak, maximum, "continuous maximum", 4e-7)
        near(peak, retry[4], "second bow grid", 4e-7)
        near(rms, retry[5], "second RMS", 2e-7)
        if spans == "square":
            near(top, 0, "bow endpoint")
            near(middle, 100*K/tau*sin(phase), "bow midpoint")
            near(rms, 50*K/tau*sqrt((0.5 + sin(phase)**2)*4096/4097), "bow RMS")
        if isinstance(spans, int):
            require(maximum <= limit, "curvature bound exceeded")
            near(limit, 50*tau*K/(8*spans**2), "interpolation bound")
            for scale, least in ((2, 8), (4, 16)):
                require((scale*maximum < 0.25) == (spans >= least), "stroke budget")


def read_image():
    """Decode the single RGB scanline layout written by this study."""
    data = (HERE / "cuff.png").read_bytes()
    require(data[:8] == b"\x89PNG\r\n\x1a\n", "PNG signature")
    start = 8
    for tag in (b"IHDR", b"sRGB", b"IDAT", b"IEND"):
        length = unpack(">I", data[start:start+4])[0]
        end = start + 8 + length
        block = data[start+4:end]
        crc = unpack(">I", data[end:end+4])[0]
        require(block[:4] == tag and crc32(block) == crc, f"PNG {tag}")
        if tag == b"IHDR":
            require(unpack(">IIBBBBB", block[4:]) == (792, 240, 8, 2, 0, 0, 0), "PNG size")
        elif tag == b"IDAT":
            decoder = decompressobj()
            raw = decoder.decompress(block[4:], (792*3+1)*240+1)
            require(decoder.eof and not decoder.unused_data, "incomplete PNG stream")
        else:
            require(block[4:] == (b"\0" if tag == b"sRGB" else b""), "PNG metadata")
        start = end + 4
    stride = 792*3 + 1
    require(start == len(data) and len(raw) == stride * 240, "PNG extent")
    require(not any(raw[::stride]), "PNG row filter")
    return b"".join(raw[i+1:i+stride] for i in range(0, len(raw), stride))


def strip_tests(image, pixels):
    """Reproject each tap into the cloth and compare directly with the saved RGB."""
    lines = pixels.splitlines()[1:]
    require(len(lines) == 8, "pixel rows")
    for ppm in (2, 4):
        n = total = changed = peak = 0
        for j in range(60*ppm):
            for i in range(66*ppm):
                taps = []
                for dy in (0.25, 0.75):
                    v = 55 - (j+dy)/ppm
                    for dx in (0.25, 0.75):
                        u = (i+dx)/ppm - 8 - K*(v-25)
                        if 9 <= u <= 16 and 5 <= v <= 45:
                            taps.append((u, v))
                if len(taps) != 4:
                    continue
                codes = []
                for shift in (0, sin(A), 0):
                    value = 0.0
                    for u, v in taps:
                        m = 0.3*W*cos(v*W)
                        value += weave(u, v) * (5 - 12*m*shift)/(13*sqrt(1+m*m))
                    # Every lane sample lies in the upper segment of the sRGB curve.
                    codes.append(bytes(round(255*(1.055*(c*value*1.8/4)**(1/2.4)-0.055))
                                       for c in (0.018, 0.215, 0.238)))
                if ppm == 4:
                    for p, code in enumerate(codes):
                        start = 3*(792*j+264*p+i)
                        require(image[start:start+3] == code, f"strip pixel {i},{j} panel {p}")
                diffs = [abs(x-y) for x, y in zip(codes[1], codes[2])]
                n += 1
                changed += any(diffs)
                total += sum(diffs)
                peak = max(peak, max(diffs))
        require(n == (1074 if ppm == 2 else 4390), "strip coverage")
        for lamp in ("rake", "head"):
            for r in ("square", "follow"):
                out = (changed, total / (n*3), peak) if (lamp, r) == ("rake", "follow") else (0, 0, 0)
                require(lines.pop(0) == f"{ppm}\t{lamp}\t{r}\t{n}\t{out[0]}\t{out[1]:.6f}\t{out[2]}",
                        f"{ppm} {lamp} {r} image scores")


def main():
    rows, tracks = measurements()
    require({name: len(data) for name, data in rows.items()} == SIZE, "measurement counts")
    for name, data in rows.items():
        require(all(isfinite(x) for row in data for x in row if isinstance(x, float)), name)
        table(name, tsv(name, data))
    chart_tests()
    plane_tests(rows["relief"], tracks)
    bend_tests(rows["bend"])
    roll_tests(rows["roll"])
    for name, svg in (("bow", bowed(rows["bend"])), ("swing", swings(tracks))):
        ElementTree.fromstring(svg)
        require((HERE / (name + ".svg")).read_text(encoding="utf-8") == svg, name + ".svg")
    pixels, (w, h, rgb) = render()
    table("pixels", pixels)
    stored = read_image()
    require((w, h) == (792, 240) and rgb == stored, "cuff.png pixels")
    strip_tests(stored, pixels)
    print("Drape OK. 6 stitches, 12 relief rows, 14 bows, 8 rolls, 8 pixel rows, 3 figures.")


if __name__ == "__main__":
    main()
