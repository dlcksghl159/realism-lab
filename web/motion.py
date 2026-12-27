"""Export pre-encoding numerical results independently of the synchronized movie."""

import argparse
import json
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "studies" / "motion"))
from layout import PANELS, CASES, RUN, REGIONS, SNAPSHOT
from analyze import combined, summarize


def export(folder=SNAPSHOT, partial=False):
    values = {}
    for case in CASES:
        if partial and not (folder / case / "weights.csv").exists():
            continue
        groups = summarize(combined(folder, case))
        size = (ROOT / "docs" / "media" / "motion" / (case + ".mp4")).stat().st_size
        item = values[case] = dict(bytes=size)
        for region in REGIONS:

            def reading(m):
                score = groups[region][m]["pooled"]
                if score is None:
                    return None
                return [round(score[k], 6) for k in ("mae", "change_mae")]

            item[region] = {m: reading(m) for m in PANELS if m != "reference"}
    return json.dumps(dict(names=PANELS, values=values), separators=(",", ":")) + "\n"


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--preview", action="store_true")
    p.add_argument("--check", action="store_true")
    args = p.parse_args()
    data = export(RUN, True) if args.preview else export()
    path = ROOT / "docs" / "motion.json"
    if args.check:
        if path.read_bytes() != data.encode():
            raise ValueError("Web results and study snapshot differ")
    else:
        path.write_bytes(data.encode())
