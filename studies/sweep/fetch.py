"""Pin ambientCG's 1K public material archives. Never extract or execute archive contents."""

import argparse
import hashlib
import json
from pathlib import Path
import re
import time
import urllib.parse
import urllib.request
import zipfile

HERE = Path(__file__).resolve().parent
CACHE = HERE.parents[1] / ".local" / "ambient"
HOSTS = {"ambientcg.com", "acg-download.struffelproductions.com", "download.ambientcg.com"}
UA = "Realism-Lab/0.1 (https://github.com/dlcksghl159/realism-lab; directional light study)"


def safe(url):
    parts = urllib.parse.urlsplit(url)
    if parts.scheme != "https" or parts.netloc not in HOSTS:
        raise ValueError("Review the updated provider download host first")
    return url


class ProviderRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return super().redirect_request(req, fp, code, msg, headers, safe(newurl))


def read(name, entry):
    if not re.fullmatch("[a-zA-Z0-9]+", name):
        raise ValueError("Expected an asset ID")
    path = CACHE / (name + "_1K-JPG.zip")
    if (
        path.stat().st_size != entry["bytes"]
        or hashlib.sha256(path.read_bytes()).hexdigest() != entry["sha256"]
    ):
        raise ValueError(f"{name} archive differs from the manifest")
    result = {}
    with zipfile.ZipFile(path) as archive:
        for key in ("NormalGL", "Roughness"):
            member = f"{name}_1K-JPG_{key}.jpg"
            record = archive.getinfo(member)
            if record.file_size > 10 * 1024 * 1024:
                raise ValueError("Unexpected map size")
            data = archive.read(record)
            if hashlib.sha256(data).hexdigest() != entry["maps"][member]:
                raise ValueError(f"Updated map {member}")
            result[key] = data
    return result


def get(name, entry):
    if not re.fullmatch("[a-zA-Z0-9]+", name):
        raise ValueError("Expected an asset ID")
    path = CACHE / (name + "_1K-JPG.zip")
    if not path.exists():
        if entry["bytes"] > 34500000:
            raise ValueError("Unexpected size")
        time.sleep(1.1)
        request = urllib.request.Request(safe(entry["url"]), headers={"User-Agent": UA})
        client = urllib.request.build_opener(ProviderRedirect)
        with client.open(request, timeout=80) as stream:
            binary = stream.read(entry["bytes"] + 1)
        if hashlib.sha256(binary).hexdigest() != entry["sha256"]:
            raise ValueError(
                f"Provider archive changed for {name}. Check the individual map hashes before updating the lock."
            )
        with path.open("xb") as f:
            f.write(binary)
    read(name, entry)


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--download", action="store_true")
    p.add_argument("--check", action="store_true")
    args = p.parse_args()
    items = json.loads((HERE / "inputs.json").read_bytes())
    print(len(items), "archives", round(sum(d["bytes"] for d in items.values()) / 2**20, 1), "MiB")
    if args.download:
        CACHE.mkdir(exist_ok=True, parents=True)
    for item, details in items.items():
        if args.download:
            print(item, flush=True)
            get(item, details)
        elif args.check:
            read(item, details)
    if not (args.check or args.download):
        print("Preview only. Add --download to obtain public-domain inputs.")
