"""Replay Cloud Pass against stored Chromium observations using the standard library."""
import csv
import json
import math
import re

from model import (COLUMNS, EDGES, HERE, PHASES, TOLERANCE, VIEWS, content, edits,
                   ledger, predictions, rows, samples)


def check(condition, message):
    if not condition:
        raise AssertionError(message)


def replay(batch):
    obs = content(batch)
    raw = obs["rows"]
    order = [f"{run}-{dpr}-{phase}" for run, dpr, phase in samples(batch)]
    check(list(raw) == order, f"{batch} frame list changed")
    check(ledger([batch]) == (HERE / (batch + ".tsv")).read_text(encoding="utf-8"),
          f"{batch} predictions or reference measurements changed")

    trials = {}
    for key, reference, errors, refresh in rows(batch):
        run, scale, phase = key.split("-")
        stroke = reference["caret"]
        check(len(stroke) == 4 and all(math.isfinite(v) for v in stroke), key)
        check(all(math.isfinite(v) for v in errors.values()), key)
        check(stroke[0] == stroke[2] and stroke[1] < stroke[3], key)
        check(reference["visible"] is (phase != "cut"), key + " cursor")
        check(errors["project"] <= TOLERANCE, key + " projected endpoints")
        check(raw[f"{run}-1-{phase}"] == reference, key + " scale control")
        check((errors["backing"] > TOLERANCE) == (scale == "2"), key + " backing units")
        if run == "edge":
            check(refresh and stroke == [496, 342, 496, 400], key + " matched position")
            if phase == "absent":
                check("strip" not in reference and "fits" not in reference, key + " missing list")
            else:
                rect = [414, 409, 578, 453] if phase == "below" else [414, 289, 578, 333]
                check(rect == reference["strip"], key + " strip geometry")
                check(reference["fits"] is (rect[3] <= 432), key + " strip fit")
            continue
        check(set(reference) == {"caret", "visible"}, key + " no strip test here")
        want_refresh = phase != "hold" and (phase != "move" or run == "move")
        check(refresh == want_refresh, key + " update schedule")
        miss = {method for method, error in errors.items() if error > TOLERANCE}
        expected = {"backing"} if scale == "2" else set()
        if phase in ("inside", "scroll", "hold"):
            expected.update(("cached", "end"))
            if batch == "turn":
                expected.add("interpolate")
        if phase == "move" and run == "move":
            expected.add("cached")
        check(miss == expected, f"{batch} {key} unexpected misses {miss ^ expected}")
        trials[key] = errors

    for phase in PHASES:
        still = raw[f"fixed-1-{phase}"]["caret"]
        moved = raw[f"move-1-{phase}"]["caret"]
        delta = [0] * 4 if phase == "start" else [88, -36, 88, -36]
        check(all(abs(a + d - b) < .001 for a, d, b in zip(still, delta, moved)), phase)
    # If the only reported insertion point is the end, projecting that point
    # is indistinguishable from following the end even with perfect geometry.
    projected_end = predictions(batch, "move", 1, "move")["project"]
    inside_end = predictions(batch, "move", 1, "inside")["end"]
    check(projected_end == inside_end and trials["move-1-inside"]["end"] > TOLERANCE,
          "An unavailable insertion boundary should remain unresolved")
    maximum = max(row["project"] for row in trials.values())
    print(batch, obs["chromium"], len(raw), "frames, largest projected error", f"{maximum:.8f}")
    print("  visible trajectory misses", {name: sum(r[name] > TOLERANCE for r in trials.values())
                                          for name in COLUMNS})


def check_artifact():
    html = (HERE / "index.html").read_text(encoding="utf-8")

    def embedded(name):
        pattern = rf'<script id="{name}" type="application/json">(.*?)</script>'
        return json.loads(re.search(pattern, html, re.S).group(1))

    languages = ["en", "ko", "ja", "zh-Hans", "zh-Hant", "es", "pt-BR", "de", "fr"]
    catalog = embedded("words")
    check(list(catalog) == re.findall(r'<option value="([^"]+)"', html) == languages,
          "Language menu and dictionaries must agree")
    for lang, strings in catalog.items():
        check(strings.keys() == catalog["en"].keys(), lang + " keys")
        for key, english in catalog["en"].items():
            entry = strings[key]
            check(type(entry) is type(english), lang + " " + key)
            items = entry if isinstance(entry, list) else [entry]
            check(all(isinstance(item, str) and item.strip() for item in items), lang + " " + key)
            check(not isinstance(entry, list) or len(entry) == len(english), lang + " " + key)
    wanted = [[content(batch)["rows"][f"move-1-{phase}"]["caret"] for phase in PHASES[:-1]]
              for batch in VIEWS]
    wanted.append([content("flat")["rows"][f"edge-1-{phase}"]["caret"] for phase in EDGES])
    check(embedded("reference") == wanted, "Page and reference samples disagree")
    with (HERE / "edits.tsv").open(encoding="utf-8", newline="") as stream:
        stored = list(csv.reader(stream, delimiter="\t"))[1:]
    check(stored == [list(map(str, row)) for row in edits()], "Synthetic editor replay changed")
    check(len(stored) == 12 and [r[1:] for r in stored[:6]] == [r[1:] for r in stored[6:]],
          "Showing the mock list must be independent of the synthetic edit")
    for _, _, action, draft, preview, count in stored:
        check((draft, count) == (("◇山◇", "1") if action == "choose" else ("◇◇", "0")), action)
        check(preview == ("shan" if action in ("compose", "inside") else ""), action)
    print(len(catalog), "editions, 4 synthetic edit paths")


if __name__ == "__main__":
    for view in VIEWS:
        replay(view)
    check_artifact()
