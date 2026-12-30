"""Replay the published Chromium observations offline. No browser or input device."""
import json
from pathlib import Path

if not __debug__:
    raise RuntimeError("Use Python without -O so the evidence checks run.")

here = Path(__file__).resolve().parent
published = here.parents[1] / "docs/ime/index.html"
assert published.read_bytes() == (here / "field.html").read_bytes()
capture = json.loads(Path(__file__).with_name("chromium.json").read_text(encoding="utf-8"))
rows = {(r["mode"], r["id"]): r for r in capture["runs"]}
assert len(rows) == len(capture["runs"]) == 36
assert all(row["mismatches"] == [] for row in rows.values())


def replay(row):
    """Compare the live counters with a separate calculation using edit generations."""
    counts = dict.fromkeys("release latched review buttons attempts down up repeat".split(), 0)
    available = row["id"] != "empty"
    editing = unresolved = False
    generation = 0
    pair = None
    focus = None
    stream = row["events"].split()
    for i, token in enumerate(stream):
        kind = token.rstrip("+-")
        if kind == "focus":
            focus = "Draft"
        elif kind == "blur":
            focus = pair = None
        elif kind == "start":
            assert not editing
            editing = True
            generation += 1
        elif kind == "end":
            assert editing
            editing = False
            unresolved = pair is None or not pair[0] or pair[3]
        elif kind in ("down", "modified"):
            assert focus == "Draft" and pair is None
            pair = (editing or token.endswith("+"), generation, unresolved, kind == "modified")
            counts["down"] += 1
        elif kind == "again":
            assert pair
            counts["repeat"] += 1
        elif kind == "up":
            counts["up"] += 1
            if pair and not pair[3] and not editing and token == "up-" and available:
                counts["release"] += 1
                was_edit, previous, needed_review, _ = pair
                if not was_edit and previous == generation:
                    counts["latched"] += 1
                    counts["review"] += int(not needed_review)
            pair = None
        elif kind == "button":
            assert not editing and available and focus is None
            focus = "Try Send"
            unresolved = False
            counts["buttons"] += 1
        elif kind == "update":
            assert editing and stream[i + 1:i + 3] == ["before+", "input+"]
        else:
            assert token in {"before+", "before-", "input+", "input-"}
    assert not editing and pair is None
    counts["attempts"] = counts["review"] + counts["buttons"]
    assert row["ui"] == dict(counts=counts, focus=focus, mode="Idle", review=unresolved), row["id"]
    return tuple(counts[k] for k in ["release", "latched", "review", "attempts"])


controls = dict(empty="DU", plain="DU", insert="FDU", cancel="12XDU", repeat="12DFDU",
                blur="DBU", orphan="U", button="12FDUTP", modified="12MFU")
controls.update({"late-edit": "D12FU", "new-key": "12DFUDU", "early-up": "12DUF",
                 "plain-repeat": "DDU"})
for lang in ("ko", "ja", "zh"):
    controls[lang + "-down"] = "12DFU"
    controls[lang + "-end"] = "12FDU"
scores = {}
for name, script in controls.items():
    row = rows["field", name]
    assert row["steps"] == script
    assert row["events"].split().count("start") == int("1" in script)
    scores[name] = replay(row)

for lang in ("ko", "ja", "zh"):
    assert scores[lang + "-down"] == (1, 0, 0, 0)
    assert scores[lang + "-end"] == (1, 1, 0, 0)
    for suffix in ("-down", "-end"):
        assert rows["field", lang + suffix]["events"] == rows["field", "ja" + suffix]["events"]
assert scores["cancel"] == (1, 1, 0, 0)
assert scores["repeat"] == scores["late-edit"] == (1, 0, 0, 0)
assert scores["new-key"] == (2, 1, 1, 1)
assert scores["button"] == (1, 1, 0, 1)
assert scores["plain-repeat"] == scores["insert"] == scores["plain"] == (1, 1, 1, 1)
assert all(scores[name] == (0, 0, 0, 0) for name in ("empty", "blur", "orphan", "early-up", "modified"))


def key_and_edit(seq):
    return [t for t in seq if t not in ("before-", "click", "blocked") and not t.startswith("submit.")]


forms = {"plain": ("DU", "prefix"), "down": ("12DFU", "preview"),
         "end": ("12FDU", "final"), "held": ("12DDFU", "preview")}
for name, (steps, phase) in forms.items():
    reference = rows["default", name]["events"].split()
    assert reference[-1] == "up-"
    active = phase == "preview"
    assert ("down+" if active else "down-") in reference
    if active:
        assert reference.index("down+") < reference.index("end")
    if phase == "final":
        assert reference.index("end") < reference.index("down-")
    for mode in ("default", "block-idle", "cdp-raw", "cdp-bare", "cdp-text"):
        if name == "held" and mode.startswith("cdp"):
            continue
        row = rows[mode, name]
        assert row["steps"] == steps
        events = row["events"].split()
        block = mode == "block-idle" and not active
        clicks = 0 if block or mode in ("cdp-raw", "cdp-bare") else steps.count("D")
        assert events.count("blocked") == int(block)
        assert events.count("click") == events.count("before-") == clicks
        submits = [i for i, token in enumerate(events) if token.startswith("submit.")]
        assert len(submits) == clicks
        for i in submits:
            assert events[i-2:i+1] == ["before-", "click", "submit." + phase]
            assert i < events.index("up-")
            if active:
                assert i < events.index("end")
        if name != "held":
            field = rows["field", "plain" if name == "plain" else "ja-" + name]
            assert key_and_edit(events) == key_and_edit(field["events"].split())
        if mode == "cdp-text":
            assert events == reference

print("Replayed 19 fields and 17 forms from Chromium", capture["meta"]["chromium"])
print("Matched direct keyDown controls, 0 submits without text and 3 with a carriage return.")
