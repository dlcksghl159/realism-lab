"""Opt-in paired sampling frame. Run analyze.py on a cache before comparing snapshots."""

import argparse
import hashlib
import json
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

VENUES = {
    "CG": "0097-8493",
    "TVC": "0178-2789",
    "CAVW": "1546-4261",
    "TVCG": "1077-2626",
    "CVM": "2096-0433",
    "CGF": "0167-7055",
    "TOG": "0730-0301",
}
PERIODS = (2014, 2017, 2020, 2023)
ARMS = ("sample", "cited")
LIMIT = 100
SEED = 42113
HERE = Path(__file__).resolve().parent
TEMP = HERE.parents[1] / ".local" / "discovery"


def samples():
    for index, (name, issn) in enumerate(VENUES.items()):
        for year in PERIODS:
            for arm in ARMS:
                params = {
                    "filter": f"primary_location.source.issn:{issn},has_abstract:true,has_doi:true,from_publication_date:{year}-01-01,to_publication_date:{year + 2}-12-31",
                    "per_page": LIMIT,
                    "select": "id,doi,title,publication_year,cited_by_count,primary_location,referenced_works,abstract_inverted_index",
                }
                if arm == "sample":
                    params.update(sample=LIMIT, seed=SEED + index * 100 + year)
                else:
                    params.update(sort="cited_by_count:desc")
                yield (
                    f"{name}-{year}-{arm}",
                    "https://api.openalex.org/works?" + urllib.parse.urlencode(params),
                )


def collect():
    TEMP.mkdir(exist_ok=True, parents=True)
    receipts = {}
    for tag, url in samples():
        f = TEMP / (tag + ".json")
        if not f.exists():
            time.sleep(1.25)
            req = urllib.request.Request(
                url,
                headers={
                    "User-Agent": "Realism-Lab/0.1 (https://github.com/dlcksghl159/realism-lab)"
                },
            )
            try:
                with urllib.request.urlopen(req, timeout=40) as r:
                    body = r.read()
            except urllib.error.HTTPError as e:
                print(e.code, e.read(160), tag, flush=True)
                raise
            check = json.loads(body)
            assert "results" in check
            f.write_bytes(body)
        rows = json.loads(f.read_bytes())["results"]
        receipts[tag] = {
            "url": url,
            "count": len(rows),
            "sha256": hashlib.sha256(f.read_bytes()).hexdigest(),
        }
        venue = rows[0]["primary_location"]["source"]["display_name"] if rows else "empty"
        print(tag, len(rows), venue, flush=True)
    (TEMP / "queries.json").write_text(json.dumps(receipts, indent=2) + "\n", encoding="utf8")


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument(
        "--fetch",
        action="store_true",
        required=True,
        help="Request 56 public metadata pages. Stop on server errors.",
    )
    p.parse_args()
    collect()
