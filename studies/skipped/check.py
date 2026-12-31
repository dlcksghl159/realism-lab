"""Recount the eleven seek tables and the published Akaya totals offline."""

import argparse
import csv
import hashlib
from collections import Counter
from dataclasses import dataclass
from fractions import Fraction
from math import comb
from pathlib import Path


HERE = Path(__file__).resolve().parent
FILM = HERE.parent / "threshold" / "film"
CHART = HERE / "sorting.svg"

# The eleven files at 2635fc4f6152ef238195bf29b33d08a1e5ed4ec7, in name order.
TABLES = (
    "chromium-mp4-back", "chromium-mp4-forward", "chromium-prior", "chromium-webm-back",
    "firefox-mp4-back", "firefox-mp4-forward", "firefox-prior", "firefox-webm-back",
    "webkit-mp4-back", "webkit-mp4-forward", "webkit-prior",
)
DIGEST = "01c3b5faea446a63ba2da9c2c60eaa8f984a0c199b66778a166d8942263d4f1d"
CUTS = [60, 126, 207, 276, 372, 510, 594, 672]


def check(condition, message):
    if not condition:
        raise ValueError(message)


def photographs():
    # NACS-J and Nikon, 2022, sections 開発と検証 and 結果.
    rejects, empty = 30_108, 29_983
    kept, animals = 701, 147
    missed = rejects - empty
    check(rejects + kept == 30_809 and missed + animals == 272, "Photo totals changed")
    print("Akaya photographs     Animal    Empty    Total")
    print(f"Called empty          {missed:6}   {empty:6}   {rejects:6}")
    print(f"Called animal         {animals:6}   {kept - animals:6}   {kept:6}")
    print(f"Empty among rejects {empty/rejects:.1%}, rejected among animals {missed/(missed+animals):.1%}")

    def empty_sample(n):
        return Fraction(comb(empty, n), comb(rejects, n))

    # The probability decreases with each additional draw without replacement.
    lo, hi = 0, rejects
    while hi - lo > 1:
        n = (lo + hi) // 2
        if empty_sample(n) > Fraction(1, 20):
            lo = n
        else:
            hi = n
    check(hi == 712, "Unexpected sample size")
    print(f"Probability of seeing no animals in 100 rejects   {float(empty_sample(100)):.4%}")
    for n in (lo, hi):
        print(f"Probability of finding at least one in {n}       {float(1 - empty_sample(n)):.4%}")


@dataclass(frozen=True)
class Seek:
    table: str
    frame: int
    first: int
    last: int
    stamp: bool
    hit: bool
    shot: bool


def totals(name, rows):
    counts = (len(rows), sum(r.stamp for r in rows), sum(r.hit for r in rows), sum(r.shot for r in rows))
    print(f"{name:23} {counts[0]:5} {counts[1]:9} {counts[2]:5} {counts[3]:8}")
    return counts


def read_tables():
    digest = hashlib.sha256()
    tables = []
    print("\nTable                    Rows  stamp_ok   hit  shot_ok")
    for name in TABLES:
        path = FILM / (name + ".tsv")
        raw = path.read_bytes().replace(b"\r\n", b"\n")
        digest.update(path.name.encode("ascii") + b"\0" + raw)
        rows = [
            Seek(name, int(r["frame"]), int(r["first"]), int(r["last"]),
                 r["stamp_ok"] == "1", r["hit"] == "1", r["shot_ok"] == "1")
            for r in csv.DictReader(raw.decode("utf-8").splitlines(), delimiter="\t")
        ]
        rows.sort(key=lambda r: r.frame)
        check(len(rows) == len({r.frame for r in rows}) == 36, f"Check frames in {name}")
        totals(name, rows)
        tables.append(rows)
    check(digest.hexdigest() == DIGEST, "Seek tables differ from 2635fc4")
    return tables


def group(rows, from_start):
    groups = []
    reference = 0 if from_start else -1
    for row in rows:
        if not groups or row.frame - groups[-1][reference].frame > 1:
            groups.append([])
        groups[-1].append(row)
    return groups


def review(tables):
    all_rows = [r for table in tables for r in table]
    earlier = [r for r in all_rows if r.table.endswith("-prior")]
    release = [r for r in all_rows if not r.table.endswith("-prior")]
    check(totals("Earlier", earlier) == (108, 108, 71, 100), "Check earlier runs")
    check(totals("Release", release) == (288, 288, 270, 288), "Check release runs")
    check(totals("Total", all_rows) == (396, 396, 341, 388), "Check totals")
    check(Counter((r.hit, r.shot) for r in all_rows) ==
          {(True, True): 341, (False, True): 47, (False, False): 8}, "Check picture matches")
    wrong = [(r.table, r.frame) for r in all_rows if not r.shot]
    check(wrong == [("webkit-prior", f) for f in CUTS], "Unexpected wrong shots")
    print(f"Wrong shots in webkit-prior at {CUTS}")
    print(f"Outside closest matches {sum(not r.hit for r in all_rows)},"
          f" of which {sum(not r.hit and r.shot for r in all_rows)} in the right shot")

    plans = {"All requests": all_rows}
    for start, label in [(False, "Previous"), (True, "Start")]:
        groups = []
        for rows in tables:
            local = group(rows, start)
            sizes = {1: 20, 2: 8} if start else {1: 12, 3: 8}
            check(Counter(map(len, local)) == sizes, f"Unexpected groups in {rows[0].table}")
            groups.extend(local)
        plans[label + " first"] = [g[0] for g in groups]
        if not start:
            plans[label + " middle"] = [g[len(g) // 2] for g in groups]
        plans[label + " last"] = [g[-1] for g in groups]

    print("\nSelection          Read  Wrong shots kept")
    for name, rows in plans.items():
        print(f"{name:17} {len(rows):5} {sum(not r.shot for r in rows):8} / {len(wrong)}")
    check([(len(rows), sum(not r.shot for r in rows)) for rows in plans.values()] ==
          [(396, 8), (220, 0), (220, 8), (220, 0), (308, 0), (308, 8)], "Review counts changed")
    return plans


def chart(plans):
    frames = [r for r in plans["All requests"] if r.table == "webkit-prior" and 59 <= r.frame <= 61]
    check([(r.first, r.last) for r in frames] == [(58, 58), (59, 59), (60, 60)], "Check cut example")
    errors = sum(not r.shot for r in plans["All requests"])
    ink, muted, teal, red = "#172f3d", "#435f6c", "#006d69", "#b6391b"
    parts = [
        '<svg xmlns="http://www.w3.org/2000/svg" width="760" height="510" viewBox="0 0 760 510"'
        ' role="img" aria-labelledby="title desc">',
        '<title id="title">Which frame would you check?</title>',
        '<desc id="desc">On WebKit the first MP4 shows the wrong shot at frame 60 between two'
        ' correct shots. Among 396 seeks across eleven files, keeping only the first or last'
        ' of each consecutive run misses all eight wrong shots. The middle catches eight.'
        ' Starting each group from its first frame splits the triple into a pair and a single.'
        ' Keeping the first still misses all eight. Keeping the last catches eight.</desc>',
        '<rect width="760" height="510" fill="#fbfaf6"/>',
        '<g font-family="Arial, Helvetica, sans-serif">',
    ]

    def text(x, y, value, size=20, color=ink, weight=400, anchor="start"):
        parts.append(f'<text x="{x}" y="{y}" font-size="{size}" fill="{color}"'
                     f' font-weight="{weight}" text-anchor="{anchor}">{value}</text>')

    def mark(x, y, kind):
        if kind is None:
            parts.append(f'<rect x="{x-8}" y="{y-2}" width="16" height="4" fill="#637b84"/>')
        elif kind:
            parts.append(f'<circle cx="{x}" cy="{y}" r="8" fill="{teal}"/>')
        else:
            parts.append(f'<path d="M{x} {y-11}l11 11 -11 11 -11 -11Z" fill="{red}"/>')

    def band(y, label, spans):
        parts.append(f'<rect x="16" y="{y-24}" width="728" height="34" fill="#e6edec"/>')
        text(28, y, label, 17, muted, 700)
        for a, b in spans:
            parts.append(f'<path d="M{a} {y-2}v-10H{b}v10h-3v-7H{a+3}v7Z" fill="{muted}"/>')

    def row(y, key, label):
        selected = plans[key]
        text(36, y, label)
        for x, frame in zip((266, 336, 406), frames):
            mark(x, y - 7, frame.shot if frame in selected else None)
        count = sum(not r.shot for r in selected)
        text(515, y, len(selected), 21, ink, 700, "middle")
        text(663, y, f"{count} / {errors}", 21, red if count else muted, 700, "middle")

    text(26, 38, "Which frame would you check?", 29, ink, 700)
    text(336, 76, "First MP4 on WebKit", 17, muted, 700, "middle")
    text(588, 76, "All eleven files", 17, muted, 700, "middle")
    for x, frame in zip((266, 336, 406), frames):
        text(x, 103, frame.frame, 19, ink, 700, "middle")
    text(515, 103, "Checks", 18, ink, 700, "middle")
    text(663, 103, "Wrong shots kept", 18, ink, 700, "middle")
    row(141, "All requests", "All requests")
    band(182, "Gap from previous row", [(246, 426)])
    row(223, "Previous first", "Keep first")
    row(261, "Previous middle", "Keep middle")
    row(299, "Previous last", "Keep last")
    band(342, "Gap from group start", [(246, 356), (386, 426)])
    row(383, "Start first", "Keep first")
    row(421, "Start last", "Keep last")
    parts.append('<rect x="26" y="447" width="708" height="2" fill="#bed0d2"/>')
    for x, kind, label in [(63, True, "Right shot"), (296, False, "Wrong shot"), (559, None, "Skipped")]:
        mark(x, 475, kind)
        text(x + 21, 482, label, 19)
    parts.extend(["</g>", "</svg>"])
    return "\n".join(parts) + "\n"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--write-chart", action="store_true", help="Regenerate sorting.svg")
    args = parser.parse_args()
    photographs()
    expected = chart(review(read_tables()))
    if args.write_chart:
        CHART.write_text(expected, encoding="utf-8", newline="\n")
    check(CHART.read_text(encoding="utf-8") == expected, "Chart differs from the computed selections")
    import review as cases
    from rows import figure

    cases.main()
    check((HERE / "three.svg").read_text(encoding="utf-8") == figure(), "Rebuild three.svg using rows.py")
    print("\nCounts and both charts verified.")


if __name__ == "__main__":
    main()
