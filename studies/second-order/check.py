"""Check the switchboard, reported counts and the two drawings without writing."""

import json
import re
from dataclasses import replace
from itertools import product
from pathlib import Path
from xml.etree import ElementTree

from watch import REOPEN, RULES, TOWER, Script, run

HERE = Path(__file__).resolve().parent
SPEEDS = (70, 130, 210)
DELAYS = (0, 16, 48)
EARLY = (-80, -17, -1)
LATE = (0, 1, 17, 80)
SHOWS = (
    ("Lost claim", Script(), "Key"),
    ("Clear channel", Script(free=True), "Key"),
    ("Already back", Script(offset=0), "Key"),
    ("Before repaint", Script(offset=-1), "Latest"),
    ("Fresh visit", Script(reopen="last"), "Tower"),
    ("Light first", Script(reopen="first"), "Tower"),
    ("No second tap", Script(offset=None), "Key"),
)
# Keep a second set of expectations, independent of the simulated desk.
# Correct early wins, wrong early lights, correct late wins, wrong reopen lights.
TOTALS = {
    "Visit":  (27, 0, 72, 0),
    "Key":    (27, 27, 72, 108),
    "Tower":  (27, 0, 72, 54),
    "Latest": (27, 9, 72, 18),
    "Wait":   (0, 0, 72, 0),
}


def require(ok, *details):
    if not ok:
        raise AssertionError(details)


def get(trace, event):
    found = [row for row in trace if row.event == event]
    require(len(found) == 1, event, found)
    return found[0]


def oracle(case, rule):
    """Expected final lamp directly from the input time and chosen order."""
    if case.offset is None:
        return ""
    if case.offset >= 0:
        return "Bell" if case.free else "Reed"
    if rule == "Wait":
        return ""
    if case.free:
        return "Bell"
    new_visit = case.reopen in ("last", "after")
    if rule == "Key":
        return "Bell" if new_visit else "Reed"
    if rule == "Tower" and new_visit:
        return "Bell"
    if rule == "Latest" and case.draw + case.offset >= 0 and not new_visit:
        return "Reed"
    return ""


def exercise(case, rule):
    trace = run(case, rule)
    plain = [row for row in trace if not row.event.startswith("retry ")]
    require(plain == run(case, rule, False), "retry changed history", case, rule)
    for i, row in enumerate(trace):
        if row.event.startswith("retry "):
            require(row == replace(trace[i-1], ms=row.ms, event=row.event),
                    "retry changed state", row)
    panel = "A1" if case.free else "A0"
    drawn = get(trace, "paint A1")
    require(drawn.ms == case.frame and drawn.shown == panel and not drawn.waiting,
            "wrong first correction", case, drawn)
    if case.offset is not None:
        press = get(trace, "tap B")
        waiting = case.offset < 0
        token = "A1" if waiting else panel
        dropped = waiting and rule == "Wait"
        require((press.shown, press.waiting, press.ring, press.beam) ==
                (token, waiting, "" if dropped else TOWER[token], ""),
                "wrong visible target", case, press)
        if waiting:
            require(drawn.ring == ("Bell" if case.free and not dropped else ""),
                    "ring after correction", case, drawn)
        if not dropped:
            commit = get(trace, "decide B")
            receipt = get(trace, "receive B")
            require(commit.ms + case.reply == receipt.ms and commit.beam == "",
                    "early beam", case, commit)
            require(receipt.result == (oracle(case, rule) or "canceled"),
                    "reply to B", case, rule, receipt)
    end = trace[-1]
    lamp = oracle(case, rule)
    expected = "A2" if case.reopen else panel
    require(end.known == end.shown == end.keeper == expected and not end.waiting,
            "unsettled panel", case, end)
    require(end.beam == end.lit == lamp and end.flashes == int(bool(lamp))
            and not end.ring, "wrong settled light", case, rule, end)
    return trace


def measure():
    solo = list(product((True, False), SPEEDS, DELAYS))
    for args in solo:
        case = Script(*args, offset=None)
        rows = [exercise(case, rule) for rule in RULES]
        require(all(row == rows[0] for row in rows), "solo histories differ", case)
    main = [Script(*args) for args in product((True, False), SPEEDS, DELAYS, EARLY + LATE)]
    again = [Script(False, *args) for args in product(SPEEDS, DELAYS, EARLY, REOPEN)]
    totals = {rule: [0, 0, 0, 0] for rule in RULES}
    for case in main + again:
        rows = {rule: exercise(case, rule) for rule in RULES}
        # Keep even the input picture, handoff and correction identical until B.
        def prefix(trace):
            return trace[:trace.index(get(trace, "decide B"))]
        require(prefix(rows["Key"]) == prefix(rows["Visit"]), "earlier leak", case)
        for rule, trace in rows.items():
            final = trace[-1]
            n = totals[rule]
            if case.reopen:
                n[3] += final.flashes
            elif case.offset < 0:
                n[0 if case.free else 1] += final.flashes
            else:
                n[2] += final.flashes
    require(len(solo) == 18 and len(main) == 126 and len(again) == 108, "coverage")
    require({k: tuple(v) for k, v in totals.items()} == TOTALS, totals)
    return totals


def replay():
    """One data set for the local stepper. Never run a second model in JS."""
    deck = []
    for label, case, rival in SHOWS:
        pair = [run(case, rule, False) for rule in ("Visit", rival)]
        frames = []
        for left, right in zip(*pair):
            require((left.ms, left.event) == (right.ms, right.event), "unaligned", label)
            def picture(row):
                return [row.shown, row.waiting, row.ring, row.beam, row.keeper,
                        row.lit, row.result, row.known]
            frames.append([left.ms, left.event, picture(left), picture(right)])
        require(len(frames) == len(pair[0]) == len(pair[1]), label)
        deck.append([label, rival, frames])
    return json.dumps(deck, ensure_ascii=True, separators=(",", ":"))


def graphics():
    svg = (HERE / "harbour.svg").read_text(encoding="utf-8")
    html = (HERE / "index.html").read_text(encoding="utf-8")
    require(svg[svg.index("<defs>"):svg.index("</defs>")+7] in html, "different artwork")
    raw = re.search(r'<script type="application/json" id="deck">(.*?)</script>', html)
    require(raw and raw[1] == replay(), "outdated replay")
    root = ElementTree.fromstring(svg)
    ids = {e.get("id"): e for e in root.iter() if e.get("id")}
    require(len(ids) == sum("id" in e.attrib for e in root.iter()), "duplicate SVG ids")
    for node in root.iter():
        if node.get("href"):
            require(node.get("href").startswith("#") and node.get("href")[1:] in ids,
                    "nonlocal or missing symbol", node.attrib)
    first = run(Script(), "Visit")
    other = run(Script(), "Key")
    for group, sample in (("input", get(first, "tap B")), ("visit", first[-1]), ("key", other[-1])):
        uses = [e.get("href") for e in ids[group].iter() if e.get("href")]
        layers = ["#harbour"]
        if sample.ring:
            layers.append("#ring-" + sample.ring)
        if sample.beam:
            layers.append("#beam-" + sample.beam)
        require(uses == layers, "incorrect lamp in drawing", group, uses)
    marks = [str(get(first, event).ms) + " ms" for event in
             ("open A1", "tap B", "paint A1", "receive B")]
    require(marks == ["0 ms", "156 ms", "236 ms", "376 ms"] and
            all(">" + mark + "<" in svg for mark in marks), "figure timing", marks)


if __name__ == "__main__":
    counts = measure()
    graphics()
    doc = (HERE / "README.md").read_text(encoding="utf-8")
    print("18 solo histories, 126 tap cases, 108 reopen cases per rule")
    print("Rule     kept/27  wrong/27  late/72  stale/108")
    for name, row in counts.items():
        line = "| " + " | ".join([name] + list(map(str, row))) + " |"
        require(line in doc.splitlines(), "README result", line)
        print(f"{name:8}", *(f"{n:8}" for n in row))
    print("Retries, plate and 7 offline comparisons checked.")
