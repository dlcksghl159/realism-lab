"""Audit local descriptors, or independently recount the released non-image summary."""

import argparse
from collections import Counter
import csv
import hashlib
import json
import sys

from collect import ROOT, STORE, CACHE

sys.path.insert(0, str(ROOT / "skills" / "realism-lab" / "scripts"))
import gltf_audit


def analyze(values):
    ok = [r for r in values if r["status"] == "ok"]
    candidates = [r for r in ok if "JPEG_ALPHA_PATH" in r["signals"].split()]
    alpha = [r for r in ok if int(r["alpha_materials"]) > 0]
    return dict(
        statuses=dict(sorted(Counter(r["status"] for r in values).items())),
        available=len(ok),
        descriptor_alpha=len(alpha),
        sidecar_hint=sum(int(r["sidecar_hint"]) for r in ok),
        signals_by_asset=dict(
            sorted(Counter(tag for r in ok for tag in r["signals"].split()).items())
        ),
        jpeg_candidate_with_sidecar_hint=sum(int(r["sidecar_hint"]) for r in candidates),
        jpeg_candidate_groups=dict(sorted(Counter(r["category"] for r in candidates).items())),
        alpha_groups=dict(sorted(Counter(r["category"] for r in alpha).items())),
    )


def gather():
    cohort = json.loads((STORE / "cohort.json").read_bytes())
    index = json.loads((CACHE / "index.json").read_bytes())
    if set(cohort) != set(index):
        raise SystemExit(f"Missing cohort members, have {len(index)} of {len(cohort)}")
    for item, category in cohort.items():
        row = index[item]
        out = dict(
            asset=item,
            category=category,
            status=row["status"],
            url=row.get("url", ""),
            sha256=row.get("sha256", ""),
            sidecar_hint=int(row.get("mask_asset", False)),
            alpha_materials="",
            signals="",
        )
        if row["status"] == "ok":
            path = CACHE / "gltf" / (item + ".gltf")
            if hashlib.sha256(path.read_bytes()).hexdigest() != row["sha256"]:
                raise ValueError(f"Descriptor changed for {item}")
            info = gltf_audit.inspect(gltf_audit.read_document(path))
            out.update(
                alpha_materials=info["alpha_materials"],
                signals=" ".join(sorted(set(s["code"] for s in info["signals"]))),
            )
        yield out


def replay(path):
    with (path / "signals.csv").open("r", encoding="utf8", newline="") as f:
        rows = list(csv.DictReader(f))
    expected = json.loads((STORE / "cohort.json").read_bytes())
    if len(rows) != len(expected) or {r["asset"]: r["category"] for r in rows} != expected:
        raise ValueError("Cohort differs from signal rows")
    return analyze(rows)


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument(
        "--live-cache", action="store_true", help="Generate new results in .local/intake/derived/"
    )
    args = p.parse_args()
    path = CACHE / "derived" if args.live_cache else STORE / "snapshot"
    if args.live_cache:
        path.mkdir(parents=True, exist_ok=True)
        rows = list(gather())
        with (path / "signals.csv").open("w", encoding="utf8", newline="") as f:
            out = csv.DictWriter(f, fieldnames=list(rows[0]), lineterminator="\n")
            out.writeheader()
            out.writerows(rows)
        (path / "summary.json").write_text(
            json.dumps(analyze(rows), indent=2) + "\n", encoding="utf8"
        )
    result = replay(path)
    if result != json.loads((path / "summary.json").read_bytes()):
        raise SystemExit("Summary differs from the signal rows")
    print(json.dumps(result, indent=2))
