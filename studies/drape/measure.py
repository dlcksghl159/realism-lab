"""Make the small measurements in memory. Running this file prints the tables."""

from math import fsum, pi, sqrt

from cloth import (
    CORNERS, COUNT, FIXTURES, N, PERIOD, RULES, SAMPLES, SIDE, Chart,
    bound, bow, displaced_normal, lamp, normal, patch, pose, response,
    rolled_normals, separation, stroke, surface,
)

HEADERS = {
    "stitch": "fixture rule peak_mm peak_px_at_2 peak_deg",
    "relief": ("fixture height rule peak_deg rake_mae head_mae "
               "rake_swing reference_swing halve_deg"),
    "bend": "phase spans top_mm middle_mm peak_mm rms_mm bound_mm",
    "roll": "radius_mm lift_mm height base_deg offset_deg halve_deg",
}
PHASES = (("zero", 0.0), ("eighth", pi / 4))
SPANS = ("square", "tangent", 1, 2, 4, 8, 16)
STEP = 0.001


def marks(fixture, angle, rule, shift=(0, 0)):
    def mapped(u, v):
        x, y = patch(fixture, angle, u, v)
        return x + shift[0], y + shift[1], 0

    chart = Chart.triangle(CORNERS, [mapped(*p) for p in CORNERS])
    x, y, _ = mapped(SIDE / 2, 0)
    tx, ty, _ = mapped(SIDE / 2, SIDE)
    direction = chart.orient((0, 1), rule)
    predicted = x + (ty - y) * direction[0] / direction[1]
    return predicted - tx, separation(direction, (tx - x, ty - y, 0))


def stitch_rows():
    for fixture in FIXTURES:
        for rule in RULES:
            series = [marks(fixture, pose(j), rule) for j in range(COUNT)]
            miss = max(abs(value) for value, _ in series)
            yield fixture, rule, miss, 2 * miss, max(deg for _, deg in series)


def swing(values):
    return max(values) - min(values)


def profile(fixture, axis, count=COUNT, samples=SAMPLES, step=STEP):
    """Return summary rows and the unrounded raking response at a material mark."""
    light = lamp(axis)
    peak = dict.fromkeys(RULES, 0.0)
    rake = {r: [] for r in RULES}
    head = {r: [] for r in RULES}
    track = {r: [] for r in (*RULES, "reference")}
    halve = 0.0
    for j in range(count):
        angle = pose(j, count)
        chart = surface(fixture, angle)
        for i in range(samples):
            s = SIDE / 2 + PERIOD * (i / samples - 0.5)
            ref = displaced_normal(fixture, angle, axis, s, step)
            fine = displaced_normal(fixture, angle, axis, s, step / 2)
            halve = max(halve, separation(ref, fine))
            lr = response(ref, light)
            ln = response(ref, N)
            if i == samples // 2:
                track["reference"].append(lr)
            for rule in RULES:
                candidate = normal(chart, rule, axis, s)
                peak[rule] = max(peak[rule], separation(ref, candidate))
                value = response(candidate, light)
                rake[rule].append(abs(value - lr))
                head[rule].append(abs(response(candidate, N) - ln))
                if i == samples // 2:
                    track[rule].append(value)
    n = count * samples
    rows = [
        (fixture, axis, r, peak[r], fsum(rake[r]) / n, fsum(head[r]) / n,
         swing(track[r]), swing(track["reference"]), halve)
        for r in RULES
    ]
    return rows, track


def bends(divisions=4096):
    for label, phase in PHASES:
        for spans in SPANS:
            errors = []
            for j in range(divisions + 1):
                v = SIDE * j / divisions
                errors.append(abs(stroke(v, phase, spans) - bow(v, phase)))
            rms = sqrt(fsum(e * e for e in errors) / len(errors))
            limit = "-" if isinstance(spans, str) else bound(spans)
            yield label, spans, errors[-1], errors[divisions // 2], max(errors), rms, limit


def rolls():
    for radius in (35, 350):
        for lift in (0, 2):
            for axis in ("v", "u"):
                plain = offset = change = 0.0
                for j in range(SAMPLES):
                    s = SIDE / 2 + PERIOD * (j / SAMPLES - 0.5)
                    a, b, ref, fine = rolled_normals(radius, lift, axis, s, STEP)
                    plain = max(plain, separation(ref, a))
                    offset = max(offset, separation(ref, b))
                    change = max(change, separation(ref, fine))
                yield radius, lift, axis, plain, offset, change


def measurements():
    rows = {"stitch": list(stitch_rows()), "relief": [], "bend": list(bends())}
    rows["roll"] = list(rolls())
    history = {}
    for fixture in FIXTURES:
        for axis in ("v", "u"):
            data, track = profile(fixture, axis)
            rows["relief"].extend(data)
            history[fixture, axis] = track
    return rows, history


def tsv(name, rows):
    lines = [HEADERS[name].replace(" ", "\t")]
    digits = 8 if name in ("relief", "roll") else 6
    for row in rows:
        fields = [f"{x:.{digits}f}" if isinstance(x, float) else str(x) for x in row]
        lines.append("\t".join(fields))
    return "\n".join(lines) + "\n"


if __name__ == "__main__":
    for key, rows in measurements()[0].items():
        print(tsv(key, rows))
