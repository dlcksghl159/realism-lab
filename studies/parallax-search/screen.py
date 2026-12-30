"""Paired field-note retrieval and an exact finite reading policy. No network or writes."""

import csv
import json
import runpy
import unicodedata
from collections import Counter, defaultdict
from fractions import Fraction
from functools import lru_cache
from hashlib import sha256
from itertools import combinations
from math import comb
from pathlib import Path


HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
FAMILIES = "PRMDC"
PASS = "-"
OUTCOMES = FAMILIES + PASS
BASE = "en.camera"
CHECKS = {
    "en.start": ("en", "view"),
    "zh-Hans.rig": ("zh-Hans", "摄像机"),
    "zh-Hant.rig": ("zh-Hant", "攝影機"),
    "zh-Hans.photo": ("zh-Hans", "相机"),
    "zh-Hant.photo": ("zh-Hant", "相機"),
}


def need(ok, message):
    if not ok:
        raise ValueError(message)


def rank(key, label):
    return sha256(f"parallax-search-1|{key}|{label}".encode()).hexdigest()


def read_tsv(path, columns):
    with path.open(encoding="utf8", newline="") as inp:
        rows = csv.reader(inp, delimiter="\t", quoting=csv.QUOTE_NONE)
        need(next(rows) == columns.split(), f"Wrong header in {path}")
        data = list(rows)
    need(all(len(row) == len(columns.split()) and all(row) for row in data), str(path))
    return data


def digest(rows):
    return sha256("".join("\t".join(r) + "\n" for r in rows).encode()).hexdigest()


def joined(rows, ids):
    need([row[0] for row in rows] == ids, "Mismatched ID order")
    return {key: (title, body) for key, title, body in rows}


def normalize(value):
    folded = unicodedata.normalize("NFKC", value).casefold()
    cleaned = "".join(
        c if c.isalnum() or unicodedata.category(c).startswith("M") else " " for c in folded
    )
    return " ".join(cleaned.split())


def load():
    inputs = dict(read_tsv(HERE / "inputs.tsv", "input sha256"))
    for filename in ("queries.tsv", "judgments.tsv", "design.md", "paired.md", "cabinet-plan.md"):
        raw = (HERE / filename).read_text(encoding="utf8")
        need(sha256(raw.encode()).hexdigest() == inputs[filename], f"Review {filename}")
    catalog = json.loads((ROOT / "docs/notebook.json").read_bytes())
    module = ROOT / "skills/realism-lab/scripts/notes.py"
    notes = runpy.run_path(str(module))["read_notes"]()
    need(notes == catalog, "English source differs from offline notes")
    ids = [r["id"] for r in notes]
    need(len(ids) == len(set(ids)) == 1000, "Expected 1000 distinct ID pairs")
    data = [[r[k] for k in ("id", "topic", "tag", "en")] for r in notes]
    need(inputs["en"] == digest(data), "English exercise or topic changed")
    editions = {"en": {key: (title, test) for key, _, title, test in data}}
    terms = {}
    for tag, camera, view in read_tsv(HERE / "queries.tsv", "edition camera view"):
        terms[tag + ".camera"] = tag, camera
        terms[tag + ".view"] = tag, view
        if tag != "en":
            path = ROOT / "docs/library/text" / (tag + ".tsv")
            raw = read_tsv(path, "id title test")
            editions[tag] = joined(raw, ids)
            need(digest(raw) == inputs[tag], f"Edition {tag} changed")
    need(len(terms) == 18 and len(editions) == 9, "Expected nine editions")
    split = sorted(ids, key=lambda i: rank("split", i))
    judgments = joined(read_tsv(HERE / "judgments.tsv", "id action note"), split[500:])
    labels = {i: code for i, (code, _) in judgments.items()}
    need(set(labels.values()).issubset(OUTCOMES + FAMILIES.lower()), "Bad label")
    topics = defaultdict(list)
    topic = {r["id"]: r["topic"] for r in notes}
    for i in labels:
        topics[topic[i]].append(i)
    return editions, terms, labels, topics, split[:500]


def identify(edition, ids, word, start=False):
    """A nonempty flag records where a query occurs, once per ID."""
    needle = normalize(word)
    need(bool(needle), "Empty query")
    flags = {}
    for key in ids:
        fields = map(normalize, edition[key])
        flags[key] = "".join(
            flag
            for flag, text in zip("TB", fields)
            if (" " + needle in " " + text if start else needle in text)
        )
    return flags


def allocations(counts, n):
    """All allocations of n different IDs across five families and a reject bin."""
    if len(counts) == 1:
        if n <= counts[0]:
            yield (n,), comb(counts[0], n)
        return
    for k in range(max(0, n - sum(counts[1:])), min(counts[0], n) + 1):
        for rest, ways in allocations(counts[1:], n - k):
            yield (k, *rest), comb(counts[0], k) * ways


def top(counts):
    peak = max(counts)
    return "/".join(c for c, count in zip(OUTCOMES, counts) if count == peak) if peak else PASS


@lru_cache(maxsize=None)
def lottery(counts, budget):
    total = sum(counts)
    draws = min(budget, total)
    ways = comb(total, draws)
    choices = Counter()
    seen = 0
    for bins, weight in allocations(counts, draws):
        eligible = bins[:-1]
        best = max(eligible)
        choice = PASS
        if best >= 2 and eligible.count(best) == 1:
            choice = FAMILIES[eligible.index(best)]
        choices[choice] += weight
        seen += sum(bool(k) for k in eligible) * weight
    need(sum(choices.values()) == ways, "Lost a reading order")
    closed = sum(ways - comb(total - n, draws) for n in counts[:-1])
    need(closed == seen, "Breadth disagrees with the absence formula")
    return ways, seen, tuple(choices[k] for k in OUTCOMES)


def shifted(topics, possible, donor):
    """New eligible IDs after breaking correspondence, preserving donor hits per topic."""
    exact = Fraction()
    for ids in topics.values():
        n = len(ids)
        need(n > 1, "Need at least two IDs per topic")
        # O(n) expectation checked against all nonzero shifts on this small shelf.
        targets = [j for j, key in enumerate(ids) if key in possible]
        hits = sum(key in donor for key in ids)
        count = sum(hits - (ids[j] in donor) for j in targets)
        brute = sum(ids[(j + s) % n] in donor for j in targets for s in range(1, n))
        need(count == brute, "Wrong rotation count")
        exact += Fraction(count, n - 1)
    return exact


def verify_policy():
    for names in ("", "P", "PP", "PPMM", "PRMDC---", "PPRRMMMDC----"):
        counts = tuple(names.count(c) for c in OUTCOMES)
        for reads in (2, 4, 8):
            selectors = Counter()
            seen = 0
            for group in combinations(names, min(reads, len(names))):
                votes = Counter(group)
                votes.pop(PASS, None)
                seen += len(votes)
                best = votes.most_common(2)
                result = PASS
                if best and best[0][1] >= 2 and (len(best) == 1 or best[1][1] < best[0][1]):
                    result = best[0][0]
                selectors[result] += 1
            need(
                lottery(counts, reads)
                == (sum(selectors.values()), seen, tuple(selectors[k] for k in OUTCOMES)),
                "Brute force draw disagrees",
            )
    need(lottery((2, 2, 0, 0, 0, 0), 4)[2][-1] == 1, "A tie should defer")
    try:
        joined([("y", "c", "d"), ("x", "a", "b")], ["x", "y"])
    except ValueError:
        pass
    else:
        raise ValueError("Swapped translation was accepted")


def render_table(table):
    return "".join("\t".join(map(str, row)) + "\n" for row in table)


def queue(labels, pools):
    """Disjoint tiers, preserving each item's earliest opportunity."""
    camera = set().union(*(p for k, p in pools.items() if k.endswith(".camera") and k != BASE))
    view = set().union(*(p for k, p in pools.items() if k.endswith(".view") and k != "en.view"))
    base = pools[BASE]
    excluded = base | pools["en.view"]
    tiers = [
        camera - excluded,
        view - camera - excluded,
        (camera | view) & (pools["en.view"] - base),
    ]
    for no, pool in enumerate(tiers, 1):
        for family in "PMDRC":
            keys = (key for key in pool if labels[key] == family)
            for key in sorted(keys, key=lambda i: rank("read", i)):
                yield no, family, key


def screen():
    verify_policy()
    data, terms, labels, topics, dev = load()
    terms.update(CHECKS)
    checks = {"zh-Hans.camera": 34, "zh-Hant.camera": 29, "zh-Hans.rig": 0, "zh-Hant.rig": 14}
    for key, expected in checks.items():
        tag, word = terms[key]
        need(sum(map(bool, identify(data[tag], dev, word).values())) == expected, key)
    flags = {
        k: identify(data[lang], labels, term, k == "en.start") for k, (lang, term) in terms.items()
    }
    pools = {k: {i for i in labels if f[i]} for k, f in flags.items()}
    bodies = {k: {i for i in labels if "B" in f[i]} for k, f in flags.items()}
    eligible = {i for i, code in labels.items() if code in FAMILIES}
    base = pools[BASE]
    matched = [["id", "action", "tier", "order", *terms]]
    order = {key: (t, j) for j, (t, _, key) in enumerate(queue(labels, pools), 1)}
    for i, action in labels.items():
        if i in eligible or any(f[i] for f in flags.values()):
            rank_info = order.get(i, (PASS, PASS))
            matched.append([i, action, *rank_info, *(f[i] or PASS for f in flags.values())])
    broken = [
        ["word", "total", "added", "lost", "eligible_added", "eligible_lost", "rotated_added"]
    ]
    ledger = [
        [
            "word",
            "pool",
            "test",
            "budget",
            "N",
            "eligible",
            *FAMILIES,
            "subsets",
            "breadth_sum",
            *("pick_" + c for c in FAMILIES),
            "defer",
            "mean_breadth",
            "mode",
            "lead",
        ]
    ]
    for word, donor in pools.items():
        extra = eligible & (donor - base)
        rotated = shifted(topics, eligible - base, donor)
        if word == BASE:
            need(not extra and rotated > 0, "Duplicate probe control")
        broken.append(
            [
                word,
                len(donor),
                len(donor - base),
                len(base - donor),
                len(extra),
                len(eligible & (base - donor)),
                f"{float(rotated):.4f}",
            ]
        )
        for test in ("strict", "body", "broad"):
            selected = bodies if test == "body" else pools
            second = selected[word]
            for mode, pool in (("alone", second), ("union", selected[BASE] | second)):
                actions = [labels[i].upper() if test == "broad" else labels[i] for i in pool]
                counts = tuple(actions.count(c) for c in FAMILIES)
                good = sum(counts)
                for budget in (2, 4, 8) if test == "strict" else (4,):
                    draws, seen, choices = lottery((*counts, len(pool) - good), budget)
                    ledger.append(
                        [
                            word,
                            mode,
                            test,
                            budget,
                            len(pool),
                            good,
                            *counts,
                            draws,
                            seen,
                            *choices,
                            f"{seen / draws:.4f}",
                            top(choices),
                            top(choices[:-1]),
                        ]
                    )
    return {
        "matches.tsv": render_table(matched),
        "alignment.tsv": render_table(broken),
        "draws.tsv": render_table(ledger),
    }
