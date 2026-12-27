"""Alpha-mask area versus per-texel occupancy. Snapshot replay uses Python alone."""

import argparse
import csv
import json
from pathlib import Path
from statistics import fmean, median
import sys

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(ROOT / "skills" / "realism-lab" / "scripts"))
import alpha_mips


def evaluate(ids):
    for item in ids:
        path = ROOT / ".local" / "assets" / item / "mask-1k.png"
        # The single 8-bit RGB file in this cohort has three identical channels.
        channel = "red" if item == "wild_rooibos_bush" else "gray"
        base = alpha_mips.measure(alpha_mips.mask(path, channel))
        for row in base["levels"]:
            flat = dict(asset=item, level=row["level"], coverage=base["base_coverage"])
            for group in ["default", "area_fit", "withheld_default", "withheld_fit"]:
                for key, value in row[group].items():
                    flat[group + "_" + key] = value
            yield flat


def summary(rows):
    out = {}
    for name, baseline, trial in [
        ("all", "default", "area_fit"),
        ("withheld", "withheld_default", "withheld_fit"),
    ]:
        for k in ("area_error_pp", "local_mae"):
            before = [float(r[baseline + "_" + k]) for r in rows]
            after = [float(r[trial + "_" + k]) for r in rows]
            out[name + "_" + k] = dict(
                before_mean=round(fmean(before), 8),
                after_mean=round(fmean(after), 8),
                before_median=round(median(before), 8),
                after_median=round(median(after), 8),
                improved=sum(a > b for a, b in zip(before, after)),
                worse=sum(a < b for a, b in zip(before, after)),
            )
    return out


def replay(path, ids):
    with (path / "measurements.csv").open("r", encoding="utf8", newline="") as f:
        rows = list(csv.DictReader(f))
    if len(rows) != len(ids) * 6 or {(r["asset"], int(r["level"])) for r in rows} != {
        (item, i + 1) for item in ids for i in range(6)
    }:
        raise ValueError("Missing or duplicated mask levels")
    return dict(
        inputs=len(ids),
        cells=len(rows),
        overall=summary(rows),
        levels={str(i): summary([r for r in rows if int(r["level"]) == i]) for i in range(1, 7)},
    )


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--live-cache", action="store_true")
    args = p.parse_args()
    ids = list(json.loads((HERE.parent / "assets.lock.json").read_bytes())["foliage"])
    path = ROOT / ".local" / "foliage" if args.live_cache else HERE / "snapshot"
    if args.live_cache:
        path.mkdir(exist_ok=True, parents=True)
        rows = list(evaluate(ids))
        with (path / "measurements.csv").open("w", encoding="utf8", newline="") as f:
            w = csv.DictWriter(f, list(rows[0]), lineterminator="\n")
            w.writeheader()
            w.writerows(rows)
    result = replay(path, ids)
    if args.live_cache:
        (path / "summary.json").write_text(json.dumps(result, indent=2) + "\n", encoding="utf8")
    elif result != json.loads((path / "summary.json").read_bytes()):
        raise SystemExit("Summary differs from measurements")
    print(result["overall"])
