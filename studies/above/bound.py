"""Compare a best possible offset with two heights and a two-example calibration."""

import argparse
from collections import Counter
import csv
from itertools import product

from probe import BASES, CONTEXT, TONES, ROOT, EM, manifest, save, table


def rounded(y, ppem, upem):
    return (2 * ppem * y + upem) // (2 * upem)


def above(j):
    return 1 <= j <= 4


def worst(values):
    return (max(values) - min(values) + 1) // 2


def analyze():
    with (ROOT / "points.tsv").open(encoding="utf-8") as f:
        raw = list(csv.DictReader(f, delimiter="\t"))
    faces = [s["name"] for s in manifest()]
    states = [("face", "probes", "usable", "missing", "clusters", "empty", "base_tone_groups",
               "different_glyph", "different_center", "different_bottom", "different_y_offset",
               "no_mkmk_glyph", "no_mkmk_position", "no_both_glyph", "no_both_position")]
    bound = [("face", "px_per_em", "complete", "one_exact", "one_1px", "one_2plus",
              "two_exact", "two_1px", "two_2plus", "one_max", "two_max")]
    tryout = [("face", "px_per_em", "evaluated", "missing", "high_exact", "two_exact",
               "two_better", "equal_error", "two_worse", "high_sum_error", "two_sum_error")]
    assert len(raw) == len(faces) * len(BASES) * len(TONES) * len(CONTEXT)
    for face in faces:
        data = [r for r in raw if r["face"] == face]
        coverage = Counter(r["status"] for r in data)
        keys = tuple(product(BASES, TONES))
        sets = {pair: {} for pair in keys}
        for r in data:
            assert r["status"] in ("ok", "missing", "clusters", "empty")
            v = r["vowel"]
            group = sets[r["base"], chr(int(r["tone"], 16))]
            j = CONTEXT.index("" if v == "-" else chr(int(v, 16)))
            assert j not in group
            group[j] = r
        assert all(len(s) == len(CONTEXT) for s in sets.values())
        complete = {k: g for k, g in sets.items() if all(r["status"] == "ok" for r in g.values())}
        varied = [sum(len(set(r[key] for r in g.values())) > 1 for g in complete.values())
                  for key in ("glyph", "twice_center", "bottom", "y_offset")]
        changed = [sum(r[key] == what for r in data)
                   for key in ("no_mkmk", "no_mark_or_mkmk") for what in ("glyph", "position")]
        states.append((face, len(data), *(coverage[k] for k in ("ok", "missing", "clusters", "empty")),
                       len(complete), *varied, *changed))
        for size in EM:
            levels = {k: {j: rounded(int(r["bottom"]), size, int(r["upem"])) for j, r in g.items()
                          if r["status"] == "ok"} for k, g in sets.items()}
            one, two = [], []
            for k in complete:
                positions = levels[k]
                one.append(worst(positions.values()))
                two.append(max(worst([v for j, v in positions.items() if above(j) == flag])
                               for flag in (True, False)))
            bins = [sum(min(v, 2) == n for v in seq) for seq in (one, two) for n in range(3)]
            bound.append((face, size, len(one), *bins, max(one, default="-"), max(two, default="-")))
            errors = []
            for b, t in keys:
                if b == "ก":
                    continue
                cal = levels["ก", t]
                if not (0 in cal and 2 in cal):
                    continue
                for j, v in levels[b, t].items():
                    high = abs(v - cal[2])
                    split = abs(v - cal[2 if above(j) else 0])
                    errors.append((high, split))
            total = (len(BASES) - 1) * len(TONES) * len(CONTEXT)
            tryout.append((face, size, len(errors), total - len(errors),
                           sum(not a for a, _ in errors), sum(not b for _, b in errors),
                           sum(a > b for a, b in errors), sum(a == b for a, b in errors),
                           sum(a < b for a, b in errors),
                           sum(a for a, _ in errors), sum(b for _, b in errors)))
    return {"context.tsv": table(states), "bound.tsv": table(bound), "calibration.tsv": table(tryout)}


def check(write=False):
    for name, rows in analyze().items():
        save(name, rows, write)


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--write", action="store_true")
    check(cli.parse_args().write)
