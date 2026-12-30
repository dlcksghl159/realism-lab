"""Additional line vertices for the projected oval. The tip clock stays fixed."""

from itertools import product
from math import atan2, cos, pi, radians, sin, sqrt, tau
from strokes import (
    A,
    B,
    BOARDS,
    RATES,
    SCALE,
    TOL,
    Stroke,
    bracket,
    distance,
    projected_phase,
    require,
    split,
    update_times,
)

HEADERS = {
    "ink": "view rule hz phase skip intervals base_edges image_edges guard_edges tests "
    "forced depth proof_px low_px high_px endpoint_px",
    "wide": "center_deg half_deg tangent_ok midpoint_px low_px high_px",
    "border": "shape view rule hz phase skip interval old_low old_high low_px high_px",
}


def dot(a, b):
    return a.real * b.real + a.imag * b.imag


class ImageOval:
    def __init__(self, job):
        require(job.shape == "oval", "ellipse required")
        self.job = job
        self.r = A * job.h
        self.k = sqrt(1 - self.r * self.r)
        self.x = SCALE * job.c * A / (self.k * self.k)
        self.y = SCALE * B / self.k
        self.bound = max(self.x, self.y)

    def angle(self, q):
        return tau * projected_phase(q, self.job.h)

    def original(self, phi):
        if phi == tau:
            return tau
        return atan2(self.k * sin(phi), cos(phi) - self.r) % tau

    def point(self, phi):
        return complex(self.x * (cos(phi) - self.r), self.y * sin(phi))

    def tangent(self, phi):
        return complex(-self.x * sin(phi), self.y * cos(phi))

    def forward(self, a, b):
        # Over less than half a turn this sinusoidal derivative cannot
        # cross zero twice. Require positive progress at both ends.
        chord = self.point(b) - self.point(a)
        return b - a < pi and min(dot(chord, self.tangent(t)) for t in (a, b)) > 0

    def subdivide(self, lo, hi, tol=TOL):
        """Return an ordered list of image angles and work diagnostics."""
        require(0 <= lo <= hi <= tau and tol > 1e-9, "invalid angular span or tolerance")
        a, b = self.angle(lo), self.angle(hi)
        result = [a]
        tests = forced = depth = 0
        peak = 0.0

        def visit(left, right, level):
            nonlocal tests, forced, depth, peak
            mid = (left + right) / 2
            tests += 1
            depth = max(depth, level)
            if self.forward(left, right):
                # Only under the forward test is the line gap a segment gap.
                gap = distance(self.point(mid), self.point(left), self.point(right))
                if gap <= tol - 1e-9:
                    peak = max(peak, gap)
                    result.append(right)
                    return
            else:
                forced += 1
            require(level < 20, "could not bound projected arc")
            visit(left, mid, level + 1)
            visit(mid, right, level + 1)

        if hi > lo:
            visit(a, b, 0)
        return result, tests, forced, depth, peak

    def ink(self, lo, hi, tol=TOL):
        """Preserve the exact tip endpoints. Return screen coordinates."""
        knots = self.subdivide(lo, hi, tol)[0]
        if lo == hi:
            return [self.job.point(lo)]
        return [self.job.point(lo)] + [self.point(t) for t in knots[1:-1]] + [self.job.point(hi)]

    def uniform(self, lo, hi, tol=TOL):
        """Even image angles under the second-derivative bound."""
        require(0 <= lo <= hi <= tau and tol > 0, "invalid angular span or tolerance")
        if lo == hi:
            return [self.job.point(lo)]
        knots = split(self.angle(lo), self.angle(hi), self.bound, tol)
        return [self.job.point(lo)] + [self.point(t) for t in knots[1:-1]] + [self.job.point(hi)]


def ink_row(oval, rule, rate, phase, skip):
    job = oval.job
    params = [job.clock(rule).parameter(t) for t in update_times(rate, phase, skip)]
    base = image = guarded = checks = extra = level = 0
    worst = lower = upper = error = 0.0
    for a, b in zip(params, params[1:]):
        base += len(split(a, b, job.bound, TOL)) - 1
        simple = split(oval.angle(a), oval.angle(b), oval.bound, TOL)
        image += len(simple) - 1
        require(
            all(oval.bound * (y - x) ** 2 / 8 <= TOL + 1e-10 for x, y in zip(simple, simple[1:])),
            "image-angle bound failed",
        )
        cuts, tests, forced, depth, proof = oval.subdivide(a, b)
        guarded += len(cuts) - 1
        checks += tests
        extra += forced
        level = max(level, depth)
        worst = max(worst, proof)
        # Recheck in panel angle, with the original projection and its
        # second-derivative bound. Include both frame endpoints.
        original = [a] + [oval.original(t) for t in cuts[1:-1]] + [b]
        for t, q in zip(cuts, original):
            error = max(error, abs(oval.point(t) - job.point(q)))
        for x, y in zip(original, original[1:]):
            require(x < y, "out-of-order ink vertices")
            lo, hi = bracket(job.point, x, y, job.bound)
            lower, upper = max(lower, lo), max(upper, hi)
    return (
        job.view,
        rule,
        rate,
        phase,
        skip,
        len(params) - 1,
        base,
        image,
        guarded,
        checks,
        extra,
        level,
        worst,
        lower,
        upper,
        error,
    )


def wide_rows():
    oval = ImageOval(Stroke())
    rows = []
    for m in (12, 15, 20, 25):
        for w in (15, 45, 80):
            lo, mid, hi = radians(m - w), radians(m), radians(m + w)
            gap = distance(oval.point(mid), oval.point(lo), oval.point(hi))
            bounds = bracket(oval.point, lo, hi, oval.bound)
            rows.append((m, w, int(oval.forward(lo, hi)), gap, *bounds))
    return rows


def extra_checks(frames):
    edges, border = [], []
    for view in (*BOARDS["oval"], "rake", "back"):
        oval = ImageOval(Stroke("oval", view))
        for rule in ("panel", "screen", "distance"):
            rates = (12, 24) if view in ("rake", "back") else RATES
            for hz, phase, skip in product(rates, range(4), (0, 1)):
                edges.append(ink_row(oval, rule, hz, phase, skip))

    cache = {}
    for shape, view, rule, hz, phase, skip, *quality in frames:
        if not quality[5]:
            continue
        if (shape, view) not in cache:
            cache[shape, view] = Stroke(shape, view)
        job = cache[shape, view]
        clock = job.clock(rule)
        params = [clock.parameter(t) for t in update_times(hz, phase, skip)]
        for i, (a, b) in enumerate(zip(params, params[1:])):
            lo, hi = bracket(job.point, a, b, job.bound)
            if lo <= TOL < hi:
                fine = bracket(job.point, a, b, job.bound, 1e-5)
                border.append((shape, view, rule, hz, phase, skip, i, lo, hi, *fine))
    return {"ink": edges, "wide": wide_rows(), "border": border}
