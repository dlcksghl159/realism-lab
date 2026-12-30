"""Recollect public metadata on request. Keep heading strings in a private cache."""

from argparse import ArgumentParser
from collections import Counter
from hashlib import sha256
from html import unescape
import json
from pathlib import Path
import re
import unicodedata
from urllib.request import Request, urlopen

from issues import TOPICS, SOURCES, collect, query

HERE = Path(__file__).resolve().parent
SITES = json.loads((HERE / "indexes.json").read_bytes())


def get_pages(dest):
    dest.mkdir(exist_ok=True, parents=True)
    for key, url in SITES.items():
        path = dest / key
        if not path.exists():
            req = Request(
                url,
                headers={
                    "User-Agent": "realism-lab metadata study (+https://github.com/dlcksghl159/realism-lab)",
                    "Accept": "text/html, application/json, */*",
                },
            )
            with urlopen(req, timeout=35) as f:
                raw = f.read(16_000_001)
            if len(raw) > 16_000_000:
                raise ValueError(f"{key} unexpectedly large")
            path.write_bytes(raw)


def title(raw):
    return " ".join(unescape(re.sub("<[^>]+>", " ", raw)).split())


def normalized(text):
    return " ".join(unicodedata.normalize("NFKC", text).casefold().split())


def fingerprint(raw):
    return sha256(raw).hexdigest()


def extract(dest):
    rows, receipts = {}, {}

    def read(key):
        raw = (dest / key).read_bytes()
        receipts[key] = {"sha256": fingerprint(raw)}
        return raw.decode("utf8")

    def add(stream, year, uid, caption, group="", duplicate=None):
        if not caption.strip() or not uid:
            raise ValueError((stream, year, uid))
        key = stream, year, duplicate or uid
        item = rows.setdefault(
            key, dict(stream=stream, year=year, title=caption, ids=[], groups=[])
        )
        if normalized(caption) != normalized(item["title"]):
            raise ValueError(f"Conflicting titles for {uid}")
        item["ids"].append(uid)
        if group and group not in item["groups"]:
            item["groups"].append(group)

    for year in SOURCES:
        part = str(year % 100)
        key = "gdc" + part
        cards = re.findall(r'<a class="session_item[^"]*"(.*?)</a>', read(key), re.S)
        for card in cards:
            caption = title(re.search(r"<strong>(.*?)</strong>", card, re.S)[1])
            uid = re.search(r"/play/(\d+)/", card)[1]
            track = title(
                re.search(r'<span class="track_name">(.*?)</span>', card, re.S)[1]
            )
            add("GDC", year, uid, caption, track, normalized(caption))
        receipts[key]["count"] = len(cards)

        total, expected = 0, None
        for key in SITES:
            if not key.startswith("jp" + part):
                continue
            page = read(key)
            count = int(re.search('search-count__total">/(\\d+)', page)[1])
            if expected is None:
                expected = count
            if count != expected:
                raise ValueError("CEDEC total changed during collection")
            cards = re.findall(
                r'/cedil_sessions/view/(\d+)\?[^"]+" class="c-session-card"(.*?)</a>',
                page,
                re.S,
            )
            for uid, card in cards:
                caption = title(
                    re.search(
                        r'<h3 class="c-session-card__title">(.*?)</h3>', card, re.S
                    )[1]
                )
                group = re.findall(
                    r'<span class="c-tag --session">(.*?)</span>', card, re.S
                )
                add(
                    "CEDEC",
                    year,
                    uid,
                    caption,
                    ",".join(map(title, group[1:])),
                    normalized(caption),
                )
            total += len(cards)
            receipts[key]["count"] = len(cards)
        if total != expected:
            raise ValueError("Verify CEDEC pages and index membership")

        key = "i3d" + part
        page = read(key)
        cards = page.split("<dt>")[1:]
        for card in cards:
            caption = title(card.split("</dt>")[0])
            href = re.search(r'<a href="([^"]+)">DOI link', card)[1]
            item = re.sub(
                r"^https://(dl.acm.org/doi/|doi.org/|jcgt.org/published/)", "", href
            ).strip("/")
            add("I3D", year, item, caption)
        receipts[key]["count"] = len(cards)

        key = "pac" + part
        msg = json.loads(read(key))["message"]
        if msg["total-results"] != len(msg["items"]):
            raise ValueError("Check Crossref pagination")
        volume, issue = {2025: ("9", "6"), 2026: ("10", "7")}[year]
        count = 0
        for row in msg["items"]:
            if (row.get("volume"), row.get("issue")) != (volume, issue):
                continue
            if row["DOI"] == "10.1145/3831109":
                continue  # Editorial
            add("PLAY", year, row["DOI"], row["title"][0])
            count += 1
        receipts[key]["count"] = count

        for topic in TOPICS:
            key = f"issue-{year}-{topic}.json"
            payload = json.loads(read(key))
            for record in payload["items"]:
                add("Godot", year, str(record["number"]), record["title"], topic)
            receipts[key].update(
                query=query(topic, year),
                total=payload["total_count"],
                count=len(payload["items"]),
            )

    page = read("GAG")
    links = re.findall(
        r'<li class="icon">[^<]*<svg.*?</svg>\s*<a href="([^"]+)"[^>]*>(.*?)</a>',
        page,
        re.S,
    )
    receipts["GAG"]["count"] = len(links)
    if len(links) != page.count('<li class="icon">'):
        raise ValueError("Check full list format")
    for i, (href, label) in enumerate(links, 1):
        add("Access", 0, str(i), title(label), duplicate=href)
    if any(not r["count"] for r in receipts.values()):
        raise ValueError("Empty input")
    return list(rows.values()), receipts


def run():
    p = ArgumentParser(description=__doc__)
    p.add_argument("folder", type=Path, help="Local cache outside the published study")
    p.add_argument(
        "--fetch",
        action="store_true",
        help="Use network and GitHub CLI to fetch missing indexes",
    )
    args = p.parse_args()
    if args.fetch:
        get_pages(args.folder)
        collect(args.folder)
    rows, receipts = extract(args.folder)
    for name, value in (("headings", rows), ("queries", receipts)):
        (args.folder / (name + ".json")).write_bytes(
            (
                json.dumps(value, ensure_ascii=False, indent=2, sort_keys=True) + "\n"
            ).encode()
        )
    print(len(rows), Counter((r["stream"], r["year"]) for r in rows))


if __name__ == "__main__":
    run()
