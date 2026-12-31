"""Replay the published decisions using only the local files by default."""

import argparse
import csv
import hashlib
import re
from collections import Counter, defaultdict
from pathlib import Path
from urllib.request import urlopen

HERE = Path(__file__).resolve().parent
SERIES = {"T": "13", "W": "1.18"}
TABLES = {"T": "openttd", "W": "wesnoth"}

# The nine files were locked before the extra tests were scored.
LOCKS = {
    "before.md": "c677ff6b3103c1aab86900b7144e5dee66fbd5025d19b9dadae708154ccb34e2",
    "first.md": "26a27dc674f749856d69bb641ec2a7ddb4530502b26267f7abdf08cf82a7eb3c",
    "second.md": "3f365ad32a588c2646e66fdf8dadea8c15a9b25cf8b2721c7ac34f3e89acdea0",
    "openttd-13.1.tsv": "64c92d4d79be831aad24da648dd10a464410aae131a28b282c1444d0cf3d3ccd",
    "openttd-13.2.tsv": "d4a35765af41252d1b38625de8dd43c348eeef034fee39859788600c655a3e36",
    "wesnoth-1.18.1.tsv": "2077240996711f2bfeddbe60cd342894638fb36ea487113699e9cd0f54629510",
    "wesnoth-1.18.2.tsv": "8c0a6603b192a78bb87e8cdba9a1959337f4e46aea72f055257b82079388b793",
    "discovery.md": "03b9a9564a6c61253fb9c1d7227497ead9c5715f8e163b0b45efc833b74f307c",
    "links.tsv": "efb2f10374cb75a67ff99e77237e3918e9e8dea8c4c50eb60b8f5e339a101e8f",
}


def read(name):
    return (HERE / name).read_text(encoding="utf-8")


def rows(name):
    return list(csv.DictReader(read(name).splitlines(), delimiter="\t"))


def digest(data):
    return hashlib.sha256(data).hexdigest()


def verify_source(base, version, section, item_lines):
    """Read only the pinned first section through the last numbered line."""
    address = base.split("?")[0].replace("github.com/", "raw.githubusercontent.com/")
    with urlopen(address.replace("/blob/", "/"), timeout=25) as response:
        raw = b"".join(response.readline() for _ in range(int(section["last_line"])))
    assert digest(raw) == section["sha256"], version
    lines = raw.decode("utf-8").splitlines()
    assert version in lines[0] and len(lines) == int(section["last_line"])
    if base.endswith(".txt"):
        positions = [i for i, s in enumerate(lines, 1) if i > 2 and s and not s[0].isspace()]
    else:
        # Campaign labels precede a more deeply indented bullet.
        indent = [len(s) - len(s.lstrip()) if s.lstrip().startswith("* ") else -1
                  for s in lines] + [-1]
        positions = [i for i in range(1, len(lines) + 1)
                     if indent[i - 1] >= 0 and indent[i] <= indent[i - 1]]
    assert positions == item_lines, version


def inventory(online):
    for name, expected in LOCKS.items():
        assert digest(read(name).encode()) == expected, name
    pinned = re.findall(
        r"\[([0-9.]+) L1–(\d+)\]\((https://github\.com/[^#]+)#L1-L\2\)"
        r" \| (\d+) \| (\d+|Follow-up) \|", read("discovery.md")
    )
    sections = {s["release"]: s for s in rows("sections.tsv")}
    versions = {f"{s}.{i}" for s in SERIES.values() for i in range(1, 5)}
    assert set(sections) == {p[0] for p in pinned} == versions
    assert len(pinned) == len(rows("sections.tsv")) == 8

    bases, lines, groups = {}, {}, {}
    for version, end, base, n, count in pinned:
        info = sections[version]
        line_numbers = list(map(int, info["item_lines"].split(",")))
        assert end == info["last_line"] and int(end) == max(line_numbers)
        assert line_numbers == sorted(set(line_numbers)) and len(line_numbers) == int(n)
        bases[version], lines[version] = base, line_numbers
        if online:
            verify_source(base, version, info, line_numbers)
        prefix, number = version.rsplit(".", 1)
        game = next(k for k, v in SERIES.items() if v == prefix)
        if int(number) > 2:
            assert count == "Follow-up"
            continue
        source = rows(f"{TABLES[game]}-{version}.tsv")
        codes = set()
        for record in source:
            line = int(record["line"])
            code = f"{game}{number}.{line:02}"
            assert record["id"] == code and line in line_numbers and all(record.values())
            codes.add(code)
        assert len(codes) == len(source) == int(count)
        groups[version] = codes
    assert sum(map(len, lines.values())) == 108
    assert sum(map(len, groups.values())) == 20
    return bases, lines, groups


def review(bases, lines, groups):
    expected = {}
    for start, anchors in groups.items():
        prefix, i = start.rsplit(".", 1)
        for anchor in anchors:
            for horizon in (1, 2):
                expected[anchor, f"{prefix}.{int(i) + horizon}"] = start

    refs = defaultdict(set)
    item_keys, doubts = set(), set()
    links = rows("links.tsv")
    for link in links:
        anchor, later, line = link["anchor"], link["release"], link["lines"]
        start = expected[anchor, later]
        assert link["anchor_source"] == bases[start] + "#L" + str(int(anchor[3:]))
        assert link["later_source"] == bases[later] + "#L" + line.replace("-", "-L")
        assert not link["condition"] and not link["stated_or_new"]  # No strict matches.
        assert line not in refs[anchor, later]
        refs[anchor, later].add(line)
        if link["decision"] == "no mention":
            assert line == f"1-{max(lines[later])}"
        else:
            assert int(line) in lines[later]
            item_keys.add((later, line))
            if link["decision"] == "doubtful":
                doubts.add((anchor, later, line))
    assert refs.keys() == expected.keys() and len(refs) == 40
    assert all(len(v) == 1 or all(x.isdigit() for x in v) for v in refs.values())
    assert Counter(x["decision"] for x in links) == {
        "no mention": 30, "related": 12, "requirement": 1, "doubtful": 2
    }
    assert len(item_keys) == 11
    scored = rows("scores.tsv")
    assert len(scored) == len(doubts) == 2
    assert {(s["anchor"], s["release"], s["line"]) for s in scored} == doubts
    assert {s["case"]: s["anchor"] for s in scored} == {
        "padding": "T1.06", "toolbar": "T2.15"
    }
    assert all(s["condition"] and s["reason"] for s in scored)
    assert all(s["literal"] == "new" and s["with_test"] == "missed" for s in scored)
    return scored


def assign(links):
    """Assign each source line before considering the proposed test."""
    result = {}
    for link in sorted(links, key=lambda x: (-int(x["anchor"][1]), int(x["anchor"][3:]))):
        result.setdefault((link["release"], link["line"]), link)
    return list(result.values())


def horizon(anchors, selected, n):
    return [r for r in selected if r["anchor"] in anchors
            and int(r["release"].split(".")[-1]) - int(r["anchor"][1]) <= n]


def counts(anchors, selected):
    if not anchors:
        return ["NA"] * 8
    results, missed = [], []
    for n in (1, 2):
        links = horizon(anchors, selected, n)
        literal = {x["anchor"] for x in links if x["literal"] == "new"}
        after = {x["anchor"] for x in links if x["with_test"] == "missed"}
        items = {(x["release"], x["line"]) for x in links}
        assert after <= literal
        results.extend([len(items), len(literal), len(after)])
        missed.append(after)
    assert missed[0] <= missed[1]
    later = [x for x in selected if x["anchor"] in missed[0]
             and int(x["release"].split(".")[-1]) == int(x["anchor"][1]) + 2]
    return results + [len(missed[1] - missed[0]), len(later)]


def table(groups, scored):
    output = ["reading\tassignment\tstart\tanchors\titems_1\tabsent_1\tmissed_1"
              "\titems_2\tabsent_2\tmissed_2\tgain\tlater_items_for_prior_misses"]
    totals = {}
    for reading in ("strict", "padding", "toolbar", "both"):
        # All strict links were ruled out in the locked ledger.
        accepted = [x for x in scored if reading in ("both", x["case"])]
        for rule, links in (("all", accepted), ("latest", assign(accepted))):
            for start, anchors in {**groups, "all": set().union(*groups.values())}.items():
                cells = counts(anchors, links)
                output.append("\t".join(map(str, [reading, rule, start, len(anchors), *cells])))
                if start == "all":
                    totals[reading, rule] = cells
    for reading, (first, second) in {
        "strict": (0, 0), "padding": (1, 1), "toolbar": (0, 1), "both": (1, 2)
    }.items():
        for rule in ("all", "latest"):
            assert totals[reading, rule] == [first] * 3 + [second] * 3 + [second - first, 0]
    # Post hoc exclusion of three debatable simulation cases in the intake notes.
    subset = set().union(*groups.values()) - {"T1.12", "T2.19", "T2.28"}
    assert len(subset) == 17
    assert counts(subset, scored) == totals["both", "all"]
    return "\n".join(output) + "\n"


def examples():
    # Synthetic shared note, tied release numbers, anticipated case and repeated miss.
    a = dict(anchor="T1.06", release="13.3", line="3", literal="new", with_test="missed")
    b = dict(a, anchor="T2.15", with_test="anticipated")
    c = dict(a, anchor="T2.14")
    assert assign([a, b, c]) == assign([c, b, a]) == [c]
    assert counts({"T2.15"}, [b]) == [1, 1, 0, 1, 1, 0, 0, 0]
    assert counts({"T1.06"}, [a, dict(a, release="13.2")]) == [1, 1, 1, 2, 1, 1, 0, 1]
    assert counts(set(), []) == ["NA"] * 8

    # Original toolbar example. Tab closes both menus. Only one commits the preview.
    def next_click(commit_on_blur):
        active, highlighted, stock = "Inspect", "Beacon", 3
        if commit_on_blur:
            active = highlighted
        return active, stock - int(active == "Beacon")

    assert next_click(False) == ("Inspect", 3)
    assert next_click(True) == ("Beacon", 2)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--sources", action="store_true", help="also verify the eight pinned sections")
    parser.add_argument("--table", action="store_true", help="print regenerated totals to stdout")
    options = parser.parse_args()
    if not __debug__:
        raise SystemExit("Run without -O to enable checks")
    bases, lines, groups = inventory(options.sources)
    scored = review(bases, lines, groups)
    examples()
    result = table(groups, scored)
    if options.table:
        print(result, end="")
        return
    assert result == read("totals.tsv"), "The published totals differ from the replay"
    print("Verified 8 releases, 108 entries, 20 anchors, 40 comparisons and all totals.")
    if options.sources:
        print("All eight source sections match the published hashes and item lines.")


if __name__ == "__main__":
    main()
