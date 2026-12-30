"""Rebuild the synthetic cases and check every published table. SPDX-License-Identifier: MIT"""

import sys
from dataclasses import replace
from itertools import combinations, product
from pathlib import Path

sys.dont_write_bytecode = True
from action import Binding, Button, Policy, Report


PADS = (Binding("Numpad7", "7", "Home"), Binding("Numpad0", "0", "Insert"))
DIGIT = Policy("Digit", "name")
EITHER = Policy("Either", "either")
TAGGED = Policy("Either + repeat flag", "either", use_repeat=True)
PRIORITY = Policy("Dedicated first", "priority")
CODE = Policy("Code")
MATCHES = (DIGIT, EITHER, TAGGED, PRIORITY, CODE)
RETURNS = (
    Policy("Clear"),
    Policy("Wait if held at loss", on_return="previous"),
    Policy("Always wait", on_return="all"),
    Policy("Clear + repeat flag", use_repeat=True),
    Policy("State on return", on_return="snapshot"),
)


def require(ok, context):
    if not ok:
        raise ValueError(context)


def table(header, rows):
    def line(row):
        return "| " + " | ".join(map(str, row)) + " |"
    return "\n".join(map(line, [header, ["---"] * len(header), *rows]))


def run(pad, policy, reports):
    """Withhold the fields this policy lacks, even when a fixture knows them."""
    button = Button(pad, policy)
    results = []
    for event in reports:
        if policy.match != "code":
            event = replace(event, code=None)
        if not policy.use_repeat:
            event = replace(event, repeat=None)
        if policy.on_return != "snapshot":
            event = replace(event, held_on_entry=None)
        output = button.feed(event)
        results.append((output, button.held))
    return results


def reports_for(pad, changed, steps):
    down = Report("down", pad.code, pad.primary_name, False)
    up = Report("up", pad.code, pad.primary_name)
    other = pad.navigation
    events = {
        "press": down, "repeat": replace(down, repeat=True),
        "lift": replace(up, name=other) if changed else up,
        "next": down, "last": up,
        "other_down": Report("down", other, other, False),
        "other_up": Report("up", other, other),
    }
    return tuple(events[s] for s in steps)


def target(steps):
    """The authored action depends on intent tokens, independent of report fields."""
    held = False
    expected = []
    for step in steps:
        edge = "-"
        if step in ("press", "next"):
            require(not held, steps)
            edge, held = "start", True
        elif step in ("lift", "last"):
            require(held, steps)
            edge, held = "end", False
        elif step == "repeat":
            require(held, steps)
        expected.append((edge, held))
    require(not held, steps)
    return expected


def examples():
    rows = []
    for case, changed, sequence in (
        ("A", True, "press lift next last"),
        ("B", False, "press other_down other_up repeat lift"),
    ):
        steps = sequence.split()
        events = reports_for(PADS[0], changed, steps)
        outputs = [target(steps)] + [run(PADS[0], p, events) for p in (DIGIT, EITHER, CODE)]
        for i, event in enumerate(events):
            kind = "repeat" if event.repeat else event.kind
            rows.append([f"{case}{i + 1}", f"{event.code} {kind}", event.name,
                         *(out[i][0] for out in outputs)])
    return table(["Step", "Source", "Name", "Wanted", "Digit", "Either", "Code"], rows)


def orders():
    for held in (["press"], ["press", "repeat"]):
        base = held + ["lift", "next", "last"]
        yield base
        # Choose both final positions, so the dedicated down always precedes its up.
        for i, j in combinations(range(len(base) + 2), 2):
            steps = base.copy()
            steps.insert(i, "other_down")
            steps.insert(j, "other_up")
            yield steps


def grid():
    cases = set()
    totals = {p: [0] * 4 for p in MATCHES}
    map_closed = 0
    for pad, changed, steps in product(PADS, (False, True), orders()):
        events = reports_for(pad, changed, steps)
        require(events not in cases, events)
        cases.add(events)
        expected = target(steps)
        # Give the other physical key a job of its own. Its action is independent.
        key = pad.navigation
        require(key is not None, pad)
        map_key = Binding(key, key)
        map_steps = {"other_down": "press", "other_up": "lift"}
        map_expected = target([map_steps.get(s, "idle") for s in steps])
        by_name = run(map_key, Policy("Map by name", "name"), events)
        wrong_end = any(e == "end" and down for (e, _), (_, down) in zip(by_name, map_expected))
        require(wrong_end == (by_name != map_expected), ("unexpected map error", steps))
        require(run(map_key, CODE, events) == map_expected, ("map by code", steps))
        map_closed += wrong_end
        for policy in MATCHES:
            got = run(pad, policy, events)
            flags = (
                got[steps.index("next")][0] != "start",
                any(s == "repeat" and e == "start" for s, (e, _) in zip(steps, got)),
                any(e == "end" and down for (e, _), (_, down) in zip(got, expected)),
                any(held and e == "end" for (_, held), (e, _) in zip(got, expected)),
            )
            require(not got[-1][1], (policy, steps, "stuck at finish"))
            require(any(flags) == (got != expected), (policy, steps, flags, got))
            if policy == TAGGED:
                require([edge == "start" for edge, _ in got] ==
                        [edge == "start" for edge, _ in expected], ("start timing", steps))
            if "other_down" not in steps and not changed:
                require(got == expected, ("negative control", policy, steps))
            totals[policy] = [x + y for x, y in zip(totals[policy], flags)]
    # A separate count by the gaps around the pad actions, for both key pairs.
    require(len(cases) == 4 * (1 + 15 + 1 + 21) == 152, len(cases))
    # For each legal gap where a dedicated up arrives mid-hold, count where
    # the dedicated down could have gone. A repeat splits the first hold in two.
    early = 4 * ((2 + 4) + (2 + 3 + 5))
    overlap = 2 * (2 + 3)  # Dedicated down before changed up, per later up gap.
    require(map_closed == 3 * overlap == 30, map_closed)
    require(totals == {
        DIGIT: [76, 0, 0, 76],
        EITHER: [0, 4 * 2, early, 0],
        TAGGED: [0, 0, early, 0],
        PRIORITY: [2 * overlap, 0, overlap, 3 * overlap],
        CODE: [0, 0, 0, 0],
    }, totals)
    summary = (f"That gives {len(cases)} cases.", f"It ends early in {totals[TAGGED][2]}.",
               f"closes the map early in {map_closed} cases.",
               f"keeps the map correct in all {len(cases)}.")
    results = table(["Rule", "Missed next", "Started on repeat", "Ended early", "Held past up"],
                    [[p.label, *counts] for p, counts in totals.items()])
    return results, summary


def controls():
    for pad in PADS:
        # Two genuine taps, a sustained key, and the dedicated key alone.
        for sequence in ("press lift next last", "press repeat repeat lift", "other_down other_up"):
            steps = sequence.split()
            for policy in MATCHES:
                require(run(pad, policy, reports_for(pad, False, steps)) == target(steps),
                        (pad, policy, sequence))
        # A different experiment. Identity matters on the initial down too.
        steps = ["press", "lift"]
        down, up = reports_for(pad, True, steps)
        changed = (replace(down, name=pad.navigation), up)
        for policy in MATCHES:
            wanted = target(steps) if policy == CODE else [("-", False)] * 2
            require(run(pad, policy, changed) == wanted, (policy, "changed down"))


def focus():
    totals = {p: [0, 0] for p in RETURNS}
    for pad, before in product(PADS, (False, True)):
        down, up = reports_for(pad, False, ["press", "lift"])
        bare = []
        for on_return in (False, True):
            # Hidden transitions during loss can change the physical state in either direction.
            prefix = [down] if before else []
            events = prefix + [
                Report("blur"), Report("focus", held_on_entry=on_return),
                replace(down, repeat=on_return), up, down, up,
            ]
            bare.append([replace(e, repeat=None, held_on_entry=None) for e in events])
            for policy in RETURNS:
                got = run(pad, policy, events)
                expected = [("start", True), ("cancel", False)] if before else [("-", False)]
                require(got[:-4] == expected + [("-", False)], (policy, "focus", got))
                require(got[-2:] == target(["press", "lift"]), (policy, "rearm", got))
                accepted = got[-4][0] == "start"
                pair = target(["press", "lift"]) if accepted else [("-", False)] * 2
                require(got[-4:-2] == pair, (policy, "return pair", got))
                if on_return:
                    totals[policy][1] += accepted
                else:
                    totals[policy][0] += not accepted
                # Duplicate loss and input while unfocused cannot trigger a commit.
                split = len(prefix) + 1
                extra = events[:split] + [Report("blur"), down, up] + events[split:]
                noisy = run(pad, policy, extra)
                require(noisy == got[:split] + [("-", False)] * 3 + got[split:],
                        (policy, "unfocused input", noisy))
        require(bare[0] == bare[1], ("distinguishable return", pad, before))
    require(list(totals.values()) == [[0, 4], [2, 2], [4, 0], [0, 0], [0, 0]], totals)
    return table(["On return", "Fresh starts lost (of 4)", "Repeats started (of 4)"],
                 [[p.label, *counts] for p, counts in totals.items()])


def release_order(pad, pad_first, missing):
    tail = ["lift", "other_up"] if pad_first else ["other_up", "lift"]
    steps = ["press", "other_down", *tail]
    reports = reports_for(pad, True, steps)
    expected = target(steps)
    require(run(pad, CODE, reports) == expected, ("intact", steps))
    visible = list(reports)
    visible[missing] = replace(visible[missing], code=None)
    # Ignoring an unidentifiable up works only when the keypad keeps its code.
    later = reports_for(pad, False, ["next", "last"])
    after = run(pad, CODE, (*visible, *later))
    stranded = steps[missing] == "lift"
    require(after[3][1] == stranded, ("lost code", steps))
    require(after[4][0] == ("-" if stranded else "start"), ("next press", steps))
    require(not after[5][1], ("last release", steps))
    return visible, expected


def impossible(pad, gap, missing):
    # Ask what any live observer can distinguish, independent of the Code rule.
    a, state_a = release_order(pad, True, missing)
    b, state_b = release_order(pad, False, missing)
    require(a != b, "the complete records should identify the order")
    count = 0
    for offset in range(16):
        times = (-2, -1, offset, offset + gap)
        n = sum(t < 16 for t in times)
        same_reports = a[:n] == b[:n]
        different_answers = state_a[n - 1][1] != state_b[n - 1][1]
        count += same_reports and different_answers
    return count


def deadline():
    rows = []
    for gap in (1, 4, 8, 16, 24):
        # Events 2 and 3 are the first and last release in zero-based indexing.
        counts = [[impossible(pad, gap, missing) for missing in (2, 3)] for pad in PADS]
        require(counts == [[min(gap, 16), 0]] * 2, (gap, counts))
        rows.append([gap, *counts[0]])
    return table(["Gap (ms)", "Only last up identified", "Only first up identified"], rows)


def main():
    controls()
    results, summary = grid()
    tables = (examples(), results, focus(), deadline())
    if sys.argv[1:] == ["--tables"]:
        print("\n\n".join(tables))
        return
    require(not sys.argv[1:], "Usage: python -B -S studies/key-up/check.py [--tables]")
    article = Path(__file__).with_name("README.md").read_text(encoding="utf-8")
    for result in tables:
        require(article.count(result) == 1, f"README.md needs this table exactly once:\n{result}")
    for phrase in summary:
        require(phrase in article, f"Check README.md result: {phrase}")
    print("Verified 152 input orders, 8 focus histories, 160 timing pairs under both code losses, "
          "controls and 4 tables.")


if __name__ == "__main__":
    main()
