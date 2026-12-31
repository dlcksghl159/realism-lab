"""Compare headings and camera travel with the exact choices in before.md."""
from collections import Counter
from math import isfinite
from typing import NamedTuple

import vectors
from archive import CENTRES, DATA_HEADER, DAYS, TABLES, WIDTHS, nearest, table_text
from signal_math import band, components, grouped, projection, sign, square_projection

SETTINGS = {"primary": (2, 12, 0.1), "blur": (3, 9, 0.1), "margin": (2, 12, 0.2)}
AXES = (0, 45, 90, 135)
CLEAR = {"LL", "LR", "RL", "RR"}
FLIP = {"LR", "RL"}


class Pair(NamedTuple):
    day: str
    axis: int
    fixed: str
    one: str
    two: str
    moving: str


def parse_times(text):
    times = text.split(",") if text != "-" else []
    for t in times:
        hh, mm = map(int, t.split(":"))
        if (not 0 <= mm < 60 or t != f"{hh:02}:{mm:02}"
                or abs(60 * hh + mm - 720) > 45):
            raise ValueError("Candidate outside time window")
    return times


def get_fields(record, audit):
    """Record one status per day and table. Ignore only the planned inactive cells."""
    decoded = {}

    def values(key, limit, ignore=None):
        if ignore is not None and not any(ignore):
            audit[key, "unused"] += 1
            return [None] * 46
        cell = record[key]
        if cell.startswith("!") and " " not in cell:
            audit[key, cell[1:]] += 1
            return None
        tokens = cell.split()
        if len(tokens) != 46:
            raise ValueError("Unexpected field count")
        out = []
        for i, token in enumerate(tokens):
            if ignore is not None and ignore[i] == 0:
                out.append(None)
                continue
            try:
                x = float(token)
            except ValueError:
                audit[key, "malformed"] += 1
                return None
            if not isfinite(x) or x < 0 or x >= 999 or x > limit:
                audit[key, "range_or_missing"] += 1
                return None
            out.append(x)
        audit[key, "accepted"] += 1
        return out

    energy = values("swden", 999)
    if energy is None:
        for key in ("swr1", "swdir", "swr2", "swdir2"):
            audit[key, "no_density"] += 1
        return None
    for r, a in (("swr1", "swdir"), ("swr2", "swdir2")):
        radii = values(r, 100, energy)
        if radii is None:
            audit[a, "no_radius"] += 1
            decoded[r] = decoded[a] = None
        else:
            ignore = [x or 0 for x in radii]
            decoded[r] = radii
            decoded[a] = values(a, 360, ignore)
    if decoded["swdir"] is None:
        return None
    first = (decoded["swdir"], decoded["swr1"])
    second = (decoded["swdir2"], decoded["swr2"]) if decoded["swdir2"] is not None else None
    return energy, first, second


def make_sea(fields, axis, audit):
    if fields is None:
        return None, False
    densities, first, second = fields
    waves, invalid = [], False
    for i, density in enumerate(densities):
        if density == 0:
            continue
        m = projection(first[0][i], first[1][i], axis)
        n = None
        if second is not None:
            n = square_projection(second[0][i], second[1][i], axis)
            if n < m*m - 1e-10:
                audit["moments", "inconsistent_axis_bins"] += 1
                invalid = True
        waves.append(band(CENTRES[i] / 10000, density * WIDTHS[i], m, n))
    if invalid:
        audit["moments", "inconsistent_axis_pairs"] += 1
    return waves, second is not None and not invalid


def scores(waves, widths, speed):
    both = [components(waves, sigma, speed) for sigma in widths]
    if any(height < 0.25 for height, _, _ in both):
        return "low"
    return tuple(numer / divisor for _, numer, divisor in both)


def labels(scores, margin):
    if isinstance(scores, str):
        return scores
    return "".join(sign(score, margin) for score in scores)


def classify(data):
    audit = Counter()
    for key in TABLES:
        audit[key, "accepted"] = 0
    audit["moments", "inconsistent_axis_bins"] = 0
    audit["moments", "inconsistent_axis_pairs"] = 0
    records = {name: [] for name in SETTINGS}
    header, *lines = data.splitlines()
    if header.split("\t") != list(DATA_HEADER) or len(lines) != len(DAYS):
        raise ValueError("Invalid selection")
    for day, line in zip(DAYS, lines):
        record = dict(zip(DATA_HEADER, line.split("\t"), strict=True))
        times = parse_times(record["density_times"])
        if day != record["date"] or nearest(times) != record["selected_utc"]:
            raise ValueError("Unexpected date or chosen observation")
        audit["selection", "density_candidates"] += len(times)
        audit["selection", record["selected_utc"]] += 1
        fields = get_fields(record, audit)
        for axis in AXES:
            sea, tracking = make_sea(fields, axis, audit)
            if sea is not None:
                one, two = grouped(sea, False), grouped(sea, True)
            for name, (fine, broad, margin) in SETTINGS.items():
                widths = fine, broad
                if sea is None:
                    states = ["unknown"] * 4
                else:
                    states = [scores(w, widths, 0) for w in (sea, one, two)]
                    states.append(scores(sea, widths, 7) if tracking else "unknown")
                    if tracking and states[0] != "low" and any(
                            u > v + 1e-10 for u, v in zip(states[3], states[0])):
                        raise ValueError("Tracking increased rightward motion")
                pair = Pair(day, axis, *(labels(s, margin) for s in states))
                if pair.one in FLIP:
                    raise ValueError("One directional mean cannot reverse")
                records[name].append(pair)
    for key in TABLES:
        if sum(v for (k, _), v in audit.items() if k == key) != len(DAYS):
            raise ValueError("Table accounting failed")
    return audit, records


def summary(rows):
    stats = {"scheduled": len(rows)}

    def count(key, pairs):
        days = {p.day for p in pairs}
        months = {d[:7] for d in days}
        stats[key] = len(pairs)
        stats[key + "_days"] = len(days)
        stats[key + "_months"] = len(months)

    for name in ("fixed", "moving"):
        signs = [getattr(row, name) for row in rows]
        stats[name + "_unknown"] = signs.count("unknown")
        stats[name + "_low"] = signs.count("low")
        stats[name + "_weak"] = sum("." in pair for pair in signs)
        clear = [row for row in rows if getattr(row, name) in CLEAR]
        count(name + "_clear", clear)
        count(name + "_reversal", [row for row in clear if getattr(row, name) in FLIP])
        stats[name + "_upper"] = stats[name + "_reversal"] + stats[name + "_unknown"]
        if sum(stats[name + "_" + k] for k in ("unknown", "low", "weak", "clear")) != len(rows):
            raise ValueError("Reference accounting failed")

    fixed = [r for r in rows if r.fixed in CLEAR]
    for model in ("one", "two"):
        stats[model + "_error"] = sum(getattr(r, model) != r.fixed for r in fixed)
        stats[model + "_weak"] = sum("." in getattr(r, model) for r in fixed)
        stats[model + "_missed_flip"] = sum(
            r.fixed in FLIP and getattr(r, model) not in FLIP for r in fixed)
        stats[model + "_false_flip"] = sum(
            r.fixed not in FLIP and getattr(r, model) in FLIP for r in fixed)
        stats[model + "_exact_flip"] = sum(
            r.fixed in FLIP and getattr(r, model) == r.fixed for r in fixed)
    stats["fixed_corrections"] = sum(r.one != r.fixed == r.two for r in fixed)
    stats["fixed_new_errors"] = sum(r.one == r.fixed != r.two for r in fixed)
    gain = stats["one_error"] - stats["two_error"]
    if gain != stats["fixed_corrections"] - stats["fixed_new_errors"]:
        raise ValueError("Error accounting failed")

    common = [r for r in fixed if r.moving in CLEAR]
    count("both_clear", common)
    for label, a, b in [("gained", False, True), ("lost", True, False),
                        ("retained", True, True), ("absent", False, False)]:
        count("camera_" + label, [r for r in common if
              (r.fixed in FLIP) == a and (r.moving in FLIP) == b])

    def enough(key):
        return stats[key] >= 365 and stats[key + "_days"] >= 183

    def repeated(key):
        return stats[key + "_days"] >= 5 and stats[key + "_months"] >= 3

    def status(usable, meets):
        return "counts_only" if not usable else "yes" if meets else "no"

    stats["split_site_rule"] = status(
        enough("fixed_clear"), repeated("fixed_reversal")
        and 2 * stats["two_exact_flip"] >= stats["fixed_reversal"]
        and 100 * gain >= len(fixed))
    stats["camera_site_rule"] = status(enough("both_clear"), repeated("camera_gained"))
    return stats


def outputs(dataset):
    audit, records = classify(dataset)
    print("Alternate sign pairs checked:", vectors.verify(dataset, records))
    scores = [summary(rows) for rows in records.values()]
    combos = []
    for rows in records.values():
        tally = Counter((r.fixed, r.one, r.two, r.moving) for r in rows)
        combos.append(tally)
    keys = sorted(set().union(*combos))
    return {
        "audit": table_text([("table", "item", "count")]
                            + [(*k, v) for k, v in sorted(audit.items())]),
        "counts": table_text([("measure", *SETTINGS)]
                             + [(k, *(s[k] for s in scores)) for k in scores[0]]),
        "pairs": table_text([("fixed", "one", "two", "moving", *SETTINGS)]
                            + [(*key, *(c[key] for c in combos)) for key in keys]),
    }
