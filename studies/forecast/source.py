"""Offline source checks. Optional local files are read without storing their content."""

import re
from collections import defaultdict
from hashlib import sha256

import choose as c

CUT = "2025-01-01T00:00:00Z"
PROJECT = {"R": "OpenRCT2/OpenRCT2", "W": "Warzone2100/warzone2100"}
FILE = {"R": "distribution/changelog.txt", "W": "ChangeLog"}
PRIOR = {
    "R": (
        "9ba4beb1dc9a121676e48a55124da2c86f4ce4ae",
        "5c66feb092611de3d2532f11995ac331a90ae99a165f5703f3c0253121f92510",
    ),
    "W": (
        "96ce8bf73a90498895b4fa6c2b98eb76a6852cfb",
        "3b82902a594bf1f0567cf04f73e48f22d59af0a38f9ebb9a25a628bce8fcaf53",
    ),
}
BETA_HASH = "79654d75064de2eedf89b4346614facd82ef260b3777d9e22c721e24bbc4e3d3"


def choose_dates(calendar):
    picked = {}
    for g in c.GAMES:
        entries = sorted(
            (
                r
                for r in calendar
                if r["game"] == g
                and r["prerelease"] == r["draft"] == "0"
                and int(r["build_files"]) > 0
            ),
            key=lambda r: r["published_utc"],
        )
        cutoff = sum(r["published_utc"] < CUT for r in entries)
        c.need(3 <= cutoff <= len(entries) - 2, "Missing adjacent release")
        for i, row in enumerate(entries[cutoff - 3 : cutoff + 2], 1):
            picked[g + str(i)] = row
    return picked


def raw_url(game, sha):
    return f"https://raw.githubusercontent.com/{PROJECT[game]}/{sha}/{FILE[game]}"


def versions(window):
    lines = [
        "| Slot | Release | Published UTC | Heading date | Tagged text | Items |",
        "| --- | --- | --- | --- | --- | ---: |",
    ]
    for r in window:
        g = r["slot"][0]
        root = "https://github.com/" + PROJECT[g]
        link = f"{root}/releases/tag/{r['tag']}"
        src = f"{root}/blob/{r['commit']}/{FILE[g]}#L1-L{r['end_line']}"
        raw = raw_url(g, r["commit"])
        lines.append(
            f"| {r['slot']} | [{r['tag']}]({link}) | {r['published_utc'][:10]} | {r['printed_date']} "
            f"| [Lines]({src}) · [Raw]({raw}) | {r['positions']} |"
        )
    return "\n".join(lines)


def tickets_table(window, rows, tickets):
    window = {v["slot"]: v for v in window}
    rows = {r["row"]: r for r in rows}
    lines = [
        "| Source line | Probe | Linked record | Opened UTC | Closed UTC |",
        "| --- | --- | --- | --- | --- |",
    ]
    for t in tickets:
        name = t["row"]
        slot, n = name.split(".")
        root = "https://github.com/" + PROJECT[slot[0]]
        ref = f"{root}/{t['resource']}/{t['number']}"
        src = f"{root}/blob/{window[slot]['commit']}/{FILE[slot[0]]}#L{n}"
        kind = "Issue" if t["resource"] == "issues" else "PR"
        lines.append(
            f"| [{name}]({src}) | {rows[name]['probe']} | [{kind} {t['number']}]({ref}) | {t['created_utc'][:10]} | {t['closed_utc'][:10]} |"
        )
    return "\n".join(lines)


def digest(lines):
    return sha256("\n".join(lines).encode("utf8")).hexdigest()


def refs(line):
    return set(re.findall(r"#\d{3,}\b|commit:[0-9a-f]{7,40}\b", line))


def lookup(lines):
    old = defaultdict(set)
    for n, text in enumerate(lines, 1):
        for tag in refs(text) | {" ".join(text.split())}:
            old[tag].add(n)
    return old


def earlier(text, old):
    overlap = set()
    for tag in refs(text) | {" ".join(text.split())}:
        overlap.update(old.get(tag, ()))
    return ",".join(map(str, sorted(overlap))) or "."


def label(text, marker):
    body = text.removeprefix(marker)
    first, colon, _ = body.partition(":")
    return first if colon and len(first) <= 18 else "Other"


def verify(lines_for):
    """Read selected version headers, labels and prior-line references from local snapshots."""
    window = c.records("window.tsv")
    train, later, beta, tickets = [
        c.records(name + ".tsv") for name in ("training", "outcomes", "beta", "tickets")
    ]
    records = {r["row"]: r for r in train + later + beta}
    ids = {r["row"]: "#" + r["number"] for r in tickets}
    seen = set()
    prior = {}
    for g, (_, signature) in PRIOR.items():
        lines = lines_for(g + "0")
        c.need(digest(lines) == signature, f"Incorrect prior source {g}")
        prior[g] = lookup(lines)
    for version in window:
        slot = version["slot"]
        game = slot[0]
        marker = "- " if game == "R" else "   * "
        lines = lines_for(slot)
        end = int(version["end_line"])
        c.need(digest(lines[:end]) == version["section_sha256"], f"Different section {slot}")
        tag, date = version["tag"], version["printed_date"]
        title = f"{tag.removeprefix('v')} ({date})" if game == "R" else f"{date}: Version {tag}:"
        c.need(lines[0] == title, f"Different version or heading date {slot}")
        if slot == "W4":
            c.need(digest(lines[20:228]) == BETA_HASH, "Different beta sections")
            c.need(
                sum(text.startswith(marker) for text in lines[20:228]) == 185, "Beta entry count"
            )
        for n, text in enumerate(lines[: 228 if slot == "W4" else end], 1):
            if not text.startswith(marker):
                continue
            category = label(text, marker)
            if slot == "W4" and n > end and c.kind(category) != "F":
                continue
            ref = f"{slot}.{n}"
            c.need(ref in records, f"Unrecorded entry {ref}")
            row = records[ref]
            c.need(category == row["label"], f"Changed label {ref}")
            if "prior" in row:
                c.need(earlier(text, prior[game]) == row["prior"], f"Earlier record {ref}")
            if ref in ids:
                c.need(ids[ref] in refs(text), f"Missing ticket {ref}")
            seen.add(ref)
    c.need(seen == set(records), "Extra judgment")


def check_folder(folder):
    def load(slot):
        filename = ("W3" if slot == "W0" else slot) + ".txt"
        return (folder / filename).read_text(encoding="utf-8-sig").splitlines()

    verify(load)
