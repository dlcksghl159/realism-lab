#!/usr/bin/env python3
"""Fetch only explicitly requested public-domain inputs. Pin exact file sizes and SHA-256."""

import argparse
import hashlib
import json
from pathlib import Path
import re
import sys
import tempfile
import time
import urllib.parse
import urllib.request

HERE = Path(__file__).resolve().parent
CACHE = HERE.parent / ".local" / "assets"
HOST = "dl.polyhaven.org"
CLIENT = "Realism-Lab/0.1 (https://github.com/dlcksghl159/realism-lab; research inputs)"


def check_url(url):
    parsed = urllib.parse.urlsplit(url)
    if (
        parsed.netloc != HOST
        or parsed.scheme != "https"
        or not parsed.path.startswith("/file/ph-assets/")
    ):
        raise ValueError("Unexpected input origin")
    return url


class LocalOriginRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return super().redirect_request(req, fp, code, msg, headers, check_url(newurl))


def destination(asset, relative, base):
    parts = [asset, *relative.split("/")]
    if any(
        not re.fullmatch(r"[a-zA-Z0-9_-][a-zA-Z0-9_.-]*", part) or part.endswith(".")
        for part in parts
    ):
        raise ValueError(f"Invalid asset path {relative}")
    result = base.joinpath(*parts)
    if not result.resolve().is_relative_to(base.resolve()) or result.is_symlink():
        raise ValueError("Refusing path outside the asset cache or symlink destination")
    return result


def verify(path, record):
    if not path.is_file() or path.stat().st_size != record["bytes"]:
        return False
    hash = hashlib.sha256()
    with path.open("rb") as f:
        for b in iter(lambda: f.read(2**20), b""):
            hash.update(b)
    return hash.hexdigest() == record["sha256"]


def download(record, path):
    url = check_url(record["url"])
    request = urllib.request.Request(url, headers={"User-Agent": CLIENT})
    opener = urllib.request.build_opener(LocalOriginRedirect)
    path.parent.mkdir(parents=True, exist_ok=True)
    if path.exists():
        raise ValueError(f"Different existing file. Inspect it before retrying: {path.name}")
    time.sleep(0.9)
    with tempfile.TemporaryDirectory(dir=path.parent) as folder:
        scratch = Path(folder) / "partial"
        n = 0
        with opener.open(request, timeout=70) as stream, scratch.open("xb") as f:
            for part in iter(lambda: stream.read(256 * 1024), b""):
                n += len(part)
                if n > record["bytes"]:
                    raise ValueError(f"Oversized response for {url}")
                f.write(part)
        if not verify(scratch, record):
            raise ValueError(f"Asset bytes changed for {url}")
        scratch.rename(path)


def workshop_sources(manifest):
    """Reuse the exact four original locks without pulling in unrelated studies."""
    chosen = {}
    for group, name, files in [
        ("desk", "wood_table_worn", ("base.jpg", "normal.jpg", "rough.jpg")),
        ("desk", "artist_workshop", ("sky.hdr",)),
        ("bar", "american_walnut_veneer", ("base.jpg", "rough.jpg")),
        ("filter", "leather_white", ("normal.jpg", "rough.jpg")),
    ]:
        original = manifest[group][name]
        by_name = {f["path"]: f for f in original["files"]}
        chosen[name] = {**original, "files": [by_name[file] for file in files]}
    return chosen


def court_sources(manifest):
    """Combine the outdoor assets with existing sky, cliff and fabric locks."""
    chosen = dict(manifest["court"])
    for group, name, files in [
        ("harbor", "qwantani_late_afternoon_puresky_harbor", ("sky.hdr",)),
        ("harbor", "cliff_side_harbor", ("base.jpg", "normal.jpg", "surface.jpg")),
        ("filter", "leather_white", ("normal.jpg", "rough.jpg")),
        ("filter", "crepe_satin", ("normal.jpg", "rough.jpg")),
    ]:
        original = manifest[group][name]
        by_name = {f["path"]: f for f in original["files"]}
        chosen[name] = {**original, "files": [by_name[file] for file in files]}
    return chosen


def main():
    manifest = json.loads((HERE / "assets.lock.json").read_bytes())
    manifest["moon"] = workshop_sources(manifest)
    manifest["court"] = court_sources(manifest)
    manifest["tea"] = {
        name: manifest[group][name]
        for group, name in [
            ("desk", "artist_workshop"),
            ("desk", "wood_table_worn"),
            ("bar", "american_walnut_veneer"),
            ("filter", "waffle_pique_cotton"),
        ]
    }
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("studies", nargs="+", choices=list(manifest))
    action = parser.add_mutually_exclusive_group()
    action.add_argument(
        "--download", action="store_true", help="Download only missing inputs and verify hashes"
    )
    action.add_argument(
        "--check", action="store_true", help="Verify all cached bytes without downloading"
    )
    opt = parser.parse_args()
    for study in dict.fromkeys(opt.studies):
        models = manifest[study]
        size = sum(r["bytes"] for info in models.values() for r in info["files"])
        print(f"{study}   {len(models)} sources, {size / 2**20:.1f} MiB", flush=True)
        for asset, record in models.items():
            if record["license"] != "CC0-1.0":
                raise ValueError(f"Unexpected terms for {asset}")
            for f in record["files"]:
                path = destination(asset, f["path"], CACHE)
                check_url(f["url"])
                if not (opt.check or opt.download):
                    continue
                if verify(path, f):
                    continue
                if opt.check:
                    raise ValueError(f"Missing or different input {asset}/{f['path']}")
                print("   downloading", asset, f["path"], flush=True)
                download(f, path)
    if not (opt.check or opt.download):
        print("Preview only. Add --download to fetch files. See ATTRIBUTION.md.")


if __name__ == "__main__":
    try:
        main()
    except (ValueError, OSError) as e:
        print(f"fetch: {e}", file=sys.stderr)
        sys.exit(2)
