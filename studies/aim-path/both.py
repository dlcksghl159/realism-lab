"""Offline verification of the calibration, held-out aggregates and illustration."""
from __future__ import annotations

import csv
from fractions import Fraction as F
import hashlib
import io
from pathlib import Path
import subprocess
import sys
from xml.etree import ElementTree as ET

import lanterns

HERE = Path(__file__).resolve().parent
DIGEST = {
    "scores": "cbcfd8dcf541b4bb26f93f22da34a0922881a883bb1449069de1f031100aad11",
    "visits": "3572fe71b48817bb7b725a21667bcc7cf2a7ab5f2f239b8e30ae3bdb207effb1",
    "timing": "1b14b422650425ebb151367fef0b3bfb78df36eec884078ed9d2d11316150cbd",
    "people": "e0480a4cb7c54c52f062f72dba9588baac5aabc1ac3b7c2c4e430818851eac11",
    "sensitivity": "666f5922b39504fd40a20fe56215189835e8b3108a9dda6b68298e5167868349",
    "layouts": "2bbda186daf89063813c33ec7c05be6c7f02e41d6fd52cf551148af827bc339b",
}
RULES = ("entry", "scatter", "short", "slowing")


def rows(name):
    text = (HERE / (name + ".tsv")).read_text(encoding="utf-8")
    assert hashlib.sha256(text.encode()).hexdigest() == DIGEST[name], name
    return list(csv.DictReader(io.StringIO(text), delimiter="\t"))


def close(value, actual, tolerance=0.00000051):
    assert abs(float(value) - float(actual)) < tolerance, (value, actual)


def percent(row, numerator, denominator, key):
    q = F(100*int(row[numerator]), int(denominator))
    close(q, row[key])
    return q


def numbers(row, keys):
    return sum(int(row[k]) for k in keys.split())


def panel():
    visits = {r["group"]: r for r in rows("visits")}
    scores, timing, people = [{(r["group"], r["rule"]): r for r in rows(name)}
                              for name in ("scores", "timing", "people")]
    assert len(visits) == 21 and len(scores) == len(timing) == len(people) == 84
    for name, v in visits.items():
        n, d = int(v["scheduled"]), int(v["decoy_copies"])
        assert numbers(v, "goal_absent goal_started clean shallow excursions") == int(v["valid"]) == n
        assert numbers(v, "decoy_absent decoy_started decoy_entries") == d
        assert numbers(v, "through back graze") == int(v["measured"])
        assert numbers(v, "measured unobserved_exit decoy_skipped") == int(v["decoy_entries"])
        assert d == (n if name.startswith("side_") else n*2)
        deltas = {}
        for rule in RULES:
            s, t, m = scores[name, rule], timing[name, rule], people[name, rule]
            assert numbers(s, "caught missed") == int(v["excursions"])
            assert numbers(t, "moves1 moves2 moves3 moves4 moves5plus") == int(s["caught"])
            assert int(t["exit_next_sample"]) <= int(t["moves1"])
            assert int(t["goal_flags"]) == numbers(s, "caught clean_flags") + int(t["shallow_flags"])
            assert numbers(t, "through_flags back_flags graze_flags unobserved_flags") == int(s["alarms"])
            assert s["alarms"] == t["decoy_flags"]
            assert 0 <= int(t["goal_no_motion"]) <= int(s["clean_flags"])
            assert 0 <= int(t["decoy_no_motion"]) <= int(t["unobserved_flags"])
            percent(t, "goal_flags", n, "per100_goals")
            percent(t, "decoy_flags", d, "per100_copies")
            close(int(t["moving_sum"])/int(s["caught"]), t["mean_moves"])
            h = percent(s, "caught", v["excursions"], "catch_pct")
            a = percent(s, "alarms", v["decoy_entries"], "alarm_pct")
            percent(s, "clean_flags", v["clean"], "clean_pct")
            deltas[rule] = h-a
            close(h-a, s["difference_pp"])
            close(float(s["exposed_r"])/int(v["measured"]), s["mean_exposed_r"], 1e-6)
            close(100*float(s["exposed_r"])/float(scores[name, "entry"]["exposed_r"]), s["exposure_pct"], 2e-6)
            for field in ("catch", "alarm", "clean"):
                assert int(m[field+"_defined"]) + int(m[field+"_missing"]) == 48
                assert 0 <= float(m[field+"_pct"]) <= 100
        best = max(("entry", "short", "slowing"), key=deltas.get)
        assert scores[name, "scatter"]["strongest"] == best
        close(deltas["scatter"]-deltas[best], scores[name, "scatter"]["scatter_lead_pp"])
        for table in (scores, timing, people):
            assert {**table[name, "entry"], "rule": "scatter"} == table[name, "scatter"]
    for split in (("ring_100", "ring_300"), ("radius_20", "radius_50"),
                  tuple(f"spoke_{n}" for n in (0, 2, 4, 6, 8)), ("side_minus", "side_plus")):
        for rule in RULES:
            for key in ("caught", "alarms", "clean_flags", "exposed_r"):
                if split[0] == "side_minus" and key in ("caught", "clean_flags"):
                    continue
                close(sum(float(scores[x, rule][key]) for x in split), scores["main", rule][key], 0.000003)
    return visits, scores


def layouts(visits, scores):
    cells = rows("layouts")
    assert len(cells) == 16
    for cell in cells:
        assert int(cell["trials"]) == 240
        h = percent(cell, "caught", cell["excursions"], "catch_pct")
        a = percent(cell, "alarms", cell["entries"], "alarm_pct")
        percent(cell, "clean_flags", cell["clean"], "clean_pct")
        close(h-a, cell["difference_pp"])
        if cell["rule"] == "short":
            assert (h > a) == (cell["ring"] == "300")
    for key, values in (("ring", ("300", "100")), ("radius", ("20", "50"))):
        for n in values:
            group = key + "_" + n
            for rule in RULES:
                part = [r for r in cells if r[key] == n and r["rule"] == rule]
                for field in ("caught", "alarms", "clean_flags"):
                    assert sum(int(r[field]) for r in part) == int(scores[group, rule][field])
                for field in ("clean", "excursions", "entries"):
                    name = "decoy_entries" if field == "entries" else field
                    assert sum(int(r[field]) for r in part) == int(visits[group][name])


def decisions(v, scores):
    test = {r["check"]: r["value"] for r in rows("sensitivity")}
    assert test["valid"] == "960" and test["people_defined"] == "48"
    assert test["people_positive"] == test["undefined"] == "0"
    assert float(test["people_min_pp"]) <= float(test["people_max_pp"]) < 0
    assert float(test["p05_pp"]) <= float(test["p95_pp"]) < 0
    for k in (0, 2, 4, 6, 8):
        omit = "spoke_" + str(k)
        gains = []
        for rule in ("entry", "short", "slowing"):
            r, drop = scores["main", rule], scores[omit, rule]
            h = F(int(r["caught"])-int(drop["caught"]), int(v["main"]["excursions"])-int(v[omit]["excursions"]))
            a = F(int(r["alarms"])-int(drop["alarms"]), int(v["main"]["decoy_entries"])-int(v[omit]["decoy_entries"]))
            gains.append(100*(h-a))
        close(-max(gains), test[f"omit_spoke_{k}_pp"])
    assert {k for k in test if k.startswith("pass_") and test[k] == "1"} == {
        "pass_coverage", "pass_opportunities", "pass_catches"}
    assert test["pass_prototype"] == "0"
    assert v["segments"]["goal_skipped"] == "5" and v["segments"]["excursion_skipped"] == "4"
    assert v["segments"]["decoy_skipped"] == "3"


def chart():
    svg = (HERE / "lanterns.svg").read_text(encoding="utf-8")
    root = ET.fromstring(svg)
    assert svg == lanterns.draw() and root.get("viewBox") == "0 0 1120 780"
    shown = [x.text for x in root.findall(".//{*}text") if x.text.endswith("%")]
    assert shown == ["100.0%"]*4 + ["77.4%", "79.1%", "42.9%", "93.9%",
                                     "88.7%", "86.0%", "100.0%", "69.3%"]


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without optimization to enable assertions")
    subprocess.run([sys.executable, "-B", "-S", str(HERE / "check.py")], check=True)
    visits, scores = panel()
    layouts(visits, scores)
    decisions(visits, scores)
    chart()
    print("Verified six aggregate tables, 21 comparisons, four joint layouts and the chart offline.")
