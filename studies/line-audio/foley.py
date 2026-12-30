"""Original deterministic mono foley and offline measurements. No audio output."""

from array import array
from collections import deque
from math import ceil, exp, sin, sqrt, tau

from replay import LENGTH, RULES, cases, frames, render


RATES = (44100, 48000)
RELEASES = (0, 1, 4, 12)


def make(sound, rate, rain_ms=2120):
    n = frames(rain_ms if sound == "rain" else LENGTH[sound], rate)
    seed = dict(rain=17, bell=39, click=51, latch=23, boot=67, shoe=99)[sound]
    out = array("f")
    low = mid = wet = 0.0
    for i in range(n):
        t = i / rate
        seed = (1664525 * seed + 1013904223) & 0xFFFFFFFF
        noise = seed / 2147483648 - 1
        mid += 0.26 * (noise - mid)
        low += 0.035 * (noise - low)
        if sound == "rain":
            wet = 1 if seed < 700000 else wet * 0.998
            x = 0.003 * noise + 0.025 * mid + 0.038 * low + 0.032 * wet * mid
        elif sound == "bell":
            x = (
                0.059 * exp(-2.7 * t) * sin(tau * 902 * t)
                + 0.035 * exp(-6 * t) * sin(tau * 2014 * t)
                + 0.021 * exp(-10 * t) * sin(tau * 3469 * t)
                + 0.035 * exp(-110 * t) * noise
            )
        elif sound in ("boot", "shoe"):
            hz = 104 if sound == "boot" else 128
            weight = 1 if sound == "boot" else 0.8
            toe = exp(-27 * abs(t - 0.087))
            x = weight * (
                0.078 * exp(-15 * t) * sin(tau * (hz * t - 52 * t * t))
                + 0.21 * exp(-9 * t) * low
                + 0.064 * toe * mid
                + 0.045 * exp(-8 * t) * mid
            )
        else:
            hz = 1821 if sound == "click" else 558
            x = exp(-24 * t) * (0.053 * sin(tau * hz * t) + 0.085 * mid + 0.035 * noise)
        attack = 0.05 if sound == "rain" else 0.001
        out.append(x * min(1, t / attack, (n - 1 - i) / (rate * 0.04)))
    return out


def amplitude(x):
    return max(map(abs, x), default=0)


def rms(x):
    return sqrt(sum(y * y for y in x) / len(x)) if x else 0


def rounded(*values):
    return tuple(f"{x:.8f}" for x in values)


def gain_steps(sound, first, last, release):
    """Largest gain contribution at each cut. Sliding maximum over the release."""
    if not release:
        return [abs(sound[i - 1]) for i in range(first, last)]
    indices = deque()
    values = []
    for i in range(first, last + release - 1):
        while indices and indices[0] <= i - release:
            indices.popleft()
        while indices and abs(sound[indices[-1]]) <= abs(sound[i]):
            indices.pop()
        indices.append(i)
        if i + 1 >= first + release:
            values.append(abs(sound[indices[0]]) / release)
    return values


def cut_rows(rate, bank):
    """Sweep boundaries and retain the 360 ms cut as a paired example."""

    def f(ms):
        return frames(ms, rate)

    boots = list(bank["boot"]) + [0.0] * f(200)
    for i, value in enumerate(bank["shoe"]):
        boots[f(240) + i] += value
    for name, x, lo, hi in (
        ("bell", bank["bell"], f(20), f(440)),
        ("boots", boots, f(240) + 1, f(460)),
    ):
        hard = gain_steps(x, lo, hi, 0)
        cut = f(360)
        for ms in RELEASES:
            width = ms * rate // 1000
            steps = gain_steps(x, lo, hi, width)
            ordered = sorted(steps)
            worse = sum(a > b for a, b in zip(steps, hard))
            # Fixed integration window for each residual, including the hard cut.
            tail = [x[cut + j] * (1 - j / width) for j in range(width)]
            edge = [x[cut - 1], *tail, 0]
            gain = max(
                (abs(x[cut + j]) / width for j in range(width)), default=abs(x[cut - 1])
            )
            if abs(gain - steps[cut - lo]) > 1e-12:
                raise ValueError("Sliding peak disagrees with the direct measurement")
            change = max(abs(z - y) for y, z in zip(edge, edge[1:]))
            residual = rms(tail + [0] * (12 * rate // 1000 - width))
            yield (
                rate,
                name,
                ms,
                width,
                len(steps),
                worse,
                *rounded(
                    ordered[ceil(len(steps) * 0.95) - 1],
                    ordered[-1],
                    gain,
                    change,
                    residual,
                ),
            )


def space_rows(rate, bank):
    """A delayed image source on the same axis as both direct emitters."""
    cut = frames(360, rate)
    delay = round(20 * rate / 343)
    for name in ("bell", "rain"):
        x = bank[name]
        for rule in ("dry", "flush", "separate"):
            delta = []
            for i in range(cut, cut + delay):
                reference = x[i] + 0.16 * x[i - delay] if name == "rain" else 0
                direct = x[i] if name == "rain" else 0
                keep = rule == "dry" or (rule == "separate" and name == "rain")
                actual = direct + (0.16 * x[i - delay] if keep else 0)
                delta.append(actual - reference)
            yield (
                rate,
                name,
                rule,
                delay,
                sum(d != 0 for d in delta),
                *rounded(rms(delta), amplitude(delta)),
            )


def mix_rows(rate, bank):
    """Raw samples for a matched fast read. Keep the two visits and rain separate."""
    case = next(cases(rate))
    for rule in (*RULES, "release"):
        commits, voices, horizon, rain = render(
            case, "strict" if rule == "release" else rule, rate
        )
        width = 4 * rate // 1000 if rule == "release" else 0
        stems = [[0.0] * horizon for _ in range(2)]
        for v in voices:
            n = v.stop - v.start
            extra = width if n and v.stop < v.natural else 0
            for j in range(n + extra):
                g = 1 if j < n else 1 - (j - n) / extra
                stems[v.owner][v.start + j] += g * bank[v.sound][j]
        air = bank["rain"]
        if len(air) != horizon:
            air = make("rain", rate, round(horizon * 1000 / rate))
        if len(air) != horizon:
            raise ValueError("Rain does not span the scene")
        mix = [
            a + b + (air[i] if i < rain else 0) for i, (a, b) in enumerate(zip(*stems))
        ]
        if amplitude(mix) >= 0.25:
            raise ValueError("Excessive peak on fixed pass")
        yield (
            rate,
            rule,
            *commits[1:],
            *rounded(
                rms(stems[0]),
                rms(stems[1]),
                rms(air[:rain]),
                rms(stems[0][commits[1] :]),
                rms(stems[1][commits[2] :]),
                amplitude(mix),
            ),
        )


def tables():
    cuts = [
        (
            "hz",
            "stem",
            "ms",
            "frames",
            "cuts",
            "ramp_worse",
            "p95_gate",
            "max_gate",
            "gate_at_360",
            "step_at_360",
            "rms_12ms_at_360",
        )
    ]
    space = [
        ("hz", "stem", "rule", "delay_frames", "changed", "rms_error", "peak_error")
    ]
    mixes = [
        (
            "hz",
            "rule",
            "b_frame",
            "c_frame",
            "a_rms",
            "b_rms",
            "rain_rms_while_on",
            "a_after_b_rms",
            "b_after_c_rms",
            "peak",
        )
    ]
    for rate in RATES:
        bank = {k: make(k, rate) for k in (*LENGTH, "rain")}
        cuts.extend(cut_rows(rate, bank))
        space.extend(space_rows(rate, bank))
        mixes.extend(mix_rows(rate, bank))
    return {"cuts": cuts, "room": space, "mix": mixes}
