"""Opt-in metadata study. Request only small descriptors. Cache and re-use results."""

import argparse
import hashlib
import json
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
CACHE = ROOT / ".local" / "intake"
STORE = Path(__file__).resolve().parent
UA = "Realism-Lab/0.1 (https://github.com/dlcksghl159/realism-lab; glTF descriptor research)"


def fetch(url, path, limit):
    if path.exists():
        return path.read_bytes()
    if urllib.parse.urlsplit(url).hostname not in (
        "api.polyhaven.com",
        "dl.polyhaven.org",
    ) or not url.startswith("https://"):
        raise ValueError("unexpected host")
    path.parent.mkdir(parents=True, exist_ok=True)
    time.sleep(0.82)
    try:
        with urllib.request.urlopen(
            urllib.request.Request(url, headers={"User-Agent": UA}), timeout=22
        ) as response:
            data = response.read(limit + 1)
        if len(data) > limit:
            raise ValueError("descriptor too large")
        json.loads(data)
        path.write_bytes(data)
        return data
    except urllib.error.HTTPError as e:
        if e.code in (403, 429):
            raise SystemExit(f"Stopped on HTTP {e.code}; keep the partial cache.") from e
        raise


def one(asset):
    if not asset.replace("_", "").replace("-", "").isalnum():
        raise ValueError("invalid asset name")
    info = json.loads(
        fetch(
            "https://api.polyhaven.com/files/" + asset,
            CACHE / "metadata" / (asset + ".json"),
            2**22,
        )
    )
    model = info.get("gltf", {}).get("1k", {}).get("gltf")
    if not model:
        return {"status": "no_1k"}
    url = model["url"]
    if int(model.get("size", 0)) > 2**21:
        return {"status": "size_limit"}
    gltf = fetch(url, CACHE / "gltf" / (asset + ".gltf"), 2**21)
    return dict(
        status="ok",
        url=url,
        sha256=hashlib.sha256(gltf).hexdigest(),
        mask_asset=any("alpha" in k.casefold() or "opacity" in k.casefold() for k in info),
    )


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument(
        "--fetch",
        action="store_true",
        required=True,
        help="Issue live requests for the pinned list",
    )
    p.add_argument("--count", type=int, default=5)
    args = p.parse_args()
    ids = json.loads((STORE / "cohort.json").read_bytes())
    misses = 0
    out = CACHE / "index.json"
    rows = {}
    for i, item in enumerate(list(ids)[: args.count], 1):
        try:
            record = one(item)
            misses = 0
        except (OSError, ValueError, KeyError) as e:
            record = {"status": "error"}
            misses += 1
            print(item, str(e)[:90], flush=True)
        rows[item] = record
        if i % 10 == 0:
            out.write_text(json.dumps(rows, indent=2) + "\n", encoding="utf8")
            print(i, "descriptors processed", flush=True)
        if misses >= 4:
            raise SystemExit("Four consecutive errors; stopping.")
    out.write_text(json.dumps(rows, indent=2) + "\n", encoding="utf8")
    print("done", len(rows))


if __name__ == "__main__":
    main()
