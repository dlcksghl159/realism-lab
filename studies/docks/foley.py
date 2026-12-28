"""Deterministic, original harbour sound effects. No recordings or music."""

from pathlib import Path
import wave
import numpy as np
from scipy.signal import butter, sosfilt

HERE = Path(__file__).resolve().parent
DEST = HERE.parents[1] / "examples/harbor/audio"
RATE = 24000
TAU = 2 * np.pi
RNG = np.random.default_rng(203624)
U = RNG.uniform


def clock(seconds):
    return np.arange(round(seconds * RATE)) / RATE


def write(name, samples, level, loop=False):
    y = samples
    if loop:
        # A wrap crossfade retains a nonzero signal on both sides of the seam.
        n = round(0.327 * RATE)
        fade = np.linspace(0, np.pi * 0.5, n)
        if y.ndim > 1:
            fade = fade[:, None]
        y[-n:] = y[-n:] * np.cos(fade) + y[:n] * np.sin(fade)
        y = y[n:]
    else:
        y[-408:] *= np.linspace(1.0, 0, 408)
    y = y - y.mean(axis=0)
    y = y * (10 ** (level / 20.0) / abs(y).max())
    pcm = np.round(y * 32767.0).astype("<i2")
    with wave.open(str(DEST / (name + ".wav")), "wb") as f:
        f.setparams((1 if pcm.ndim == 1 else pcm.shape[1], 2, RATE, 0, "NONE", "NONE"))
        f.writeframes(pcm.tobytes())
    print(name, len(y), round(20 * np.log10(np.std(y)), 1), "dBFS RMS")


def band(t, low, high):
    f = butter(3, [low, high], fs=RATE, output="sos", btype="bandpass")
    y = sosfilt(f, RNG.standard_normal(t.size))
    return y / y.std()


def drift(t, rate):
    n = max(4, int(np.ceil(t[-1] * rate)))
    return np.interp(t, np.linspace(0, t[-1], n), RNG.normal(size=n))


def transient(t, start, attack, fall):
    x = np.maximum(0.0, t - start)
    return (1.0 - np.exp(-x / attack)) * np.exp(-x / fall)


def modes(t, bands, onset, decay, soft=0.001):
    x = np.maximum(0.0, t - onset)
    wave = np.zeros_like(x)
    for hz, gain, life in bands:
        wave += gain * np.sin(TAU * hz * x) * np.exp(-x / (life * decay))
    return wave * (1.0 - np.exp(-x / soft))


def drops(t, count, peak, spread):
    y = np.zeros_like(t)
    for _ in range(count):
        start = round((peak + RNG.exponential(spread)) * RATE)
        if start >= len(t):
            continue
        f = np.exp(U(np.log(345.0), np.log(4143.0)))
        rise = U(0.033, 0.23)
        dur = U(13.0, 39.0) / f
        end = min(len(t), start + round(dur * RATE))
        x = t[start:end] - t[start]
        phase = TAU * f * x * (1.0 + rise * x / dur)
        y[start:end] += (
            np.sin(phase)
            * U(0.11, 0.74)
            * np.exp(-x * 5.3 / dur)
            * np.minimum(1.0, x * f)
        )
    return y


def lap(seconds, full):
    t = clock(seconds)
    low = band(t, 85, 432)
    splash = band(t, 440, 2814)
    spray = band(t, 2852, 8315)
    y = low * transient(t, 0, 0.011, 0.158)
    y += 0.79 * splash * transient(t, 0.014, 0.054, 0.31)
    y += 0.41 * spray * transient(t, 0.024, 0.029, 0.245)
    y *= np.clip(1.0 + 0.241 * drift(t, 47.0), 0.18, 1.7)
    y += 0.71 * drops(t, 250, 0.015, 0.182)
    if full:
        y += band(t, 44, 157) * transient(t, 0, 0.001, 0.115) * 1.74
        y += 0.5 * band(t, 90, 895) * transient(t, 0.122, 0.07, 0.241)
        y += drops(t, 167, 0.24, 0.184)
    return y


def call(t):
    f = np.interp(
        t,
        [0, 0.04, 0.113, 0.206, 0.38, 0.61, 0.94],
        [688.0, 923.0, 1175.0, 1142.0, 889.0, 781.0, 535.0],
    )
    f += drift(t, 170) * 9.0 + np.sin(t * 82.0) * 13.0
    angle = TAU * np.cumsum(f) / RATE
    air = (
        np.sin(angle)
        + 0.297 * np.sin(2 * angle)
        + 0.071 * np.sin(3 * angle)
        + 0.022 * band(t, 1720, 5330)
    )
    return air * transient(t, 0.01, 0.091, 0.21) * np.exp(-((t - 0.27) ** 2) / 0.086)


def atmosphere():
    t = clock(14.327)
    air = (0.88 + 0.137 * drift(t, 1.12)).clip(0.44, 1.3)
    tide = 0.86 + 0.30 * np.sin(t * 1.17 + 0.25 * np.sin(t * 0.7))
    breeze = band(t, 74, 360) * air
    stack = []
    for _ in range(2):
        y = breeze * 0.5 + band(t, 124, 638) * air * 0.32
        y += band(t, 480, 3100) * (0.22 * air + 0.112 * tide)
        y += band(t, 2052, 8227) * 0.138 * tide
        y += 0.191 * drift(t, 3.9) * band(t, 289, 1488) * tide
        stack.append(y)
    y = np.stack(stack, axis=1)

    def send(at, sound, pan, gain):
        for k in range(2):
            i = round(at * RATE + (k - pan) * pan * 14.0)
            n = min(len(y) - i, len(sound))
            y[i : i + n, k] += sound[:n] * (1 + pan * (2 * k - 1)) * gain

    for i in range(24):
        send(
            0.34 + i * 0.557 + U(-0.15, 0.17),
            lap(1.29, False),
            U(-0.676, 0.676),
            U(0.26, 0.77),
        )
    for v in [2.76, 3.58, 9.016, 11.753]:
        voice = call(clock(0.915))
        send(v, voice, -0.32, 0.68)
        send(v + 0.161, voice, 0.51, 0.107)
    write("basin", y, -9.8, True)
    t = clock(5.327)
    turn = (
        TAU * np.cumsum(19.71 + 0.092 * drift(t, 3.2) + 0.08 * np.sin(t * 4.12)) / RATE
    )
    engine = sum(
        np.cos(n * turn + U(-1.0, 1.0)) * (0.54 if n in [2, 4, 6] else 0.098)
        for n in range(2, 16)
    )
    engine += band(t, 96, 377) * (0.43 + 0.19 * np.sin(4 * turn))
    engine += band(t, 370, 2622) * (0.12 + 0.044 * np.cos(6 * turn))
    write("diesel", engine, -10.1, True)


def boot(name, metal=False, weight=1.0):
    t = clock(0.487)
    rate = U(0.86, 1.146) / weight**0.19
    p = t * rate
    toe = U(0.047, 0.077)
    knock = band(t, 79, 266) * transient(p, 0.004, 0.003, 0.028) * 1.25
    stone = band(t, 677, 2392) * transient(p, 0.0, 0.0039, 0.034) * 0.69
    scrape = band(t, 1755, 6302) * transient(p, toe, 0.008, 0.034) * 0.31
    tread = band(t, 145, 805) * transient(p, toe, 0.004, 0.032) * 0.79
    hollow = [
        (96, 0.77, 0.076),
        (157, 0.75, 0.064),
        (394, 0.22, 0.05),
        (690, 0.125, 0.035),
    ]
    steel = [
        (159, 0.64, 0.076),
        (237, 0.643, 0.069),
        (446, 0.289, 0.077),
        (883, 0.27, 0.052),
        (1757, 0.117, 0.041),
        (3867, 0.091, 0.044),
    ]
    y = knock + stone + tread + scrape
    y += modes(p, steel if metal else hollow, 0.001, weight)
    y += modes(p, steel if metal else hollow, toe, 0.66) * 0.5
    if metal:
        y += band(t, 2765, 5825) * transient(t, 0.011, 0.001, 0.035) * 0.459
    write(name, y, -7.3 if weight > 1.0 else -11.3)


def mechanical():
    t = clock(0.537)
    parts = [
        (263, 0.6, 0.056),
        (686, 0.7, 0.041),
        (1386, 0.418, 0.04),
        (4076, 0.184, 0.04),
        (2947, 0.299, 0.057),
    ]
    clip = modes(t, parts, 0.007, 1.14)
    clip += 0.439 * band(t, 988.0, 8044.0) * transient(t, 0.015, 0.001, 0.012)
    clip += 0.77 * band(t, 174.0, 416.0) * transient(t, 0.004, 0.003, 0.024)
    lock = clip + modes(t * 0.801, parts, 0.103, 0.67) + np.roll(clip, 3450) * 0.31
    write("clip", lock, -5.96)
    t = clock(0.302)
    cloth = band(t, 318, 2153) * transient(t, 0, 0.017, 0.039)
    cloth += band(t, 3058, 6627) * transient(t, 0.051, 0.009, 0.018) * 0.33
    cloth += modes(t, [(95, 0.471, 0.048), (162, 0.367, 0.061)], 0.005, 0.92)
    write("push", cloth, -11.06)
    t = clock(1.02)
    charge = np.zeros_like(t)
    charge[: len(clip)] = clip * 0.7
    motor = (
        TAU
        * np.cumsum(106.0 + 124.0 * (1.0 - np.exp(-t * 7.0)) + 0.7 * drift(t, 59))
        / RATE
    )
    charge += (
        0.73 * np.sin(motor) + 0.39 * np.sin(motor * 2.0) + 0.284 * np.cos(motor * 5.0)
    ) * transient(t, 0.02, 0.05, 0.36)
    charge += band(t, 417, 1822) * transient(t, 0.01, 0.12, 0.22) * 0.37
    charge += modes(t, parts, 0.448, 0.73)
    write("coil", charge, -7.7)
    t = clock(2.8)
    phase = (
        TAU * np.cumsum(128.8 - 6.4 * np.exp(-t * 23.0) + 0.12 * drift(t, 4.73)) / RATE
    )
    horn = sum(
        gain * np.sin(phase * i + 0.015 * i)
        for i, gain in enumerate(
            [0.0, 1.0, 0.504, 0.31, 0.18, 0.29, 0.08, 0.13, 0.023, 0.054]
        )
    )
    horn += band(t, 243, 721) * 0.135
    horn *= transient(t, 0.011, 0.12, 1.93) / (1 + np.exp((t - 1.04) / 0.048))
    sound = horn.copy()
    for gap, g in [
        (0.24, 0.3),
        (0.482, 0.209),
        (0.73, 0.137),
        (0.92, 0.086),
        (1.12, 0.048),
    ]:
        sound += np.roll(horn, round(gap * RATE)) * g
    sound += modes(t, parts, 0.001, 1.6) * 0.83
    write("signal", sound, -7.07)


if __name__ == "__main__":
    DEST.mkdir(exist_ok=True)
    atmosphere()
    for i in range(2):
        boot("stone" + str(i))
        boot("steel" + str(i), True)
    boot("thump", weight=1.74)
    boot("clang", True, 1.54)
    write("splash", lap(1.69, True), -7.523)
    mechanical()
