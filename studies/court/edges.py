"""Give each sampled pose one vote. Compare the same crop for all four treatments."""

import argparse
import json
import csv
from pathlib import Path
from base64 import b64decode
from statistics import fmean
import sys

ROOT = Path(__file__).resolve().parents[2]
DATA = ROOT / ".local/court"
sys.path.insert(0, str(ROOT / "skills/realism-lab/scripts"))
from silhouette import compare  # noqa: E402

FINISHES = ("unchanged", "focus", "steel", "border")


def read(label):
    path = DATA / f"edges-{label}.jsonl"
    with path.open(encoding="utf-8") as fp:
        for line in fp:
            yield json.loads(line)


def check_crop(sample, full):
    """Measure every coverage value and check exact display bytes in the measurement area."""
    for a, b in zip(read(sample), read(full), strict=True):
        for key in ["w", "h", "shoulder", "t", "device", "version"]:
            assert a[key] == b[key]
        w, h, x, y = a["width"], a["height"], a["x"], a["y"]
        assert (b["width"], b["height"], b["x"], b["y"]) == (a["w"], a["h"], 0, 0)
        for k in (*FINISHES, "visible", "solo"):
            orig = b64decode(b[k], validate=True)
            sub = b64decode(a[k], validate=True)
            n = 3 if k in FINISHES else 1
            if n == 1:
                assert sum(orig) == sum(sub)
            stride = b["w"] * n
            for j in range(h):
                i = (y + j) * stride + n * x
                assert orig[i : i + n * w] == sub[j * n * w : (j + 1) * n * w]


def leaks(w, h, vis, off, on):
    # A 1.36 pixel sample radius with bilinear filtering has reach below three pixels.
    # Within that square an exterior outline is allowed to modify the background.
    n = 0
    far = 0
    for i in range(w * h):
        if off[3 * i : 3 * i + 3] != on[3 * i : 3 * i + 3]:
            if all(abs(a - b) <= 1 for a, b in zip(off[3 * i : 3 * i + 3], on[3 * i : 3 * i + 3])):
                continue
            n += 1
            y, x = divmod(i, w)
            if not any(
                any(vis[j * w + max(0, x - 2) : j * w + min(w, x + 3)])
                for j in range(max(0, y - 2), min(h, y + 3))
            ):
                far += 1
    return n, far


def score(row):
    w, h = row["width"], row["height"]
    visible, solo = (b64decode(row[k], validate=True) for k in ("visible", "solo"))
    data = {k: row[k] for k in ("w", "h", "shoulder", "t")}
    names = "first" if row["t"] < 200 else "high" if row["t"] < 600 else "last"
    data["event"] = names
    for key in FINISHES:
        rgb = b64decode(row[key], validate=True)
        if key == "unchanged":
            r = compare(w, h, rgb, visible, solo, axis=row["axis"])
            data.update(
                {
                    k: r[k]
                    for k in [
                        "visible_pixels",
                        "solo_pixels",
                        "retained",
                        "pairs",
                        "skipped_rays",
                        "exterior_pairs",
                    ]
                }
            )
            data.update(r["axis"])
            ref = rgb
        else:
            r = compare(w, h, rgb, visible)
        for cut, v in r["below"].items():
            data[key + cut] = v
        data[key + "-median"] = r["median"]
        data[key + "-outside"] = r["exterior_at_least_edge"]
    data["changed"], data["outside"] = leaks(w, h, visible, ref, rgb)
    return data


def report(rows):
    used = set((r["w"], r["h"], r["t"], r["shoulder"]) for r in rows)
    assert len(used) == len(rows)

    def mean(group, key):
        a = [r[key] for r in group if r[key] is not None]
        return round(fmean(a), 5) if a else None

    def group_report(group):
        data = {
            "n": len(group),
            "no_pair": sum(not r["pairs"] for r in group),
            "under_32": sum(0 < r["pairs"] < 32 for r in group),
            "blocked": sum(r["blocked"] for r in group),
            "unsupported": sum(r["unsupported"] for r in group),
            "longest": max(r["longest_blocked"] for r in group),
            "retained": mean(group, "retained"),
        }
        for key in FINISHES:
            data[key] = [
                mean(group, key + s) for s in ["0.04", "0.08", "0.16", "-median", "-outside"]
            ]
        return data

    out = {}
    for tag in ("all", "first", "high", "last"):
        group = [r for r in rows if tag in ("all", r["event"])]
        if not group:
            continue
        out[tag] = group_report(group)
        for w in [1280, 640, 360]:
            pick = [r for r in group if r["w"] == w]
            if pick:
                out[f"{tag}-{w}"] = group_report(pick)
    for sign, name in [(-1, "main"), (1, "reverse")]:
        a = [r for r in rows if r["shoulder"] == sign]
        if a:
            out[name] = group_report(a)
    for below, name in [(True, "short"), (False, "long")]:
        g = [r for r in rows if r["pairs"] and (r["pairs"] < 32) == below]
        if g:
            out[name] = group_report(g)
    out["changed_pixels"] = sum(r["changed"] for r in rows)
    out["outside"] = sum(r["outside"] for r in rows)
    for key in FINISHES[1:]:
        valid = [r for r in rows if r["pairs"]]

        def regret(r):
            return r[key + "0.08"] - r["unchanged0.08"]

        if valid:
            lo = max(valid, key=regret)
            out[key + "-regressions"] = [
                sum(regret(r) > 0 for r in valid),
                lo["w"],
                lo["t"],
                lo["shoulder"],
                round(regret(lo), 5),
            ]
    return out


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("label", nargs="+")
    parser.add_argument("--verify", nargs=2, metavar=("CROP", "FULL"))
    parser.add_argument("--save", default="edges")
    args = parser.parse_args()
    labels = args.label + [args.save] + (args.verify or [])
    if not all(s.replace("-", "").isalnum() for s in labels):
        parser.error("Use simple labels without paths")
    if args.verify:
        check_crop(*args.verify)
    rows = []
    devices = set()
    for label in args.label:
        for row in read(label):
            rows.append(score(row))
            devices.add((row["device"], row["version"]))
    assert len(devices) == 1
    print(*next(iter(devices)))
    out = report(rows)
    out["device"], out["version"] = next(iter(devices))
    with (DATA / (args.save + ".csv")).open("w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=list(rows[0]), lineterminator="\n")
        writer.writeheader()
        writer.writerows(rows)
    (DATA / (args.save + ".json")).write_bytes((json.dumps(out, indent=2) + "\n").encode("utf-8"))
    for k, d in out.items():
        if isinstance(d, dict):
            print(
                k, d["n"], d["no_pair"], d["blocked"], d["unsupported"], *(d[v][1] for v in FINISHES)
            )
        elif k not in ("device", "version"):
            print(k, d)


if __name__ == "__main__":
    main()
