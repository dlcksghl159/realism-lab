"""Query the RGL processed RGB measurements with the Mitsuba scalar plugin."""

import argparse
import csv
import hashlib
import json
import math
from pathlib import Path
import re
import time
import urllib.request

from model import ALL

HERE = Path(__file__).resolve().parent
CACHE = HERE.parents[1] / ".local" / "reflect"
ORIGIN = "https://d38rqfq1h7iukm.cloudfront.net/media/materials/"


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        raise ValueError("Changed material host. Inspect the provider first.")


def input_file(name, row, download):
    if not re.fullmatch("[a-z0-9_]+", name):
        raise ValueError("Invalid material ID")
    filename = name + "_rgb.bsdf"
    url = ORIGIN + name + "/" + filename
    if row["url"] != url or not 1 <= row["bytes"] <= 10**7:
        raise ValueError("Unexpected input")
    path = CACHE / filename
    if not path.exists() and download:
        time.sleep(1.1)
        req = urllib.request.Request(
            url,
            headers={
                "User-Agent": "Realism-Lab/0.1 (https://github.com/dlcksghl159/realism-lab; RGB material evaluation)"
            },
        )
        with urllib.request.build_opener(NoRedirect).open(req, timeout=75) as f:
            data = f.read(row["bytes"] + 1)
        if len(data) != row["bytes"] or hashlib.sha256(data).hexdigest() != row["sha256"]:
            raise ValueError(f"Provider file has changed for {name}")
        with path.open("xb") as f:
            f.write(data)
    if (
        path.is_symlink()
        or path.stat().st_size != row["bytes"]
        or hashlib.sha256(path.read_bytes()).hexdigest() != row["sha256"]
    ):
        raise ValueError(f"Check local file for {name}")
    return path


def sample(inputs):
    import mitsuba as mi

    mi.set_variant("scalar_rgb")

    def vec(elevation, axis):
        theta, phi = math.radians(elevation), math.radians(axis)
        return mi.Vector3f(
            math.sin(theta) * math.cos(phi), math.sin(theta) * math.sin(phi), math.cos(theta)
        )

    ctx = mi.BSDFContext()
    si = mi.SurfaceInteraction3f()
    # Confirm which cosine is included before evaluating the measured files.
    white = mi.load_dict({"type": "diffuse", "reflectance": 1.0})
    si.wi = vec(25, 0)
    for angle in (-75, -40, 0, 45, 70):
        rgb = white.eval(ctx, si, vec(angle, 0))
        if max(abs(x - math.cos(math.radians(angle)) / math.pi) for x in rgb) > 1e-6:
            raise ValueError("Unexpected direction or BSDF convention")
    rows = []
    for name, file in inputs.items():
        bsdf = mi.load_dict({"type": "measured", "filename": str(file)})
        for view, axis, offset in ALL:
            si.wi = vec(view, axis)
            values = tuple(float(x) for x in bsdf.eval(ctx, si, vec(offset - view, axis)))
            if not all(map(math.isfinite, values)):
                raise ValueError(f"Nonfinite response for {name}")
            rows.append([name, view, axis, offset, *values])
        print(name, len(ALL), flush=True)
    with (CACHE / "samples.csv").open("w", newline="", encoding="utf8") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(["material", "view", "axis", "offset", "red", "green", "blue"])
        w.writerows(rows)
    print(mi.__version__, len(rows), "reference evaluations")


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--download", action="store_true")
    p.add_argument("--check", action="store_true")
    p.add_argument("--sample", action="store_true")
    args = p.parse_args()
    records = json.loads((HERE / "inputs.json").read_bytes())
    print(
        len(records),
        "processed RGB files,",
        round(sum(r["bytes"] for r in records.values()) / 2**20, 1),
        "MiB",
    )
    if args.download or args.check or args.sample:
        CACHE.mkdir(parents=True, exist_ok=True)
        paths = {key: input_file(key, row, args.download) for key, row in records.items()}
        if args.sample:
            sample(paths)
    else:
        print("Preview only. See README for exact commands.")
