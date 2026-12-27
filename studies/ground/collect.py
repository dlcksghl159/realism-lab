"""Check or fetch the frozen Poly Haven geometry-only cohort. Preview by default."""

import argparse
import csv
import json
import re
import sys
from grid import CACHE, HERE, GROUPS, ADDITIONAL

sys.path.insert(0, str(HERE.parent))
from fetch import verify, check_url, destination, download

MODELS = CACHE / "models"


def inputs(transfer=False):
    groups = ADDITIONAL if transfer else GROUPS
    records = json.loads((HERE / ("transfer.json" if transfer else "sources.json")).read_bytes())
    with (HERE.parent / "intake" / "snapshot" / "signals.csv").open(
        encoding="utf8", newline=""
    ) as f:
        intake = {
            r["asset"]: r
            for r in csv.DictReader(f)
            if r["category"] in groups and r["status"] == "ok"
        }
    if set(records) != set(intake):
        raise ValueError("Cohort does not match intake")
    for name, meta in records.items():
        if (
            meta["category"] != intake[name]["category"]
            or meta["license"] != "CC0-1.0"
            or not meta["artists"]
            or meta["source"] != "https://polyhaven.com/a/" + name
        ):
            raise ValueError("Unverified origin")
        model, geometry = meta["files"]
        if (
            model["path"] != "model.gltf"
            or model["url"] != intake[name]["url"]
            or model["sha256"] != intake[name]["sha256"]
            or not geometry["path"].endswith(".bin")
        ):
            raise ValueError("Changed inputs")
        for f in meta["files"]:
            destination(name, f["path"], MODELS)
            check_url(f["url"])
            if not 0 < f["bytes"] <= 15_000_000 or not re.fullmatch("[a-f0-9]{64}", f["sha256"]):
                raise ValueError("Unexpected input limits")
    return records


def verified(asset, meta):
    for f in meta["files"]:
        if not verify(destination(asset, f["path"], MODELS), f):
            raise ValueError(f"Missing or changed input for {asset}. Check collect.py --check")
    path = MODELS / asset / "model.gltf"
    doc = json.loads(path.read_bytes())
    data = meta["files"][1]
    if len(doc["buffers"]) != 1 or doc["buffers"][0]["uri"] != data["path"]:
        raise ValueError("Unexpected geometry URI")
    return path, doc


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    action = p.add_mutually_exclusive_group()
    action.add_argument("--download", action="store_true")
    action.add_argument("--check", action="store_true")
    p.add_argument("--transfer", action="store_true")
    args = p.parse_args()
    records = inputs(args.transfer)
    size = sum(f["bytes"] for m in records.values() for f in m["files"])
    print("Poly Haven CC0", len(records), "models", round(size / 2**20, 2), "MiB")
    if args.download or args.check:
        for name, meta in records.items():
            if args.download:
                for f in meta["files"]:
                    path = destination(name, f["path"], MODELS)
                    if not path.exists():
                        download(f, path)
            verified(name, meta)
        print("Verified all geometry and descriptors")
