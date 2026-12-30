# SPDX-License-Identifier: MIT
"""Replay a 2D mover, a wall marker and a possible navigation cue. No I/O except checks."""

from fractions import Fraction
from itertools import product
from pathlib import Path
from typing import NamedTuple, Optional
from xml.etree import ElementTree


HERE = Path(__file__).resolve().parent
HZ = 60
PIXELS = Fraction(64, 256)  # pixels per integer position count


class Command(NamedTuple):
    x: int = 0
    y: int = 0
    belt: int = 0
    key: bool = False
    menu: bool = False


COMMANDS = {
    "K": Command(16, key=True), "k": Command(-16, key=True),
    "F": Command(16), "f": Command(-16), "S": Command(16, 1),
    "B": Command(16, belt=-16), "C": Command(belt=16),
    "W": Command(16, belt=-32), "u": Command(1),
    "R": Command(), "M": Command(16, menu=True), "m": Command(menu=True),
}


class Update(NamedTuple):
    command: Command
    start: tuple
    issued: Optional[tuple]
    end: tuple
    refusal: str


def advance(start, command):
    """The wall bounds the center at x <= 0. The keyboard issues indivisible steps."""
    if command.menu:
        return Update(command, start, None, start, "")
    x, y = start
    if command.key:
        # Preflight before sending anything to the mover. Keys use a stationary floor.
        if x + command.x > 0:
            return Update(command, start, None, start, "veto")
    target = (x + command.x + command.belt, y + command.y)
    if target[0] > 0:
        return Update(command, start, target, (0, target[1]), "clip")
    return Update(command, start, target, target, "")


def replay(word, x=0):
    trace = []
    position = (x, 0)
    for letter in word:
        update = advance(position, COMMANDS[letter])
        trace.append(update)
        position = update.end
    return trace


def cues(trace, mode="Combined"):
    """Indices are one-based. The alternatives change one decision each."""
    result = []
    spent = False
    for index, frame in enumerate(trace, 1):
        if frame.command.menu:
            continue
        moved_x = frame.end[0] != frame.start[0]
        pushing = frame.command.x > 0
        if moved_x or (not pushing and mode != "Require separation"):
            spent = False
        if not pushing or spent:
            continue
        proof = bool(frame.refusal)
        if mode == "Solver only":
            proof = frame.refusal == "clip"
        if mode == "Stationary alone":
            proof = True
        stopped = frame.end == frame.start
        if proof and (stopped or mode == "Include slides"):
            result.append(index)
            spent = mode != "Every refusal at rest"
    return result


def check(actual, expected, label):
    if actual != expected:
        raise AssertionError(f"{label} expected {expected!r}, got {actual!r}")


def routes():
    # Each expected event list and endpoint is specified independently.
    cases = [
        ("Keys", -48, "K" * 123 + "k" * 30, [4], (-480, 0)),
        ("Stick", -48, "F" * 123 + "f" * 30, [4], (-480, 0)),
        ("Key retry", 0, "K" * 120 + "RK", [1, 122], (0, 0)),
        ("Stick retry", 0, "F" * 120 + "RF", [1, 122], (0, 0)),
        ("Two presses", 0, "KKKKRKKK", [1, 6], (0, 0)),
        ("Two pushes", 0, "FFFFRFFF", [1, 6], (0, 0)),
        ("Switch input", 0, "KFFRK", [1, 5], (0, 0)),
        ("Pause", 0, "FFmMFFRF", [1, 8], (0, 0)),
        ("Belt", 0, "BBBFBCF", [4, 7], (0, 0)),
        ("Slide", 0, "SSFFSSFRF", [3, 9], (0, 4)),
        ("Partial move", -7, "FFfFF", [2, 5], (0, 0)),
        ("Short gap", -7, "KKRK", [1, 4], (-7, 0)),
        ("Slow approach", -5, "uuuuuuu", [6], (0, 0)),
        ("Carried away", 0, "FWFF", [1, 4], (0, 0)),
    ]
    traces = {}
    rows = []
    for name, x, word, expected, end in cases:
        trace = replay(word, x)
        check(cues(trace), expected, name)
        check(trace[-1].end, end, name)
        check(all(t.end[0] <= 0 for t in trace), True, name)
        traces[name] = trace
        if len(word) <= 10:
            events = ", ".join(map(str, expected))
            rows.append(f"| {name} | {x} | `{word}` | {events} | {end} |")
    keys, stick = traces["Keys"], traces["Stick"]
    check([f.end for f in keys], [f.end for f in stick], "settled route")
    check([f.end[0] for f in stick[:3]], [-32, -16, 0], "approach")
    for trace, reason in [(keys, "veto"), (stick, "clip")]:
        check([f.refusal for f in trace], [""] * 3 + [reason] * 120 + [""] * 30, reason)
        check([f.end for f in trace[3:123]], [(0, 0)] * 120, "hold")
        check([f.end[0] for f in trace[123:]], [-16 * i for i in range(1, 31)], "back")
    check(all(f.issued is None for f in keys[3:123]), True, "no movement order")
    check(all(f.issued == (16, 0) for f in stick[3:123]), True, "attempted endpoint")
    check(cues(keys, "Solver only"), [], "keyboard command never issued")
    check(cues(stick, "Solver only"), [4], "stick clip")
    belt = traces["Belt"][:4]
    check([(f.command.x, f.end) for f in belt], [(16, (0, 0))] * 4, "same observations")
    check([f.refusal for f in belt], ["", "", "", "clip"], "different causes")
    check([f.end[0] for f in traces["Slow approach"]], [-4, -3, -2, -1, 0, 0, 0], "counts")
    check(cues(replay("KF"), "Solver only"), [2], "late report")
    check(cues(replay("FRF")), [1, 3], "short retry")
    check(cues(replay("FRF"), "Require separation"), [1], "missed retry")
    return traces, rows


def wanted(word):
    """At the wall only K and F fully stall by terrain in this six-symbol alphabet."""
    result = []
    first = 1
    for segment in word.split("R"):
        for offset, letter in enumerate(segment):
            if letter in "KF":
                result.append(first + offset)
                break
        first += len(segment) + 1
    return result


def survey():
    modes = ["Solver only", "Stationary alone", "Include slides",
             "Every refusal at rest", "Require separation", "Combined"]
    # Count failing words separately from missing or extra event timestamps.
    totals = {mode: [0, 0, 0] for mode in modes}
    for letters in product("KFSBMR", repeat=5):
        word = "".join(letters)
        trace = replay(word)
        expected = wanted(word)
        for mode in modes:
            actual = cues(trace, mode)
            if mode == "Combined":
                check(actual, expected, word)
            totals[mode][0] += int(actual != expected)
            totals[mode][1] += len(set(expected) - set(actual))
            totals[mode][2] += len(set(actual) - set(expected))
    return [f"| {name} | {bad:,} | {missed:,} | {extra:,} |"
            for name, (bad, missed, extra) in totals.items()]


def marker(trace, t, include_trial):
    """Leftward offset in px at history time t, displayed one update later."""
    if t == len(trace):
        return PIXELS * trace[-1].end[0]
    frame = trace[int(t)]
    a, b = frame.start[0], frame.end[0]
    u = t - int(t)
    if include_trial and frame.issued is not None:
        u *= 2
        if u < 1:
            b = frame.issued[0]
        else:
            a = frame.issued[0]
            u -= 1
    return PIXELS * (a + (b - a) * u)


def display(trace):
    rows = []
    # Endpoints are included whenever a display sample lands on them.
    for rate, phase in [(60, 0), (60, Fraction(1, 2)), (120, 0), (144, 0)]:
        times = [phase + Fraction(i * HZ, rate) for i in range(rate * 5 // 2 + 1)]
        hold = [t for t in times if t <= 120]
        back = [t for t in times if 120 <= t <= 150]
        results = []
        for trial in (True, False):
            marks = [marker(trace, t, trial) for t in hold]
            travel = sum(abs(y - x) for x, y in zip(marks, marks[1:]))
            error = max(abs(marker(trace, t, trial) + 4 * (t - 120)) for t in back)
            results.append((min(marks), max(marks), travel, error))
        check(results[1], (0, 0, 0, 0), f"settled view at {rate} Hz")
        lo, hi, distance, error = results[0]
        rows.append(f"| {rate} | {phase} | {lo} to {hi} | {distance} | {error} |")
    return rows


def figure(traces):
    """Check the plotted half-update vertices and the three symbol rows in the SVG."""
    svg = ElementTree.parse(HERE / "wall.svg")
    keys = traces["Two presses"]
    stick = traces["Two pushes"]
    for name, trial in [("trial", True), ("settled", False)]:
        points = svg.find(f".//*[@id='{name}']").get("points")
        expected = []
        for i in range(17):
            height = marker(stick, Fraction(i, 2), trial)
            expected.append(f"{212 + 39 * i},{150 - 14 * height}")
        check(points.split(), expected, name)
    for name, indices in [
        ("veto", [i for i, f in enumerate(keys, 1) if f.refusal == "veto"]),
        ("clip", [i for i, f in enumerate(stick, 1) if f.refusal == "clip"]),
        ("cue", cues(keys)),
    ]:
        symbols = svg.find(f".//*[@id='{name}']")
        check([int(s.get("x")) for s in symbols], [173 + 78 * i for i in indices], name)


def main():
    traces, examples = routes()
    tables = [examples, survey(), display(traces["Stick"][3:])]
    figure(traces)
    readme = (HERE / "README.md").read_text(encoding="utf-8")
    for rows in tables:
        if "\n".join(rows) not in readme:
            raise AssertionError("README table differs from replay\n" + "\n".join(rows))
    print(f"OK  {len(traces)} routes, {6**5} input sequences, 4 display schedules, SVG and tables")


if __name__ == "__main__":
    main()
