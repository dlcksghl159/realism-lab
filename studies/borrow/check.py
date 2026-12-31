"""Reconstruct assignments, vote pairs and the published decision, offline."""
import argparse
from collections import Counter
from fractions import Fraction
from hashlib import sha256
import re
import unicodedata

from evidence import arrange
from packets import BASE, SLOTS, CELLS, read, selected, table
from readings import checked_key

TAGS = {"b": "Brief", "p": "Guide", "q": "Report"}
LANG = ("ko", "ja")


def record():
    key = checked_key(BASE / "outcomes")
    assert key["plan"] == "587b9ccb63e629d1fbbd2fa070c55d61b5103d89"
    for prefix, hashes in [("", key["inputs"]), ("cards/", key["files"])]:
        for name, digest in hashes.items():
            data = (BASE / (prefix + name)).read_bytes().replace(b"\r\n", b"\n")
            # The second screen was recorded on Windows before Git normalized it.
            if name == "candidates/screen2.tsv":
                data = data.replace(b"\n", b"\r\n")
            assert sha256(data).hexdigest() == digest, name
    pairs = {c["case"]: c for c in key["cases"]}
    screen = table("candidates/screen2.tsv")
    assert len(screen) == 10
    assert {c.get("issue") for c in pairs.values() if c.get("issue")} == {
        int(s["issue"]) for s in screen if s["verdict"] == "agree"}
    assert Counter(c.get("topic") for c in pairs.values()) == {
        "2d": 3, "3d": 3, "gui": 3, None: 2}
    manifest = table("material.tsv")
    assert len(manifest) == 445
    assert sum(r["source"].startswith("skills/") for r in manifest) == 251
    assert sum(bool(re.fullmatch(r"skills/realism-lab/references/[^/]+\.md",
                                 r["source"])) for r in manifest) == 62
    known = read("matches.json")
    assert not known["exclusions"]
    for lang in LANG:
        ids = [q["id"] for q in key["presentations"][lang]]
        assert len(set(ids)) == len(ids) == 11
        assert {q["case"] for q in key["presentations"][lang]} == pairs.keys()
        assert ids == [r["id"] for r in table("query/" + lang + ".tsv")]
        assert list(known["input"][lang]) == ids
        assert all(r["catalog"] == [] for r in known["input"][lang].values())
        for g, route in [("p", "guide"), ("q", "report")]:
            for req, options in known["presentations"][lang+"-"+g].items():
                displays = [p["item"]["display"] for p in options]
                assert len(displays) == len(set(displays)) <= 3
                assert set(displays) == {p["display"] for p in known["input"][lang][req][route]}
                assert all(0 < len(s) <= 600 for s in displays)
        for q, card in zip(key["presentations"][lang], table(f"cards/{lang}.tsv"), strict=True):
            c = pairs[q["case"]]
            brief, *choices = c[lang]
            assert card["request"] == brief and card["id"] == q["id"]
            row, col, order = q["rows"], q["questions"], q["builds"]
            assert all(sorted(s) == [0, 1] for s in (row, col, order))
            assert [card[k] for k in "ABXY"] == [choices[i] for i in row] + [
                choices[i+2] for i in col]
            ref = c["working"]
            alt = [v.copy() for v in ref]
            missing = c.get("control") == "negative"
            if not missing:
                alt[1][0] ^= 1
            assert alt == c["altered"]
            cells = {s: [[ref, alt][b][row[i//2]][col[i%2]] for b in order]
                     for i, s in enumerate(CELLS)}
            assert cells == q["cells"]
            assert [s for s, (m, n) in cells.items() if m != n] == (
                [] if missing else [q["separating"]])
            wanted = ["keep", "investigate"] if not missing else ["insufficient"]*2
            assert q["decisions"] == [wanted[b] for b in order]
    return key, pairs


def grams(text):
    folded = "".join(unicodedata.normalize("NFKC", text).lower().split())
    return set(zip(folded, folded[1:]))


def wording(card, cell):
    query = grams(card["request"])
    overlap = {s: len(grams(card[s]) & query) for s in "ABXY"}
    winners = [s for s in CELLS if all(
        overlap[a] >= max(overlap[x] for x in pool) for a, pool in zip(s, ["AB", "XY"]))]
    return Fraction(int(cell in winners), len(winners))


def credit(key):
    order, _ = arrange(key)
    votes = {}
    for part in ("first", "second"):
        rows = table(f"outcomes/{part}.tsv")
        assert [r["id"] for r in rows] == [i["id"] for i in order]
        for row, entry in zip(rows, order):
            assert row["credit"] in ("yes", "no") and row["reason"]
            for group, req in entry["entries"]:
                votes.setdefault((group, req), []).append(row["credit"])
    return votes


def tally(key, cases):
    passages = selected()
    verdicts = credit(key)
    rows = []
    for name, group in SLOTS.items():
        lang, arm = group.split("-")
        questions = key["presentations"][lang]
        choices = table(f"choices/{name}.tsv")
        judgments = table(f"judgments/{name}-v.tsv")
        for q, card, pick, response in zip(questions, table(f"cards/{lang}.tsv"),
                                            choices, judgments, strict=True):
            req, c = q["id"], cases[q["case"]]
            assert req == pick["id"] == response["id"]
            answer = [response["M"], response["N"]]
            cell = pick["cell"]
            valid = cell in CELLS and set(answer) <= {"keep", "investigate", "insufficient"}
            separated = valid and cell == q["separating"]
            use = separated and answer == q["decisions"]
            source = passages.get(group, {}).get(req)
            votes = verdicts.get((group, req), [])
            assert len(votes) == (2 if source else 0)
            supported = votes == ["yes", "yes"]
            no_signal = c.get("control") == "negative"
            i = q["builds"].index(0)
            label = c.get("control", "main")
            key_cell = q["separating"] or "-"
            canonical = "-" if not valid else (
                str(q["rows"]["AB".index(cell[0])]) + str(q["questions"]["XY".index(cell[1])]))
            observed = "".join(map(str, q["cells"].get(cell, []))) or "-"
            location = "-" if not source else (
                source["path"]+"#L"+str(source["first"])+"-L"+str(source["last"]))
            rows.append(dict(
                issue=c.get("issue", label), topic=c.get("topic", "control"),
                lang=lang, arm=TAGS[arm], request=req, reader=name,
                cell=cell, canonical=canonical, target=key_cell, readings=observed,
                M=answer[0], N=answer[1], separate=int(separated), use=int(use),
                alarm=int(not no_signal and answer[i] == "investigate"),
                insufficient=answer.count("insufficient"), invalid=int(not valid),
                equal_guess=int(valid and not separated and set(answer) != {"insufficient"}),
                sound=int(no_signal and valid and answer == q["decisions"]),
                path=location, both="/".join(votes) or "-", support=int(supported),
                joint=int(supported and use), words=str(wording(card, key_cell))))
    return sorted(rows, key=lambda row: (str(row["issue"]), row["lang"], row["arm"]))


def compare(rows):
    main = [r for r in rows if r["topic"] != "control"]
    assert len(main) == 54
    valid = not any(r["invalid"] for r in rows)
    positive = [r["use"] for r in rows if r["issue"] == "positive"]
    negative = [r["sound"] for r in rows if r["issue"] == "negative"]
    print("Controls", sum(positive), "label,", sum(negative), "quiet decision")
    recommendations = {a: valid and sum(positive) == sum(negative) == 6
                       for a in ("Guide", "Report")}
    for lang in LANG:
        slices = {arm: {r["issue"]: r for r in main if (r["lang"], r["arm"]) == (lang, arm)}
                  for arm in TAGS.values()}
        base = slices["Brief"]
        for arm, sample in slices.items():
            assert sample.keys() == base.keys() and len(sample) == 9
            counts = Counter(r["both"] for r in sample.values())
            print(lang, arm, counts, "uses", sum(r["use"] for r in sample.values()))
        print("fixed", [sum(r["target"] == c for r in base.values()) for c in CELLS],
              "wording", sum(Fraction(r["words"]) for r in base.values()))
        for a, b in (("Report", "Guide"), ("Report", "Brief"),
                     ("Guide", "Report"), ("Guide", "Brief")):
            left, right = slices[a], slices[b]
            def difference(field):
                return sum(left[k][field] - right[k][field] for k in base)
            margin = difference("use")
            per_item = {k: left[k]["use"] - right[k]["use"] for k in base}
            counts = Counter(per_item.values())
            held = min(margin - v for v in per_item.values())
            topics = {left[k]["topic"] for k, d in per_item.items()
                      if d > 0 and left[k]["support"]}
            print(a, b, counts[1], counts[-1], counts[0], "leave one out", held)
            if margin < 2 or difference("alarm") > 0 or held <= 0:
                recommendations[a] = False
            if b != "Brief" and (len(topics) < 2 or difference("joint") < 2):
                recommendations[a] = False
        assert not any(slices["Report"][k]["joint"] and not slices["Guide"][k]["use"]
                       for k in base)
    print("Try an addition", recommendations)
    return recommendations


def save(rows):
    return "\n".join("\t".join(map(str, row)) for row in
                     [list(rows[0]), *[r.values() for r in rows]]) + "\n"


def check():
    key, pairs = record()
    rows = tally(key, pairs)
    assert compare(rows) == {"Guide": False, "Report": False}
    assert save(rows) == (BASE / "outcomes/score.tsv").read_text(encoding="utf8")
    assert not any(r["alarm"] or r["equal_guess"] or r["invalid"] for r in rows)
    assert sum(r["insufficient"] for r in rows) == 12
    assert sum(r["use"] for r in rows) == sum(r["separate"] for r in rows) == 60
    assert not any(r["support"] for r in rows)
    assert len({(r["issue"], r["canonical"]) for r in rows
                if r["topic"] != "control"}) == 9
    assert Counter(r["both"] for r in rows) == {"-": 51, "no/no": 12, "no/yes": 3}
    assert {r["issue"] for r in rows if r["both"] == "no/yes"} == {101857, "negative"}
    assert len(table("candidates/order.tsv")) == 219
    for lang in LANG:
        assert len([r for r in rows if r["lang"] == lang]) == 33
    print("Borrow passed with 66 choices and 15 evidence pairs")


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--write", action="store_true", help="record the initial score table once")
    if cli.parse_args().write:
        result = save(tally(*record()))
        with (BASE / "outcomes/score.tsv").open("x", encoding="utf8", newline="\n") as f:
            f.write(result)
    check()
