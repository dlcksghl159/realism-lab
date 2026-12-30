"""Opt-in collection of public game production bug titles. No credentials are written."""

from argparse import ArgumentParser
import json
from pathlib import Path
import subprocess

TOPICS = "2d 3d gui input i18n animation physics particles shaders rendering audio xr".split()
SOURCES = (2025, 2026)


def query(topic, year):
    return (
        f"repo:godotengine/godot is:issue label:topic:{topic} label:bug "
        f"created:{year}-01-01..{year}-09-30"
    )


def collect(dest):
    dest.mkdir(exist_ok=True, parents=True)
    for year in SOURCES:
        for topic in TOPICS:
            path = dest / f"issue-{year}-{topic}.json"
            if path.exists():
                continue
            args = [
                "gh",
                "api",
                "--method",
                "GET",
                "search/issues",
                "-f",
                "q=" + query(topic, year),
                "-f",
                "per_page=100",
                "-f",
                "sort=created",
                "-f",
                "order=desc",
                "--jq",
                "{total_count,incomplete_results,items:[.items[]|{number, title,created_at}]}",
            ]
            response = subprocess.check_output(args)
            doc = json.loads(response)
            total = doc["total_count"]
            items = doc["items"]
            if doc["incomplete_results"] or len(items) != min(100, total):
                raise RuntimeError(
                    f"Partial result for {path.name}. Check search availability."
                )
            if any(a["created_at"] < b["created_at"] for a, b in zip(items, items[1:])):
                raise RuntimeError("Unexpected ordering")
            print(path.name, len(items), total, flush=True)
            path.write_bytes(response)


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument(
        "--fetch",
        type=Path,
        required=True,
        metavar="CACHE",
        help="New local directory for public metadata",
    )
    collect(parser.parse_args().fetch)
