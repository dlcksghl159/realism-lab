"""Score the captured Signal Quay calls, clicks and clocks without a browser."""

import argparse
import sys
from itertools import product
from typing import NamedTuple

sys.dont_write_bytecode = True
import rules  # noqa: E402
from archive import (  # noqa: E402
    CASES,
    DIGITS,
    DOCKS,
    EYES,
    HERE,
    LANGS,
    METHODS,
    SPEAKERS,
    STYLES,
    TIMES,
    VIEWS,
    clock_text,
    load,
    numbers,
    require,
    text,
)


class Score(NamedTuple):
    shown: str
    outside: bool
    inside: bool
    source: bool
    fits: bool
    clear: bool

    @property
    def valid(self):
        return self.inside and self.source and self.fits and self.clear

    def right(self, dock):
        return self.shown == dock and self.valid and self.outside


def increasing(xs):
    return all(x < y for x, y in zip(xs, xs[1:]))


def fits(r, h):
    x, y, right, bottom = numbers(r, "bounds", 4)
    return (
        r["lines"] == "1"
        and -50 <= x < right <= 32050
        and -50 <= y < bottom <= 100 * h + 50
    )


def source(r, expected):
    return text(r) == expected and text(r, "selection_hex") == expected


def classify(r, s, dock):
    who_l, who_r = numbers(r, "caller", 2)
    mark = numbers(r, "mark", len(s.mark))
    num = numbers(r, "number", len(s.number))
    dash = int(r["dash"])
    clock = numbers(r, "clock", 5)
    code = (*mark, dash, *num)
    if max(mark) < dash < min(num):
        shown = "M"
    elif max(num) < dash < min(mark):
        shown = "N"
    else:
        shown = "?"
    outside = (
        who_r < min(code) and max(code) < min(clock)
        if s.base == "ltr"
        else max(clock) < min(code) and max(code) < who_l
    )
    inside = (
        increasing(num)
        and increasing(clock)
        and increasing(mark if s.mark.isascii() else mark[::-1])
    )
    clear = r["unresolved"] == "0" and shown != "?" and who_l < who_r
    logical = source(r, s.text(dock)) and r["paragraph"] == s.base
    return Score(shown, outside, inside, logical, fits(r, 48), clear)


def layout_tables(engine, cards, atlas, write):
    def image(method, i, dock):
        return atlas[int(cards[method, i, dock]["tile"])]

    scores = {}
    same = {}
    for (method, i, dock), r in cards.items():
        scores[method, i, dock] = classify(r, CASES[i], dock)
    for i, s in enumerate(CASES):
        outcomes = []
        for method in METHODS:
            a, b = (image(method, i, d) for d in DOCKS)
            same[method, i] = a == b
            code = "".join(scores[method, i, d].shown for d in DOCKS)
            outcomes.append(code + ("*" if a == b else ""))
        glyph = "+".join(f"{ord(c):04X}" for c in s.mark)
        zero = next(f"{ord(row[0]):04X}" for row in DIGITS if s.number[0] in row)
        write(
            "pairs",
            engine,
            i,
            s.group,
            s.lang,
            SPEAKERS.index(s.who),
            glyph,
            zero,
            s.target,
            *outcomes,
        )
    for group in ("base", "extra", "trip"):
        indices = [i for i, s in enumerate(CASES) if s.group == group]
        for m in METHODS:
            rs = [(i, d, scores[m, i, d]) for i, d in product(indices, DOCKS)]
            pair = ["".join(scores[m, i, d].shown for d in DOCKS) for i in indices]
            # Exploratory upper bound with no memory, order or context beyond
            # this image. Each exact RGB image gets one answer, M or N.
            votes = {}
            for i, d, _ in rs:
                counts = votes.setdefault(image(m, i, d), [0, 0])
                counts[DOCKS.index(d)] += 1
            write(
                "scores",
                engine,
                group,
                m,
                len(indices),
                sum(same[m, i] for i in indices),
                sum(v in ("MM", "NN") for v in pair),
                pair.count("MN"),
                pair.count("NM"),
                len(rs),
                sum(q.shown == d for _, d, q in rs),
                sum(
                    q.shown != "?" and ((q.shown == d) == (CASES[i].base == "ltr"))
                    for i, d, q in rs
                ),
                sum(q.outside for _, _, q in rs),
                sum(q.right(d) for _, d, q in rs),
                *(sum(not q[k] for _, _, q in rs) for k in (2, 3, 4, 5)),
                # Exploratory comparisons against both fixed-slot renderings.
                sum(image(m, i, d) == image("sign", i, d) for i, d, _ in rs),
                sum(
                    image(m, i, d) == image("sign", i, "M" if d == "N" else "N")
                    for i, d, _ in rs
                ),
                len(votes),
                sum(min(counts) > 0 for counts in votes.values()),
                sum(max(counts) for counts in votes.values()),
                sum(
                    (q.shown, q.outside) != rules.gate(CASES[i], m, d) for i, d, q in rs
                ),
            )

    # Three different callers for each of 36 fixed requests.
    groups = {}
    for i, s in enumerate(CASES):
        if s.group == "base":
            for dock in DOCKS:
                groups.setdefault((s.lang, s.mark, s.number, dock), []).append(
                    (i, dock)
                )
    require(
        len(groups) == 36 and all(len(g) == 3 for g in groups.values()), "Caller groups"
    )
    ids = [v for members in groups.values() for v in members]
    for m in METHODS:
        varies = sum(
            {"M", "N"} <= {scores[m, i, d].shown for i, d in members}
            for members in groups.values()
        )
        plain = [scores["raw", i, d] for i, d in ids]
        other = [scores[m, i, d] for i, d in ids]

        def deltas(guard):
            ab = [(guard(a, d), guard(b, d)) for a, b, (_, d) in zip(plain, other, ids)]
            return ab.count((False, True)), ab.count((True, False))

        change = [(same["raw", i], same[m, i]) for i in range(54)]
        write(
            "callers",
            engine,
            m,
            len(groups),
            varies,
            *deltas(lambda q, d: q.shown == d),
            *deltas(lambda q, _: q.outside),
            *deltas(Score.right),
            change.count((True, False)),
            change.count((False, True)),
        )
    return scores


def dock_error(view, eye, r, s, dock):
    """Independently project the physical center and both plate slots."""
    x, z = (-1.2, 4) if dock == "M" else (1.2, 10)
    k = 55 if view == "map" else 340 / z
    px = 420 + (x - eye) * k
    py = 420 - 24 * z if view == "map" else 99 + 2.15 * k
    width, height = 2.45 * k, 1.04 * k
    field = dock.lower() + "_"
    rect = numbers(r, field + "geometry", 4)
    parts = numbers(r, field + "parts", 3)
    expected = (px, py, width, height, px - 0.28 * width, px, px + 0.28 * width)
    error = max(abs(u / 100 - v) for u, v in zip(rect + parts, expected))
    logical = text(r, field + "text_hex") == s.code(dock)
    pressed = r[field + "pointed"] == r[field + "clicked"] == dock
    scored = r[field + "match"] == ("yes" if s.target == dock else "no")
    require(logical and increasing(parts), (view, eye, dock, "Physical plates"))
    return rect[0], error, pressed and scored


def approach(engine, cards, path, scores, write):
    groups = ["bounds", "caller", "mark", "dash", "number", "clock"]
    for step, eye in enumerate(EYES, 1):
        i = 62 + step
        s = CASES[i]
        max_pose = drift = clicks = mismatches = 0
        xs = []
        for view in VIEWS:
            poses = set()
            for m in METHODS:
                r = path[step, view, m]
                seen = classify(r, s, s.target)
                mismatches += seen != scores[m, i, s.target]
                frozen = cards[m, i, s.target]
                for name in groups:
                    a, b = (q[name].split(",") for q in (r, frozen))
                    drift = max(
                        drift,
                        *(abs(int(x) - int(y)) for x, y in zip(a, b, strict=True)),
                    )
                docks = [dock_error(view, eye, r, s, d) for d in DOCKS]
                poses.add(tuple(p[0] for p in docks))
                max_pose = max(max_pose, *(p[1] for p in docks))
                clicks += sum(p[2] for p in docks)
            require(len(poses) == 1, (step, view, "Method moved the dock"))
            xs.extend(next(iter(poses)))
        crossing = int((xs[0] - xs[1]) * (xs[2] - xs[3]) < 0)
        write(
            "path",
            engine,
            step,
            eye,
            s.target,
            *(f"{x / 100:.2f}" for x in xs),
            crossing,
            f"{max_pose:.4f}",
            clicks,
            mismatches,
            f"{drift / 100:.2f}",
            *(scores[m, i, s.target].shown for m in METHODS),
        )


def read_clock(r, alphabet, t, style):
    logical = clock_text(alphabet, t, style)
    minute = numbers(r, "minute", 2)
    second = numbers(r, "second", 2)
    mark = numbers(r, "punct", len(logical) - 4)
    sep = mark[len(mark) // 2]
    left, right = min(16000, sep), max(16000, sep)
    valid = (
        source(r, logical)
        and fits(r, 64)
        and r["unresolved"] == "0"
        and increasing(minute)
        and increasing(second)
    )
    if valid and max(minute) < left and min(second) > right:
        first = "minute"
    elif valid and max(second) < left and min(minute) > right:
        first = "second"
    else:
        return "?", None, True
    # Read the captured characters in physical order. Python int accepts
    # all three tested decimal digit alphabets. This uses no OCR.
    data = text(r)
    positions = sorted(zip(minute + second, data[:2] + data[-2:], strict=True))
    display = "".join(digit for _, digit in positions)
    value = 60 * int(display[:2]) + int(display[-2:])
    return first, value, rules.first_field(logical, style) != first


def timer(engine, clocks, faces, write):
    for alphabet in range(3):
        for style in STYLES:
            same = width = 0
            readings = {}
            for lang, t in product(LANGS, TIMES):
                r = clocks[lang, alphabet, t, style]
                result = read_clock(r, alphabet, t, style)
                readings[lang, t] = result
                other = clocks[lang, alphabet, t, "padding"]
                same += faces[int(r["tile"])] == faces[int(other["tile"])]
                width = max(width, abs(int(r["span"]) - int(other["span"])))
            swapped = sum(q[0] == "second" for q in readings.values())
            missed = sum(q[0] == "?" for q in readings.values())
            errors = sum(
                v is not None and v != t for (_, t), (_, v, _) in readings.items()
            )
            values = {tuple(readings[lang, t][1] for t in TIMES) for lang in LANGS}
            require(len(values) == 1, (engine, style, "Paragraphs disagree"))
            times = list(next(iter(values)))
            jump = times[2] - times[1] if None not in times else "?"
            write(
                "countdown",
                engine,
                f"{ord(DIGITS[alphabet][0]):04X}",
                style,
                len(readings),
                swapped,
                errors,
                missed,
                *(t if t is not None else "?" for t in times),
                jump,
                f"{width / 100:.2f}",
                same,
                sum(q[2] for q in readings.values()),
            )


def main(write_files, case):
    modes = " ".join(METHODS)
    headings = {
        "scores": (
            "browser group method pairs same_pixels same_order both_match both_reversed "
            "requests matches_sign matches_queue outer_order complete_sign inside_fail "
            "source_fail fit_fail unclear pixels_own_sign pixels_other_sign "
            "unique_images ambiguous_images lookup_max model_gaps"
        ),
        "pairs": "browser id group lang caller mark_hex zero_hex target " + modes,
        "callers": (
            "browser method triples side_changes sign_gain sign_loss outside_gain outside_loss "
            "complete_gain complete_loss pixels_resolved pixels_merged"
        ),
        "path": (
            "browser step camera_x_m target map_m_x map_n_x view_m_x view_n_x swapped max_geometry_px "
            "correct_clicks layout_changes max_center_delta_px " + modes
        ),
        "countdown": (
            "browser zero_hex style samples seconds_first wrong_value unresolved "
            "at_61 at_60 at_59 at_58 delta_60_to_59 max_width_gap_px same_raster_vs_padding model_gaps"
        ),
    }
    out = {name: [title.split()] for name, title in headings.items()}

    def append(name, *values):
        require(len(values) == len(out[name][0]), name)
        out[name].append(values)

    for engine, cards, motion, clocks, tiles, faces in load():
        scores = layout_tables(engine, cards, tiles, append)
        approach(engine, cards, motion, scores, append)
        timer(engine, clocks, faces, append)

    for name, table in out.items():
        made = "".join("\t".join(map(str, row)) + "\n" for row in table).encode("ascii")
        target = HERE / (name + ".tsv")
        if write_files:
            target.write_bytes(made)
        require(target.read_bytes().replace(b"\r\n", b"\n") == made, target.name)
    if case is not None:
        for row in out["pairs"]:
            if row[1] in ("id", case):
                print(" ".join(map(str, row)))
    print(
        "Signal Quay verified, 2,700 call images, 864 center clicks, 540 clock images"
    )


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--write", action="store_true", help="regenerate derived TSV files"
    )
    parser.add_argument(
        "--case",
        type=int,
        choices=range(75),
        metavar="0-74",
        help="show a pair in each browser",
    )
    opts = parser.parse_args()
    main(opts.write, opts.case)
