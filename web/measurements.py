"""Compact the per-material measurements for the client. All values are drawn from the public CSV."""

from collections import defaultdict
import csv
import json
from pathlib import Path
import statistics

ROOT = Path(__file__).resolve().parents[1]
table = ROOT / "studies" / "filter" / "snapshot" / "measurements.csv"
rows = defaultdict(list)
with table.open(encoding="utf8", newline="") as f:
    for row in csv.DictReader(f):
        rows[row["material"]].append(row)
data = []
for key, group in rows.items():
    before, after = [
        statistics.fmean(float(r[method]) for r in group) for method in ("mean", "variance")
    ]
    data.append(dict(id=key, base=before, test=after))
data.sort(key=lambda r: r["test"] / r["base"])
(ROOT / "docs" / "data.json").write_text(json.dumps(data, indent=2) + "\n", encoding="utf8")
