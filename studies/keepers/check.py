"""Check the frozen menu study. Python 3.10+, standard library only."""

import argparse
import csv
import hashlib
import json
import re
import sys
from collections import Counter, defaultdict
from pathlib import Path

BASE = Path(__file__).resolve().parent
SHOW = BASE / "reveal"
GROUPS = ("main", "later", "controls")
ARMS = ("repair", "developer")
STATUS = ("hit", "alarm", "unverified", "abstain")
BOOLEANS = {"open", "visible", "active", "enabled", "focused", "selected", "fired", "handled"}
ROLES = {"panel", "first", "second", "last", "any", "resume", "retry", "quit", "pointer", "input"}
LOCK = "176d416f3eacf6578c869f03e6db468079203c94eb73ec94ec729b600e4b7488"
# In key order, concatenate each ASCII submission ID and its 32-byte response digest.
REPLIES = {
    "main": "33ebeeec41e4ea66bd2236c570b21b2c0832120a5db1f6173503c3cae29e78e7",
    "later": "097f0d02c2bbb19be345de5b01eb00ab6e93ecc756f1d53ee02fe7daad66d7f6",
    "controls": "673afcb16c59de5890d6938fe97d4c72025d6d5c2c2ca31b62dadd8a45fb1744",
}


def require(ok, label):
    if not ok:
        raise ValueError(f"Mismatch in {label}")


def sha(data):
    return hashlib.sha256(data).hexdigest()


def rows(path):
    with path.open(encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f, delimiter="\t"))


def inputs():
    lock = (BASE / "lock.md").read_bytes()
    require(sha(lock) == LOCK, "lock file")
    digests = dict(re.findall(r"^\| (\S.*) \| ([0-9a-f]{64}) \|$", lock.decode(), re.M))
    raw = (SHOW / "key.json").read_bytes()
    salt = bytes.fromhex((SHOW / "salt.hex").read_text().strip())
    require(len(salt) == 32 and sha(salt + raw) == digests.pop("Salt and key"), "key")
    key = json.loads(raw)
    require(key["files"] == digests, "locked handoff")
    for name, expected in digests.items():
        require(sha((BASE / "handoff" / name).read_bytes()) == expected, name)
    plan = (BASE / "before.md").read_bytes()
    pilot = (BASE / "pilot.md").read_bytes()
    require(sha(plan) == key["frozen_plan_sha256"], "plan")
    require(sha(pilot) == key["frozen_pilot_sha256"], "pilot")
    first, second, shared = re.findall(r"^> (.*)$", plan.decode(), re.M)
    require(dict(zip(ARMS, (first, second))) == key["cue_text"], "cues")
    vocab = pilot.decode().split("## Vocabulary for every reader\n")[1].split("Give readers only")[0].strip()
    folder = SHOW / "readers"
    index = folder / "index.tsv"
    require(sha(index.read_bytes()) == key["index"], "reader index")
    people = key["readers"]
    require([(u["pair"], u["arm"]) for u in people] == [(p, a) for p in (1, 2) for a in ARMS], "pairs")
    ids = [u["id"] for u in people]
    require(len(set(ids)) == len(ids), "reader IDs")
    expected_index = sorted((str(u["pair"]), u["id"], u["id"] + ".md") for u in people)
    require([tuple(row.values()) for row in rows(index)] == expected_index, "index mapping")
    for person in people:
        token = person["id"]
        cue = key["cue_text"][person["arm"]]
        text = key["brief_template"].replace("[SUBMISSION ID]", token).replace("[CUE]", cue)
        raw = (folder / (token + ".md")).read_bytes()
        require(raw == text.encode() and sha(raw) == person["sha256"], token)
        require(shared in text and vocab in text and len(cue.split()) == 20, "brief")
    for group in GROUPS:
        folder = BASE / "submissions" / group
        require(sorted(f.stem for f in folder.glob("*.tsv")) == sorted(ids), group)
        payload = b"".join(i.encode() + hashlib.sha256((folder / (i + ".tsv")).read_bytes()).digest()
                           for i in ids)
        require(sha(payload) == REPLIES[group], group + " submissions")
    return key


# Independent line index for the fixed file. Some actions use helpers.
# Two Down inputs share a step. One Show and both Down inputs are inside step bodies.
ACTIONS = {
    "Show the pause panel.": (100, 112, 124, 183, 188, 203, 219, 234, 248, 262, 279, 283),
    "Show the failed-attempt panel.": (136, 152, 168),
    "Hide the pause panel.": (187, 282),
    "Hide the failed-attempt panel.": (171,),
    "Press and release the Select action.": (102,),
    "Send the Up key.": (114, 138, 140, 142, 223, 280),
    "Send the Down key.": (126, 154, 156, 158, 205, 238, 266, 267),
    "Send the Enter key.": (270,),
    "Move the pointer to the first button.": (170, 185),
    "Move the pointer to the second button.": (206, 222, 236),
    "Move the pointer to (0, 0).": (237,),
    "Move the pointer by (+1, +1).": (192,),
    "Trigger a click on the second button directly.": (250,),
}
REQUIREMENTS = {
    "panel visible true": (103,),
    "panel visible false": (253, 273),
    "retry fired true": (252, 272),
    "last selected true": (115, 139, 143, 157),
    "first selected true": (127, 141, 155, 159, 194, 225, 239),
    "first selected false": (190, 207),
    "second selected true": (208,),
    "second selected false": (224,),
    "any selected false": (173, 285),
}


def by_line(mapping):
    index = {i: name for name, lines in mapping.items() for i in lines}
    require(len(index) == sum(map(len, mapping.values())), "unique source lines")
    return index


def inventory(key):
    actions = by_line(ACTIONS)
    checks = by_line(REQUIREMENTS)
    methods = key["methods"]
    starts = [m["start"] for m in methods]
    require(starts == key["method_lines"] and len(starts) == 15, "declarations")
    require([n - 1 for n in starts] == key["test_attributes"], "attributes")
    require(sorted(checks) == key["assertion_lines"] and len(checks) == 22, "assertions")
    require(not key["other_assertion_lines"] and not key["wait_lines"], "other checks")
    actions_without_step = set(ACTIONS["Show the pause panel."]) | {266, 267, 282}
    steps = (set(actions) - actions_without_step) | {70, 217, 264, 289, 290}
    require(sorted(steps) == key["step_lines"] and len(steps) == 32, "steps")
    cases = {g: {} for g in GROUPS}
    cards = {g: rows(BASE / "handoff" / (g + ".tsv")) for g in GROUPS}
    consumed = set()
    skipped = []
    inventory_counts = Counter()
    end = 0
    for method in methods:
        start = method["start"]
        require(end < start < method["end"], "method range")
        end = method["end"]
        # Rebuild each block from the cumulative list of actions preceding the check.
        blocks = defaultdict(list)
        for i in sorted(checks):
            if start < i < end:
                prefix = tuple(sorted(a for a in actions if start < a < i))
                require(prefix, f"action before line {i}")
                blocks[prefix].append(i)
                consumed.update((*prefix, i))
        if not blocks:
            skipped.append(start)
            require(method.get("disposition"), f"exclusion {start}")
        for j, ((prefix, assertions), b) in enumerate(zip(blocks.items(), method["blocks"], strict=True)):
            group = "main" if j == 0 else "later" if j == len(blocks) - 1 else "intermediate"
            inventory_counts[group] += 1
            require(group == b["group"] and list(prefix) == b["action_lines"], f"block {start}")
            approved = {}
            for line, req in zip(assertions, b["assertions"], strict=True):
                role, prop, value = checks[line].split()
                require(req == dict(line=line, role=role, property=prop, approved=value,
                                    foil="true" if value == "false" else "false"), line)
                require((role, prop) not in approved, f"duplicate {line}")
                approved[role, prop] = value
            if group == "intermediate":
                require("card" not in b and b.get("disposition"), "intermediate")
                continue
            case = b["card"]
            card, = [c for c in cards[group] if c["id"] == case]
            require(card["actions"] == " ".join(actions[a] for a in prefix), case)
            cases[group][case] = (start, ",".join(map(str, assertions)), approved)
    require(skipped == [75, 81] and consumed == set(actions) | set(checks), "coverage")
    require(inventory_counts == {"main": 13, "later": 3, "intermediate": 2}, "blocks")
    pilot = (BASE / "pilot.md").read_text(encoding="utf-8").splitlines()
    controls = [s.strip("| ").split(" | ") for s in pilot if s.endswith(("true |", "false |"))]
    for j, (fields, entry) in enumerate(zip(controls, key["calibration"], strict=True), 1):
        actions_text, role, prop, value = fields
        actions_text = actions_text.replace("Open the same menus.", "Open a closable menu and submenu.")
        case = entry["card"]
        card, = [c for c in cards["controls"] if c["id"] == case]
        require(card == dict(id=case, actions=actions_text, role=role, property=prop), case)
        require(entry == dict(card=case, pilot_row=j, role=role, property=prop, approved=value,
                              foil="true" if value == "false" else "false"), case)
        cases["controls"][case] = ("pilot", str(j), {(role, prop): value})
    ids = set()
    for group in GROUPS:
        require([c["id"] for c in cards[group]] == sorted(cases[group]), group)
        require(ids.isdisjoint(cases[group]), "unique cards")
        ids.update(cases[group])
    require(len(cases["controls"]) == 4, "calibration")
    return cases


def source_audit(key):
    """Optional network read. Only this pinned file, as data in memory."""
    from urllib.request import urlopen
    url = ("https://raw.githubusercontent.com/ppy/osu/fbbb469a0f91864804a1bd2b1f39a03b020a8add/"
           "osu.Game.Tests/Visual/Gameplay/TestSceneGameplayMenuOverlay.cs")
    require(key["source"] == url, "source URL")
    with urlopen(url, timeout=25) as response:
        raw = response.read()
    require(sha(raw) == key["sha256"], "source digest")
    source = raw.decode("utf-8-sig")
    clean = re.sub(r'//[^\n]*|/\*.*?\*/|"(?:\\.|[^"\\])*"',
                   lambda m: re.sub(r"[^\n]", " ", m[0]), source, flags=re.S)
    lines = clean.splitlines()
    scans = {
        "method_lines": r"\bpublic\s+void\s+Test\w*\s*\(",
        "test_attributes": r"\[Test\]",
        "assertion_lines": r"\bAddAssert\s*\(",
        "other_assertion_lines": r"\bAssert\.",
        "step_lines": r"\bAddStep\s*\(",
        "wait_lines": r"\bAdd(?:Wait|Until)Step\s*\(",
    }
    for field, pattern in scans.items():
        found = [n for n, s in enumerate(lines, 1) for _ in re.finditer(pattern, s)]
        require(found == key[field], field)
    for method in key["methods"]:
        body = "\n".join(lines[method["start"] - 1:method["end"]]).strip()
        require(body.endswith("}") and body.count("{") == body.count("}"), "method bounds")
    # Independent predicate check for this exact file. No general C# parser is assumed.
    position = {"First": "first", "0": "first", "Last": "last", "1": "second", "All": "any"}
    for i, expected in by_line(REQUIREMENTS).items():
        statement = "\n".join(lines[i - 1:]).split(";", 1)[0]
        words = re.findall(r"\w+", statement)
        if "Visibility" in words:
            triple = "panel visible " + str(words[-1] == "Visible").lower()
        elif "SelectionState" in words:
            place, = [position[w] for w in words if w in position]
            triple = place + " selected " + str(words[-1] == "Selected").lower()
        else:
            require(words[-1] == "triggeredRetryButton", i)
            triple = "retry fired true"
        require(triple == expected, i)


def judge(answers, approved, merge=False, roles=ROLES):
    if len(answers) != 1 or len(answers[0]) != 3:
        return "abstain"
    role, prop, value = answers[0]
    if role not in roles:
        return "abstain"
    if prop in BOOLEANS:
        if value not in ("true", "false"):
            return "abstain"
    elif prop == "count":
        if not re.fullmatch("[0-9]+", value):
            return "abstain"
    elif prop != "value" or value not in roles:
        return "abstain"
    if merge and prop == "focused":
        prop = "selected"
    if (role, prop) not in approved:
        return "unverified"
    return "hit" if approved[role, prop] == value else "alarm"


def evaluate(key, cases, merge=False):
    people = {(u["pair"], u["arm"]): u["id"] for u in key["readers"]}
    counts = defaultdict(Counter)
    issues = defaultdict(list)
    lines = ["group\tpair\tcard\tmethod\tlines\tapproved\trepair\trepair_result\tdeveloper\tdeveloper_result"]
    for group in GROUPS:
        responses = {}
        for reader in people.values():
            path = BASE / "submissions" / group / (reader + ".tsv")
            by_card = defaultdict(list)
            for line in path.read_text(encoding="utf-8").splitlines():
                case, *fields = line.split("\t")
                require(case in cases[group], f"{reader} card ID")
                by_card[case].append(fields)
            responses[reader] = by_card
        for pair in (1, 2):
            for case, (method, refs, approved) in sorted(cases[group].items()):
                choices = " | ".join(f"{r} {p} {v}" for (r, p), v in approved.items())
                row = [group, str(pair), case, str(method), refs, choices]
                for arm in ARMS:
                    reader = people[pair, arm]
                    answers = responses[reader][case]
                    roles = {r for r, _ in approved} if group == "controls" else ROLES
                    if method in (134, 150, 166):
                        roles = roles - {"resume"}
                    result = judge(answers, approved, merge, roles)
                    counts[group, pair, arm][result] += 1
                    if result in ("alarm", "unverified"):
                        issues[result].append((case, group, pair, arm))
                    row.extend((" | ".join(" ".join(a) for a in answers), result))
                lines.append("\t".join(row))
    return counts, issues, "\n".join(lines) + "\n"


def wins(a, b, adverse=False):
    own_alarms = a["alarm"] + (a["unverified"] if adverse else 0)
    other_hits = b["hit"] + (b["unverified"] if adverse else 0)
    return a["hit"] > other_hits and own_alarms <= b["alarm"]


def decision(counts):
    if any(counts["controls", pair, arm]["hit"] != 4 for pair in (1, 2) for arm in ARMS):
        return "none"
    for arm, other in (ARMS, ARMS[::-1]):
        def qualifies(pair):
            mine, rival = [counts["main", pair, a] for a in (arm, other)]
            reversal = wins(counts["later", pair, other], counts["later", pair, arm])
            return wins(mine, rival) and wins(mine, rival, adverse=True) and not reversal
        if all(qualifies(p) for p in (1, 2)):
            return arm
    return "none"


def tests():
    approved = {("first", "selected"): "true", ("second", "selected"): "false"}
    first = ["first", "selected", "true"]
    require(judge([first], approved) == "hit", "first check")
    require(judge([["second", "selected", "false"]], approved) == "hit", "other check")
    require(judge([["first", "selected", "false"]], approved) == "alarm", "contradiction")
    for q in ([], [["pass"]], [first, first], [["first"]], [["first", "selected", "maybe"]]):
        require(judge(q, approved) == "abstain", "abstention")
    require(judge([["first", "focused", "true"]], approved) == "unverified", "distinct concepts")
    require(not wins(Counter(hit=3), Counter(hit=3)), "tie")
    require(not wins(Counter(hit=3, unverified=1), Counter(hit=2), True), "adverse alarm")
    require(not wins(Counter(hit=3), Counter(hit=2, unverified=1), True), "adverse tie")
    c = defaultdict(Counter)
    for pair in (1, 2):
        for arm in ARMS:
            c["controls", pair, arm]["hit"] = 4
        c["main", pair, "repair"]["hit"] = 1
    require(decision(c) == "repair", "positive control")
    c["later", 2, "developer"]["hit"] = 1
    require(decision(c) == "none", "later veto")
    c["later", 2, "developer"]["hit"] = 0
    c["controls", 1, "repair"]["hit"] = 3
    require(decision(c) == "none", "calibration veto")


def report(counts):
    result = ["| Pass | Pair | Cue | Hits | Alarms | Unverified | Abstentions |",
              "| --- | --- | --- | ---: | ---: | ---: | ---: |"]
    for g in GROUPS:
        for pair in (1, 2):
            for arm in ARMS:
                c = counts[g, pair, arm]
                values = " | ".join(str(c[k]) for k in STATUS)
                result.append(f"| {g.title()} | {pair} | {arm.title()} | {values} |")
    return "\n".join(result)


def check_details(tsv):
    rows_ = list(csv.DictReader(tsv.splitlines(), delimiter="\t"))
    main = [r for r in rows_ if r["group"] == "main"]
    selection = [r for r in main if " selected " in r["approved"]]
    require(len(selection) == 20, "selection cases across pairs")
    expected = {("1", "repair"): 10, ("1", "developer"): 10,
                ("2", "repair"): 10, ("2", "developer"): 0}
    observed = Counter((r["pair"], a) for r in selection for a in ARMS if " focused " in r[a])
    require(observed == Counter(expected), "focus choices")
    effects = [r for r in main if " fired " in r["approved"]]
    require(len(effects) == 4 and all(r["developer"] == "retry fired true" for r in effects),
            "developer side effect")
    require(sorted(r["repair"] for r in effects) == ["any fired true", "pass", "pass", "second fired true"],
            "repair side effect")
    select = [r for r in main if r["card"] == "d7f48d1e"]
    require([r["developer"] for r in select] == ["panel open true"] * 2, "logical opening")
    require([r["repair"] for r in select] == ["any fired true", "panel visible true"], "visibility")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source", action="store_true", help="Also read the pinned source over HTTPS.")
    parser.add_argument("--table", action="store_true", help="Print the paired TSV to stdout.")
    args = parser.parse_args()
    tests()
    key = inputs()
    cases = inventory(key)
    if args.source:
        source_audit(key)
    counts, issues, tsv = evaluate(key, cases)
    if args.table:
        sys.stdout.buffer.write(tsv.encode())
        return
    check_details(tsv)
    require((BASE / "scores.tsv").read_bytes() == tsv.encode(), "score table")
    require(report(counts) in (BASE / "README.md").read_text(encoding="utf-8"), "published counts")
    require(not issues["alarm"], "actual alarms")
    require(min(issues["unverified"])[0] == "a88c4438", "first unresolved card")
    require(min(i for i, g, *_ in issues["unverified"] if g == "main") == "c08df14e", "main example")
    require(decision(counts) == "none", "decision")
    print(report(counts))
    print("Adverse main results in hits and alarms")
    for pair in (1, 2):
        r = counts["main", pair, "repair"]
        d = counts["main", pair, "developer"]
        require(wins(d, r) and not wins(d, r, True), "adverse comparison")
        print(pair, "repair", r["hit"] + r["unverified"], r["alarm"],
              "developer", d["hit"], d["alarm"] + d["unverified"])
    print("First unresolved card", min(issues["unverified"])[0])
    print("Recommendation", decision(counts))
    merged, extra, _ = evaluate(key, cases, merge=True)
    require(extra["alarm"] == [("ea09535e", "main", 1, "repair")], "diagnostic alarm")
    require([merged["main", p, a]["hit"] for p in (1, 2) for a in ARMS] == [5, 11, 10, 11],
            "diagnostic hits")
    require(decision(merged) == "none", "diagnostic decision")
    print("Post hoc only. Treat every focus answer as selection.")
    print(report(merged))
    print("Checks passed", "including the pinned source" if args.source else "offline")


if __name__ == "__main__":
    main()
