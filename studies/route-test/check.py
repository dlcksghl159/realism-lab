"""Check the saved reading study and local, synthetic message traces with Python 3.10+."""

import argparse
import sys
from collections import Counter, defaultdict
from dataclasses import replace
from hashlib import sha256
from math import comb
from xml.etree import ElementTree

if __name__ == "__main__":
    sys.dont_write_bytecode = True

import chat
import routes as r
from chat import BASE, WORD, Chat, Event, events, play
from routes import need

# Normalized UTF-8. This can detect edits to an input, not prove its date.
RECORDS = (
    "scope.md plan.md manuals.tsv locked.md primary.tsv extension.tsv index.tsv "
    "stress.md rest.tsv reports.md probe-plan.md replay-plan.md"
).split()
DIGEST = "40e0be7ba1ce5f7720fab2754d7cd92080c9e705bfe0fe54587e53d27fa776be"


def check_lists():
    need(
        sha256("".join(r.read(x) for x in RECORDS).encode()).hexdigest() == DIGEST,
        "Changed study record",
    )
    p, e, o = r.cases()
    need((len(p), len(e), len(o)) == (18, 13, 13), "Report counts")
    need(sum(bool(row.direct) for row in p) == 2, "Extension trigger")
    need(r.selections() == [["ACH"], ["BEF"]], "Fixed lists")
    need(r.comparisons(p, e, o) == r.read("comparisons.tsv"), "Change of reading or tied menus")
    need(
        r.selections(3, "pages") == [["ACD", "ACG", "ACH", "ACK", "ACL"], ["BEF"]], "No weak votes"
    )
    need(r.score(o, "ACD") == r.score(o, "BEF") == (1, 1), "Two different skipped matches")
    need(r.uniform(p) == {0: 120, 1: 90, 2: 10}, "All primary triples")
    need(r.uniform(e) == {0: 56, 1: 84, 2: 69, 3: 11}, "All extension triples")
    need(r.fitted(p + e) == ["BCJ"] and r.score(o, "BCJ") == (0, 0), "Centered fit")
    no_ddnet = r.fitted([x for x in p + e if x.project != "ddnet"])
    need(Counter(r.score(o, s)[0] for s in no_ddnet) == {0: 8, 1: 3}, "Fit without DDNet")

    def points(rows):
        return tuple(r.score(rows, s)[0] for s in ("ACH", "BEF", "FGJ", "BCJ"))

    need(points(p) == (0, 1, 1, 2) and points(e) == (2, 2, 1, 3), "Two stages")
    need(points(o) == (0, 1, 1, 0), "Skipped cases")
    need(points([x for x in o if x.number != 17231]) == (0, 0, 0, 0), "Discount the brief title")
    need(points([x for x in p + e if x.route == "lang"]) == (0, 0, 0, 0), "Language route")
    for project, pair in zip(r.PROJECTS, [(2, 2), (2, 3), (0, 1), (2, 3)]):
        need(points([x for x in p + e if x.project != project])[:2] == pair, project)

    # Independent count by drawing among two keyboard-only, one game-only and seven
    # neutral reports. The language choice multiplies every cell by the same number.
    expected = Counter()
    for k in range(3):
        for g in range(2):
            expected[k - g] += comb(2, k) * comb(1, g) * comb(7, 6 - k - g) * comb(15, 6)
    need(r.margin(e + o) == expected and sum(expected.values()) == 1051050, "All splits")
    need(r.margin(p + e + o) == {i + 1: n for i, n in expected.items()}, "With primary")
    need(
        r.replay(p + e + o)
        == {"ACH": {"within": 124, "above": 50, "below": 36}, "BEF": {"within": 133, "above": 77}},
        "Fitting to the selected issues",
    )
    need(
        r.replay(p + e + o, "field")
        == {"ACH": {"within": 130, "above": 80}, "BEF": {"within": 83, "above": 127}},
        "Named field",
    )
    print("Reports covered by game / keyboard checks")
    print("Primary 0 / 1, extension 2 / 2, skipped 0 / 1")
    print("Extension splits by keyboard lead", sorted(expected.items()))


def errors(policy, limit=0, tagged=False):
    premature = deferred = extra = 0
    for trace, wants_send in chat.trials(tagged):
        session = Chat(BASE, policy, limit)
        for i, event in enumerate(trace):
            session.feed(event)
            if i < 2:
                need(
                    session.draft == BASE and session.display == chat.VIEWS[i], "Temporary display"
                )
            if event.tick >= 3:
                need(
                    session.display == session.draft == WORD and not session.pending, "Stable word"
                )
            if i < len(trace) - 1:
                need(not session.outbox, "Unexpected early dispatch")
        need(session.outbox in ([], [WORD]), "Payload")
        premature += bool(session.outbox) and not wants_send
        if wants_send and not session.outbox:
            if policy == "review":
                need(session.hint == "Use Send to post", "Explain the deferral")
            deferred += 1
            session.feed(Event(trace[-1].tick + 1, "activate"))
            extra += 1
        if wants_send:
            session.feed(Event(trace[-1].tick + 2, "activate"))
            need(session.outbox == [WORD] and not session.hint, "Send exactly once")
    return premature, deferred, extra


def check_grid():
    for gap in chat.GAPS:
        for delay in chat.DELAYS:
            need(events("end first", gap, delay) == events("fresh", gap, delay), "Equal pair")
            need(
                events("end first", gap, delay, True) != events("fresh", gap, delay, True),
                "Distinct with handled tag",
            )
    for tagged in (False, True):
        groups = defaultdict(Counter)
        for trace, intent in chat.trials(tagged):
            need(list(trace) == sorted(trace, key=lambda e: e.tick), "Non-monotone ticks")
            groups[trace][intent] += 1
        unavoidable = sum(min(c[False], c[True]) for c in groups.values())
        need((len(groups), unavoidable) == ((30, 0) if tagged else (20, 10)), "Collision bound")

    print("Rule       premature  deferred  extra activations")

    def check(name, expected, policy, limit=0, tagged=False):
        early, late, steps = errors(policy, limit, tagged)
        need((early, late) == expected and steps == late, name)
        print(f"{name:10} {early:9d} {late:9d} {steps:18d}")

    check("release", (20, 0), "release")
    check("latch", (10, 0), "latch")
    for limit in range(9):
        blocked = 2 * sum(g <= limit for g in (0, 1, 2, 4, 8))
        check(f"timer {limit}", (10 - blocked, blocked), "timer", limit)
    check("review", (0, 10), "review")
    check("tagged", (0, 0), "review", tagged=True)


def check_controls():
    late = events("end first", 9, 1)
    need(play(late, "timer", 8).outbox == [WORD] and not play(late).outbox, "Longer gap")
    # An adapter misclassifies a default button click as a separate human action.
    early = events("end first", 0, 1)
    implicit = [*early[:-1], Event(3, "activate"), early[-1]]
    need(not play(early).outbox and play(implicit).outbox == [WORD], "Default action bypass")
    for case, wrong in [("end first", False), ("fresh", True)]:
        trace = events(case, 1, 1, True)
        broken = [replace(e, handled=wrong) if e.kind == "down" else e for e in trace]
        need(bool(play(broken).outbox) == (case == "end first"), "Mislabelled down")

    paired = events("key first", 0, 1)
    following = (*paired, Event(4, "down"), Event(5, "up"))
    need(play(following).outbox == [WORD], "Fresh Enter at the previous release tick")
    need(not play([Event(0, "up")]).outbox, "Missing down")
    lost = play([e for e in paired if e.kind != "down"])
    need(not lost.outbox and lost.display == WORD, "Missing conversion key")
    need(not play([Event(0, "down"), Event(1, "up", handled=True)]).outbox, "Consumed up")
    missing = play(paired[:-1])
    need(not missing.outbox, "Missing up")
    missing.feed(Event(6, "activate"))
    need(missing.outbox == [WORD], "Independent Send after loss")

    first = play([*paired[:2], Event(2, "activate"), Event(3, "settle", BASE)])
    need(first.draft == first.display == BASE and not first.outbox, "Cancel to base")
    first.feed(Event(4, "plain", BASE + "x"))
    first.feed(Event(5, "activate"))
    need(first.outbox == [BASE + "x"], "Letter after cancellation")
    second = play([*paired, Event(5, "plain", WORD + "x"), Event(6, "activate")])
    need(second.outbox == [WORD + "x"], "Letter after conversion")
    # Exploratory control. Keep an ordinary edit in the same tick as a settled word.
    batch = [*paired[:4], Event(3, "plain", WORD + "x"), paired[-1], Event(5, "activate")]
    need(play(batch).outbox == [WORD + "x"], "Same-tick letter")
    first_value_only, seen = [], set()
    for event in batch:
        if event.kind in ("settle", "plain"):
            if event.tick in seen:
                continue
            seen.add(event.tick)
        first_value_only.append(event)
    need(play(first_value_only).outbox == [WORD], "Lossy one-value-per-tick adapter")
    old = play([*paired[:3], Event(2, "leave"), *paired[3:], Event(6, "activate")])
    need(not old.outbox and old.draft == BASE and old.closed, "Old session")
    need(play([Event(1, "down"), Event(2, "up")]).outbox == [BASE], "Ordinary field")


def check_picture():
    root = ElementTree.parse(r.HERE / "enter.svg")
    for row, case in zip("abc", chat.CASES):
        labels = []
        for e in events(case, 0, 1)[2:]:
            key = e.kind.capitalize() + (" active" if e.composing else " idle")
            labels.append("Word ready" if e.kind == "settle" else key)
        labels.append("Send" if case == "fresh" else "Keep")
        shown = root.findall(f".//*[@id='{row}']//{{*}}text")
        need([t.text for t in shown[1:]] == labels, "Figure row " + row)


def inspect(gap):
    for case in chat.CASES:
        trace = events(case, gap, 1)
        print(case, "goal", "send" if case == "fresh" else "keep")
        for e in trace[2:]:
            print(f"  tick {e.tick} {e.kind} composing={e.composing}")
        for policy in ("release", "latch", "timer", "review"):
            print(" ", policy, "send" if play(trace, policy, 8).outbox else "keep")
        print("  tagged", "send" if play(events(case, gap, 1, True)).outbox else "keep")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--gap", type=int, help="also show one gap, using a timer limit of eight")
    args = parser.parse_args()
    if args.gap is not None and args.gap < 0:
        parser.error("Use a non-negative tick gap")
    check_lists()
    check_grid()
    check_controls()
    check_picture()
    print("OK. Saved judgments, all tied choices, synthetic cases and diagram agree.")
    if args.gap is not None:
        inspect(args.gap)
