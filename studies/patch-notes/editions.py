"""Index the release lists. Optional re-reading uses local GitHub release JSON only."""

import csv
import hashlib
import json
import re
from dataclasses import dataclass
from pathlib import Path

HERE = Path(__file__).resolve().parent
PROJECTS = {"B": "BrogueCE/BrogueCE", "P": "pioneerspacesim/pioneer"}
CALLS = "RASX"
TAG = re.compile(r"^[*-](?:\s|$)")


def require(test, message):
    if not test:
        raise ValueError(message)


def rows(filename):
    with (HERE / filename).open(encoding="utf8", newline="") as data:
        yield from csv.DictReader(data, delimiter="\t")


@dataclass(frozen=True)
class Edition:
    release: str
    project: str
    tag: str
    published_utc: str
    files: int
    release_id: int
    lines: int
    sha256: str

    @property
    def year(self):
        return int(self.published_utc[:4])

    @property
    def url(self):
        return f"https://github.com/{PROJECTS[self.project]}/releases/tag/{self.tag}"


@dataclass(frozen=True)
class Item:
    release: str
    line: int
    end: int
    refs: tuple[int, ...]
    tags: tuple[str, ...]
    test: str
    alternative: str
    repair: bool
    reading: str


def editions():
    result = {}
    counts = {}
    for r in rows("calendar.tsv"):
        k = r["release"]
        year = int(r["published_utc"][:4])
        project = r["project"]
        require(project in PROJECTS and int(r["files"]) > 0, f"Invalid project or files {k}")
        counts[year, project] = counts.get((year, project), 0) + 1
        if k == "-":
            require(year == 2025, f"Unexpected omission {r}")
            continue
        require(k not in result and k.startswith(project), f"Invalid key {k}")
        for field in ("files", "release_id", "lines"):
            r[field] = int(r[field])
        require(re.fullmatch("[a-f0-9]{64}", r["sha256"]), f"Invalid body digest for {k}")
        result[k] = Edition(**r)
    anchor = max(
        year
        for year in range(2023, 2026)
        if all(counts.get((year, project), 0) >= 2 for project in PROJECTS)
    )
    require(anchor == 2024 and len(result) == 8, "Wrong calendar window")
    return result


def split(text):
    return () if text == "-" else tuple(text.split(","))


def items(catalog):
    by_release = {k: [] for k in catalog}
    for r in rows("items.tsv"):
        k = r["release"]
        i = int(r["line"])
        j = int(r["end"])
        dest = by_release[k]
        message = f"Check item {k} line {i}"
        require(1 <= i <= j <= catalog[k].lines and (not dest or i > dest[-1].end), message)
        require(r["test"] in set(CALLS) and r["alternative"] in set(CALLS + "-"), message)
        require(r["test"] != r["alternative"] and r["repair"] in {"Y", "-"}, message)
        require(r["reading"] and r["reading"].strip() == r["reading"], message)
        refs = tuple(map(int, split(r["refs"])))
        tags = split(r["tags"])
        require(refs == tuple(sorted(set(refs))) and len(tags) == len(set(tags)), message)
        dest.append(
            Item(k, i, j, refs, tags, r["test"], r["alternative"], r["repair"] == "Y", r["reading"])
        )
    require(all(by_release.values()), "Empty release list")
    return by_release


def extract(source, patterns, signals):
    """The eight bodies use indented continuation lines and no blank lines inside a bullet."""
    lines = source.splitlines()
    for i, line in enumerate(lines):
        if not TAG.match(line):
            continue
        stop = i + 1
        while stop < len(lines) and lines[stop].strip() and lines[stop][0].isspace():
            stop += 1
        note = "\n".join(lines[i:stop])
        refs = tuple(sorted({int(s) for s in re.findall(r"#(\d+)", note)}))
        yield i + 1, stop, refs, tuple(signals(note, patterns))


def verify_source(path, edition, group, patterns, signals):
    raw = json.loads(path.read_bytes())
    expected = (edition.tag, edition.published_utc, edition.release_id, False, False, edition.url)
    keys = ("tag_name", "published_at", "id", "draft", "prerelease", "html_url")
    require(tuple(raw[k] for k in keys) == expected, f"Release metadata changed in {path}")
    require(len(raw["assets"]) == edition.files, f"Different attachment count in {path}")
    body = raw["body"].replace("\r\n", "\n")
    actual = hashlib.sha256(body.encode("utf8")).hexdigest()
    require(actual == edition.sha256, f"Release text changed in {path}")
    require(len(body.splitlines()) == edition.lines, f"Different line total in {path}")
    observed = list(extract(body, patterns, signals))
    require(
        observed == [(i.line, i.end, i.refs, i.tags) for i in group], f"List mismatch in {path}"
    )
    covered = {line for i in group for line in range(i.line, i.end + 1)}
    return sum(
        1 for idx, line in enumerate(body.splitlines(), 1) if line.strip() and idx not in covered
    )
