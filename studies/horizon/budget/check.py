"""Check feasibility without requesting a report. Then compare the recorded decisions."""

from csv import DictReader
from math import comb
from pathlib import Path
from sys import path

HERE = Path(__file__).resolve().parent.parent
path.insert(0, str(HERE.parents[1] / "skills" / "realism-lab" / "scripts"))
import assignments


def read(folder, name):
    with (HERE / folder / (name + ".tsv")).open(encoding="utf-8", newline="") as f:
        return list(DictReader(f, delimiter="\t"))


def choices(folder):
    chosen = []
    for item in read(folder, "choices"):
        if item["status"] == "matched":
            unit = item["steam_id"]
            chosen.append((unit, unit, item["primary"], "T", "G"))
    return chosen


def recorded(folder, plan):
    values = {}
    clear = {"InterfaceTextIsLegible", "ControllerGlyphsMatchDeckDevice"}
    warnings = {"InterfaceTextIsNotLegible", "ControllerGlyphsDoNotMatchDeckDevice"}
    for r in read(folder, "reports"):
        for q, field in (("T", "text_token"), ("G", "glyph_token")):
            t = r[field]
            assert t in warnings | clear | {"-"}
            if t != "-":
                values[r["steam_id"], q] = int(t in warnings)
    assert {item[0] for item in plan} >= {k[0] for k in values}
    return values


def compare(folder, slots, best, unknown, outcomes, gaps):
    names = ("case", "group", "choice", "type", "symbols")
    rows = choices(folder)
    assert (len(rows), sum(r[2] == "T" for r in rows)) == slots
    forecast = assignments._review(names, rows, {}, 1, None)
    assert forecast["joint"][1] == best
    scores = recorded(folder, rows)
    assert 2 * len(rows) - len(scores) == unknown
    with_data = assignments._review(names, rows, scores, 0, None)
    assert tuple(c["raw"] for c in with_data["comparisons"]) == outcomes
    paired = [r for r in rows if (r[0], "T") in scores and (r[0], "G") in scores]
    paired_only = assignments._review(names, paired, scores, 1, None)
    assert paired_only["joint"] == (0, 0)
    assert tuple(c["raw"][0] for c in paired_only["comparisons"]) == gaps
    print(folder, "best possible before answers", best, "observed margins", gaps, "bounds", outcomes)


def sequence():
    raw = [row for row in read("kyoto", "choices") if row["status"] == "matched"]
    names = ("case", "group", "choice", "label", "type")
    rows = [(r["steam_id"], r["steam_id"], r["award"], r["label"], r["always_type"]) for r in raw]
    actual = recorded("kyoto", rows)
    calls = read("kyoto", "reports")
    assert len(calls) == 3
    result = []
    for i, grade in enumerate((4, 3, 2, 0)):
        seen = {row["steam_id"] for row in calls[:i]}
        answers = {k: v for k, v in actual.items() if k[0] in seen}
        info = assignments._review(names, rows, answers, 1, 6 - i)
        print(i, "observed", info["joint"], "best possible floor after more calls", info["budget"]["best"])
        assert info["budget"]["best"] == grade
        result.append((*info["joint"], grade))
        if i < 3:
            assert info["budget"]["first"][0] == calls[i]["steam_id"]
        else:
            assert info["joint"] == (-5, 2)
    return result


def design():
    raw = [row for row in read("kyoto", "choices") if row["status"] == "matched"]
    names = ("case", "group", "choice", "label", "type")
    rows = [(r["steam_id"], r["steam_id"], r["award"], r["label"], r["always_type"]) for r in raw]
    assert len(rows) == 13
    count = 0
    for k in range(7):
        info = assignments._review(names, rows, {}, 1, k)
        assert info["joint"] == (-7, 6)
        a = info["budget"]
        assert a["eligible"] == 7 and a["examined"] == comb(7, k)
        assert a["best"] == (-7 if k == 0 else 2 * k - 8)
        count += a["can_settle"] * comb(6, 6 - k)
    assert count == 133
    print("Kyoto, distinct assignments", len(set(tuple(c) for c in list(zip(*rows))[2:])),
          "designs that could settle", count, "of", comb(13, 6))


if __name__ == "__main__":
    from figure import chart

    design()
    assert chart(sequence()) == (HERE / "budget" / "margin.svg").read_text(encoding="utf-8")
    compare("portable", (33, 26), 6, 7, ((-3, 4), (3, 3)), (1, 3))
    compare("preis", (11, 10), 0, 3, ((-1, 1), (1, 2)), (0, 2))
