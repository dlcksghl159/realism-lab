"""Recompute the camera comparison with integer clock ticks and projected rays."""

from math import atan2, sin, cos, radians, degrees, sqrt, ceil, isfinite
from pathlib import Path
import json

DATA = Path(__file__).with_name("results.json")


def check(a, b, tol=1e-9):
    if isinstance(a, dict):
        assert set(a) == set(b), (set(a), set(b))
        for k in a:
            check(a[k], b[k], tol)
    elif isinstance(a, list):
        assert len(a) == len(b)
        for x, y in zip(a, b):
            check(x, y, tol)
    elif a is None or isinstance(a, bool):
        assert a is b
    else:
        assert type(b) in (int, float) and isfinite(b) and abs(a - b) < tol, (a, b)


def three(nums):
    a = sorted(map(abs, nums))
    return [a[(len(a) - 1) // 2], a[ceil(19 * len(a) / 20) - 1], a[-1]]


def outward(kind, x, y):
    def signed(a):
        if kind == "cut":
            return a if abs(a) >= 0.18 else 0.0
        return min(1, max(0, (abs(a) * 100 - 18) / 76)) * (-1 if a < 0 else 1)

    if kind in ("cut", "separate"):
        x, y = signed(x), signed(y)
        r = max(1, sqrt(x * x + y * y))
        return x / r, y / r
    r = sqrt(x * x + y * y)
    if r <= 0.18:
        return 0, 0
    size = min(1, (100 * r - 18) / 76)
    if kind == "twice":
        size = max(0, min(1, (100 * size - 18) / 76))
    return x * size / r, y * size / r


def stick(kind):
    def read(a, r):
        x, y = outward(kind, r * cos(radians(a)), r * sin(radians(a)))
        err = (degrees(atan2(y, x)) - a + 180) % 360 - 180
        return sqrt(x * x + y * y), err

    circles = []
    for r in [0.19, 0.25, 0.40, 0.70, 0.94, 1]:
        rays = [read(a, r) for a in range(360)]
        speeds, _ = zip(*rays)
        errors = [e for v, e in rays if v > 1e-12]
        circles.append(
            dict(
                r=r,
                silent=360 - len(errors),
                speed=[min(speeds), max(speeds)],
                angle=three(errors) if errors else None,
            )
        )
    onset = []
    for a in [0, 25, 45]:
        u = [read(a, k / 1000)[0] for k in range(1001)]
        onset.append(
            dict(
                a=a,
                first=next(i for i in range(len(u)) if u[i] > 1e-12),
                step=max(y - x for x, y in zip(u, u[1:])),
            )
        )
    ledge = sum(outward(kind, 0.65, k / 200)[1] == 0 for k in range(-20, 21))
    return dict(circles=circles, onset=onset, ledge=ledge)


def schedule(hz, gap):
    # One second contains 1000 * hz ticks, so all sample and poll times are exact.
    times = list(range(0, 1000 * hz + 1, 1000))
    if gap:
        times = sorted(
            {t for t in times if not 400 * hz < t < 550 * hz} | {400 * hz, 550 * hz}
        )
    spans = list(zip(times, times[1:]))
    frames = len(spans)
    weighted = (
        sum((v // hz - u // hz) * (v - u) for u, v in spans) * 0.09 * 60 / (1000 * hz)
    )
    pulses = {}
    for label, side in (("previous", 0), ("latest", 1), ("events", None)):
        final, peak = [], []
        for start in range(901):
            a, b = start * hz, (start + 100) * hz
            total = high = 0
            for pair in spans:
                u, v = pair
                if side is None:
                    total += max(0, min(v, b) - max(u, a))
                elif a <= pair[side] < b:
                    total += v - u
                error = abs(total - min(max(v - a, 0), 100 * hz))
                high = max(high, error)
            final.append(error)
            peak.append(high)
        missed = sum(
            not any(t * hz <= p < (t + 100) * hz for p in times) for t in range(901)
        )
        pulses[label] = dict(
            missed=missed if side is not None else 0,
            final=[x * 0.18 / hz for x in three(final)],
            peak=[x * 0.18 / hz for x in three(peak)],
            first=peak.index(max(peak)),
        )
    if gap:
        assert not any(425 * hz <= q < 525 * hz for q in times)
    return dict(
        hz=hz,
        gap=gap,
        frames=frames,
        increments=[90, weighted, 0.09 * frames],
        held=[90, 1.5 * frames],
        pulses=pulses,
    )


def jump(wide, zoom):
    a = radians(wide / 2)
    f = cos(a) / sin(a)
    g = f * zoom
    b = atan2(1, g)
    half = atan2(0.5, g) / atan2(0.5, f)
    matched = dict(center=1 / zoom, degrees=b / a, edge=b / a, half=half, angle=1)
    result = []
    for x in [0.01, 0.10, 0.25, 0.50, 0.75, 1]:
        row = dict(fraction=x)
        for key, k in matched.items():
            turn = k * atan2(x, f)
            right = x * cos(turn) - g * sin(turn)
            forward = g * cos(turn) + x * sin(turn)
            assert forward > 0
            row[key] = [degrees(atan2(right, forward)), abs(g * right / forward)]
        result.append(row)
    return dict(wide=wide, zoom=zoom, fov=2 * degrees(b), results=result)


def viewport(w, h):
    f = h * cos(radians(27.5)) / sin(radians(27.5))
    gains = [[0.25, 0.25]]
    for at in [0.5, 1]:
        gains.append([atan2(k * at, 4 * f) / atan2(k * at, f) for k in [w, h]])
    return dict(w=w, h=h, horizontal=2 * degrees(atan2(w, f)), gains=gains)


if __name__ == "__main__":
    records = json.loads(DATA.read_text("utf8"))
    check(
        dict(
            sticks={m: stick(m) for m in ("cut", "separate", "once", "twice")},
            wear=[
                dict(high=0.94, atRim=[62 / 76, 1], healthyPlateau=0.06),
                dict(high=0.80, atRim=[1, 1], healthyPlateau=0.20),
            ],
            rates=[
                schedule(hz, gap)
                for hz in [30, 60, 90, 120, 144, 240]
                for gap in [False, True]
            ],
            shutter=dict(
                ordered=[5, 6.75], endZoom=[2.25, 2.25], lateShutter=[6.75, 6.75]
            ),
            jumps=[jump(w, z) for w in (55, 75, 95, 115) for z in (1, 1.5, 2, 4, 8)],
            sizes=[viewport(w, h) for w, h in [(9, 16), (16, 9), (21, 9), (32, 9)]],
        ),
        records,
    )
    print(
        "Camera arithmetic verified with integer times, signed bearings and rotated rays."
    )
