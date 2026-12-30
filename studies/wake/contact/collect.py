"""Validate the four reviewed grid.mjs captures and merge identical measurements."""

import argparse
import gzip
import io
import json
from hashlib import sha256
from itertools import product
from math import isfinite
from pathlib import Path


HERE = Path(__file__).resolve().parent
# These strings describe requests. No renderer identification was recorded.
BUILDS = (
    ("chromium", "145.0.7632.6", "d3d11", "shared"),
    ("firefox", "146.0.1", "default", "shared"),
    ("webkit", "26.0", "default", "shared"),
    ("chromium", "145.0.7632.6", "swiftshader", "swift"),
)
STATES = ((0, 0), (65, 0), (90, 0), (0, 60), (65, 60), (90, 60), (72, 37), (90, 82))
VARIANTS = tuple(product(("pilot", "strip"), (15, 64)))
KEYS = tuple((*sea, i, cm) for sea, i, cm in product(STATES, range(96), (0, -34, 34)))
HEADER = (
    "series mode density s angle sample offset_cm chord_mm front_mm oblique_mm "
    "change_mm vertex_front_mm vertex_oblique_mm"
).split()


def require(ok, detail):
    if not ok:
        raise ValueError(detail)


def line(fields):
    return ("\t".join(map(str, fields)) + "\n").encode("ascii")


def manifest(digests):
    return line(["engine", "runtime", "request", "series", "sha256_rows"]) + b"".join(
        line([*record, digests[record[-1]]]) for record in BUILDS
    )


def reviewed(source, build):
    engine, version, request, group = build
    require(set(source) == {"engine", "runtime", "software", "count", "series"}, build)
    require(
        source["engine"] == engine
        and source["runtime"] == version
        and source["software"] is (request == "swiftshader")
        and source["count"] == 96,
        build,
    )
    out = bytearray()
    for (mode, density), run in zip(VARIANTS, source["series"], strict=True):
        require(set(run) == {"old", "d", "result"}, build)
        require(run["old"] is (mode == "pilot") and run["d"] == density, build)
        probes = (
            ((s, angle, i, cm), values)
            for s, angle, i, points in run["result"]
            for cm, values in zip((0, -34, 34), points, strict=True)
        )
        for key, (actual, values) in zip(KEYS, probes, strict=True):
            require(actual == key and len(values) == 6, (mode, density, key))
            require(
                all(
                    type(v) in (int, float)
                    and isfinite(v)
                    and v >= 0
                    and float(f"{v:.8f}") == v
                    for v in values
                ),
                key,
            )
            out.extend(
                line([group, mode, density, *key, *(f"{v:.8f}" for v in values)])
            )
    return bytes(out)


def merge(paths):
    records = [json.loads(p.read_text("utf8")) for p in paths]
    require(
        records[0]["series"] == records[1]["series"] == records[2]["series"],
        "Distinct builds",
    )
    require(records[0]["series"] != records[3]["series"], "Missing distinct capture")
    groups = {}
    for raw, build in zip(records, BUILDS, strict=True):
        group = build[-1]
        rows = reviewed(raw, build)
        require(groups.setdefault(group, rows) == rows, build)
    digests = {k: sha256(rows).hexdigest() for k, rows in groups.items()}
    return manifest(digests), line(HEADER) + b"".join(groups.values())


def main(args):
    builds, rows = merge(args.captures)
    chart = HERE / "builds.tsv"
    archive = HERE / "readings.tsv.gz"
    if args.write:
        buf = io.BytesIO()
        with gzip.GzipFile(fileobj=buf, mode="wb", mtime=0) as f:
            f.write(rows)
        chart.write_bytes(builds)
        archive.write_bytes(buf.getvalue())
    require(chart.read_bytes().replace(b"\r\n", b"\n") == builds, chart.name)
    require(gzip.decompress(archive.read_bytes()) == rows, archive.name)
    print("Verified four captures, two distinct numerical series")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "captures",
        type=Path,
        nargs=4,
        help="Chromium, Firefox, WebKit, Chromium with software requested, in that order",
    )
    parser.add_argument(
        "--write", action="store_true", help="regenerate both public records"
    )
    main(parser.parse_args())
