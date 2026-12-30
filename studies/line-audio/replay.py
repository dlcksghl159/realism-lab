"""Admission, retirement and the independently scored contract for one scene."""

from dataclasses import dataclass


RULES = (
    "leave",
    "wait",
    "all",
    "replace",
    "active",
    "handles",
    "name",
    "slot",
    "visit",
    "strict",
)
LENGTH = dict(bell=1300, click=150, latch=250, boot=460, shoe=420)


def frames(ms, rate):
    return (ms * rate + 500) // 1000


def cases(rate):
    def f(ms):
        return frames(ms, rate)

    yield "fast", "ABC", (0, f(360), f(720))
    yield "slow", "ABC", (0, f(1400), f(2300))
    yield "double", "ABC", (0, f(100), f(100) + 1)
    for offset, name in ((460, "click"), (600, "load"), (240, "shoe")):
        for shift in (-1, 0, 1):
            a = f(360) if name == "shoe" else f(offset) + shift
            b = f(240 if name == "shoe" else 360) + (shift if name == "shoe" else 0)
            yield name + str(shift), "ABC", (0, a, a + b)
    yield "again", "ABAC", (0, f(260), f(520), f(1600))
    yield "recycle", "ABC", (0, f(360), f(1100))


@dataclass
class Voice:
    owner: int
    sound: str
    slot: int
    start: int
    natural: int
    stop: int
    expected: int


def render(case, rule, rate):
    """Return the timeline in audio frames. Register playbacks by visit."""
    name, lines, inputs = case

    def f(ms):
        return frames(ms, rate)

    commits = list(inputs)
    shoe = 460 if name == "recycle" else 240
    authored = {
        "A": [(0, "bell", 0), (460, "click", 1), (600, "latch", 2)],
        "B": [(0, "boot", 0), (shoe, "shoe", int(shoe < 460))],
    }
    if rule == "wait":
        for i, line in enumerate(lines[:-1]):
            finish = max(f(at + LENGTH[sound]) for at, sound, _ in authored[line])
            commits[i + 1] = max(commits[i + 1], commits[i] + finish)

    horizon = commits[-1] + f(1400)
    rain = commits[1] if rule == "all" else horizon
    voices = []
    for i, line in enumerate(lines[:-1]):
        edge = commits[i + 1]
        for at, sound, slot in authored[line]:
            onset = commits[i] + f(at)
            natural = onset + f(LENGTH[sound])
            expiry = edge
            if rule == "leave" or (rule == "replace" and lines[i + 1] == "C"):
                expiry = natural
            if rule == "active" and onset >= edge and sound != "latch":
                expiry = natural
            if onset >= edge and sound == "latch":
                if rule == "handles":
                    # The late load no longer has a set of handles to join.
                    expiry = natural
                if rule == "name":
                    current = max(j for j, t in enumerate(commits) if t <= onset)
                    if lines[current] == line:
                        expiry = commits[current + 1]
            stop = max(onset, min(natural, expiry))
            expected = max(onset, min(natural, edge))
            voices.append(Voice(i, sound, slot, onset, natural, stop, expected))

    def cleanup(old, when):
        for live in voices:
            if live.slot != old.slot or not live.start <= when < live.stop:
                continue
            if rule == "slot" or (rule == "visit" and live.owner == old.owner):
                live.stop = when

    # An intentionally unsafe callback is injected in two of the rival rules.
    for v in voices:
        if v.sound == "bell" and v.stop < v.natural:
            cleanup(v, v.stop + f(100))
        if name == "recycle" and v.sound == "boot" and v.stop == v.natural:
            cleanup(v, v.stop + f(40))
    return commits, voices, horizon, rain


def score(case, rule, rate):
    commits, voices, horizon, rain = render(case, rule, rate)
    hold = max(t - press for t, press in zip(commits, case[2]))
    late = sum(max(0, v.stop - v.expected) for v in voices)
    missing = sum(max(0, v.expected - v.stop) for v in voices)
    first = min((v.expected for v in voices if v.stop > v.expected), default="-")
    return late, missing, horizon - rain, hold, first


def timing_rows(rate):
    yield (
        "case",
        "rule",
        "late_frames",
        "lost_frames",
        "rain_lost",
        "max_hold",
        "first_late",
    )
    for case in cases(rate):
        for rule in RULES:
            yield (case[0], rule, *score(case, rule, rate))
