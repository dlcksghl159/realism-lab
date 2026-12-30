"""Offline replay. No network, media, third-party packages or writes."""
from collections import Counter
from csv import DictReader
from dataclasses import replace
from functools import lru_cache
from itertools import product
from pathlib import Path
import sys

sys.dont_write_bytecode = True
from depot import Case, LABELS, METHODS, Search, START, World

ROOT = Path(__file__).resolve().parent


def raw_steps(search, state):
    """Every allowed single command. Only the directional sensor uses heading."""
    x, h, k = state
    yield "?", (x, h, (k + 1) % search.slots[x, h])
    for move, dx in (("w", -1), ("e", 1)):
        if abs(x + dx) <= search.case.walk:
            yield move, (x + dx, h, 0)
    if (x, 1) in search.slots:
        yield "L", (x, (h - 1) % 4, 0)
        yield "R", (x, (h + 1) % 4, 0)


def possible(search, limit):
    """Independent lower bound by bounded search one command at a time."""
    @lru_cache(None)
    def can(belief, state, left):
        if left < abs(state[0]):
            return False
        if search.known(belief):
            return True
        if left == abs(state[0]):
            return False
        for cmd, after in raw_steps(search, state):
            if cmd == "?":
                branches = [s & belief for s in search.parts[state].values() if s & belief]
                if after == state and len(branches) == 1:
                    continue
            else:
                branches = [belief]
            if all(can(subset, after, left - 1) for subset in branches):
                return True
        return False

    return can(search.initial, START, limit)


def verify_scripts(search, scripts):
    choices = {}
    for i, commands in enumerate(scripts):
        state = START
        heard = ()
        count = 0
        for action in commands:
            assert choices.setdefault(heard, action) == action
            after = dict(raw_steps(search, state))[action]
            if action == "?":
                word = search.words[state][i]
                heard += (",".join(word) or "empty",)
                count += len(word)
            else:
                heard += (action,)
            state = after
        assert state[0] == 0
        answer = getattr(search.worlds[i], search.case.goal)
        assert choices.setdefault(heard, answer) == answer
        yield count, " ".join(heard)


def table(rows):
    return "".join("\t".join(map(str, row)) + "\n" for row in rows)


def flat():
    for radius, steps, method, goal in product((5, 4), range(4), METHODS, ("mail", "service")):
        yield Case(method, radius, steps, goal)


def stacked():
    for steps in (0, 1):
        for method, levels in product(METHODS, (False, True)):
            yield Case(method, 5, steps, stacked=True, levels=levels)
        yield Case("ground", 5, steps, stacked=True)


def sensitivity():
    for case in stacked():
        if case.walk:
            yield replace(case, distance="report")
            yield replace(case, distance="order")


def run(cases):
    totals = [["case", "worlds", "worst", "asks", "turns", "steps", "signs", "example", "script",
               "indistinguishable_with"]]
    traces = [["case", "world", "answer", "commands", "heard_and_moved"]]
    pairs = [["case", "worlds", "x", "heading", "request", "same_response"]]
    exposure = [["case", "lower_signs_min", "lower_signs_max", "upper_signs_min", "upper_signs_max"]]
    for case in cases:
        search = Search(case)
        key = case.name()
        n = len(search.worlds)
        reachable = []
        for i, world in enumerate(search.worlds):
            codes = {token.split(":")[0] for words in search.words.values() for token in words[i]}
            heights = [z for tag, _, _, _, z in world.signs(case.stacked) if tag in codes and tag != "C"]
            reachable.append((heights.count(0), heights.count(4)))
        low, high = zip(*reachable)
        exposure.append([key, min(low), max(low), min(high), max(high)])
        pair = search.witness()
        if pair:
            a, b = (search.worlds[i] for i in pair)
            totals.append([key, n, "impossible", "-", "-", "-", "-", a.code(), "-", b.code()])
            for (x, h, slot), words in search.words.items():
                assert words[pair[0]] == words[pair[1]]
                pairs.append([key, a.code() + "/" + b.code(), x, "NESW"[h], slot + 1,
                              " ".join(words[pair[0]]) or "empty"])
            continue
        optimum, scripts = search.strategy()
        assert not possible(search, optimum - 1), key
        sample = scripts.index(max(scripts, key=len))
        for i, (reports, heard) in enumerate(verify_scripts(search, scripts)):
            world, script = search.worlds[i], scripts[i]
            traces.append([key, world.code(), getattr(world, case.goal), script, heard])
            if i == sample:
                c = Counter(script)
                totals.append([key, n, optimum, c["?"], c["L"] + c["R"], c["w"] + c["e"],
                               reports, world.code(), script, "-"])
    return tuple(map(table, (totals, traces, pairs, exposure)))


def boarding():
    # A separate request points toward the next boarding marker. Mirror the route.
    rows = [["world", "marker_north", "facing", "arrow", "commands"]]
    for world, y in product(Case("nearest", 5, 0).worlds(), (-8, 8)):
        direction = max(range(4), key=lambda h: y * (1, 0, -1, 0)[h])
        assert (direction == 0) == (y > 0)
        rows.append([world.code(), y, "north", "NESW"[direction], 1])
    return table(rows)


def contact():
    rows = [["mail", "reach", "repeat", "steps", "at_fork", "ground_answer", "service_returns",
             "entries", "reported"]]
    for mail, reach, repeat in product(("west", "east", "absent"), (2, 3), (False, True)):
        world = World(mail, LABELS[0])
        x = steps = returns = 0
        live, remembered, found = set(), set(), {}
        entries, messages = [], []

        def arrive():
            nonlocal live, returns
            nearby = set()
            for tag, label, u, y, z in world.signs(False):
                if (x-u)**2 + y*y + z*z <= 4:
                    nearby.add(tag)
                    if tag not in live:
                        event = f"{steps}:{tag}={label}"
                        entries.append(event)
                        if repeat or tag not in remembered:
                            messages.append(event)
                            remembered.add(tag)
                            if tag == "C":
                                returns += int(steps > 0)
                            else:
                                found[tag] = label
            live = nearby

        arrive()
        for direction in (-1, 1):
            for dx in (direction, -direction):
                for _ in range(reach):
                    steps += 1
                    x += dx
                    arrive()
            if "mail" in found.values():
                break
        answer = "unresolved"
        if found.get("A0") == "mail":
            answer = "west"
        elif found.get("B0") == "mail":
            answer = "east"
        elif len(found) == 2:
            answer = "absent"
        assert x == 0 and answer == ("unresolved" if reach == 2 else mail)
        rows.append([mail, reach, int(repeat), steps, x == 0, answer, returns,
                     " ".join(entries), " ".join(messages)])
    return table(rows)


def check(name, data):
    if (ROOT / name).read_text(encoding="utf-8") != data:
        raise SystemExit("Mismatch in " + name)


def references():
    with (ROOT / "queries.tsv").open(encoding="utf-8") as source:
        routes = {row["route"] for row in DictReader(source, delimiter="\t")}
    with (ROOT / "screen.tsv").open(encoding="utf-8") as source:
        rows = list(DictReader(source, delimiter="\t"))
    assert {row["route"] for row in rows} == routes
    prose = "\n".join((ROOT / name).read_text(encoding="utf-8")
                      for name in ("from-guides.md", "evidence.md"))
    for row in rows:
        assert all(row.values()) and row["url"].startswith("https://")
        if row["use"] in ("current", "account", "method", "manual"):
            assert f']({row["url"]})' in prose


if __name__ == "__main__":
    if not __debug__:
        raise SystemExit("Run without -O.")
    references()
    for title, cases in (("flat", flat()), ("stacked", stacked())):
        for suffix, data in zip(("", "-traces", "-pairs", "-coverage"), run(cases), strict=True):
            check(title + suffix + ".tsv", data)
    check("boarding.tsv", boarding())
    check("contact.tsv", contact())
    scores, _, pairs, _ = run(sensitivity())
    check("rounding.tsv", scores)
    check("rounding-pairs.tsv", pairs)
    print("Checked the landing, return cues and upper signs.")
