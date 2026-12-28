"""Re-evaluate a fixed foliage cutoff against fitted mip levels and small shifts."""

import sys
import csv
from statistics import fmean
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(ROOT / "skills/realism-lab/scripts"))
import alpha_mips as tools  # noqa: E402

SETTINGS = [0.496, 0.496, 0.451, 0.429]
FILE = HERE / "sprays.csv"
FAMILIES = ["fan", "maple", "needle", "fern", "grass"]


def measure(atlas):
    data = []
    for i in range(16):
        y, x = divmod(i, 4)
        if i in (3, 7):
            continue
        tile = tools.mask(atlas, "alpha", (x, y, 4, 4))
        report = tools.measure(tile, levels=6, candidate=SETTINGS[y], motion=True)
        family = FAMILIES[y if y < 2 else 2 if i < 10 else 3 if i < 12 else 4]
        for row in report["levels"]:
            for tag in ("default", "area_fit", "candidate"):
                centered = row[tag]
                moved = row["half_pixel"][tag]
                data.append(
                    dict(
                        cell=i,
                        family=family,
                        level=row["level"],
                        method=tag,
                        cut=centered["cutoff"],
                        aligned=centered["area_error_pp"],
                        moved=moved["area_error_pp"],
                        local=moved["local_mae"],
                        change=moved["change_mae"],
                    )
                )
    return data


def analyze(data):
    assert len(data) == 14 * 6 * 3
    seen = {(int(r["cell"]), int(r["level"]), r["method"]) for r in data}
    assert seen == {
        (i, j, k)
        for i in range(16)
        if i not in (3, 7)
        for j in range(1, 7)
        for k in ("default", "area_fit", "candidate")
    }
    rows = [r for r in data if int(r["cell"]) % 4]
    assert len(rows) == 180
    for family in ["all", *FAMILIES]:
        for method in ("default", "area_fit", "candidate"):
            sel = [r for r in rows if family in (r["family"], "all") and method == r["method"]]
            result = [
                round(fmean(float(r[k]) for r in sel), 5)
                for k in ("aligned", "moved", "local", "change")
            ]
            print(family, method, len(sel), *result)
    base = [r for r in rows if r["method"] == "default"]
    for mode in ["area_fit", "candidate"]:
        alt = [r for r in rows if r["method"] == mode]
        for metric in ["moved", "local", "change"]:
            diffs = [float(b[metric]) - float(a[metric]) for a, b in zip(base, alt)]
            i = diffs.index(max(diffs))
            print(
                mode,
                metric,
                "worse in",
                sum(n > 1e-6 for n in diffs),
                "worst",
                round(diffs[i], 6),
                "at",
                alt[i]["cell"],
                alt[i]["level"],
            )


if __name__ == "__main__":
    if "--write" in sys.argv:
        results = measure(ROOT / ".local/court/site/gear/shoot.webp")
        with FILE.open("w", encoding="utf-8", newline="") as fp:
            writer = csv.DictWriter(fp, fieldnames=list(results[0]), lineterminator="\n")
            writer.writeheader()
            writer.writerows(results)
    with FILE.open(encoding="utf-8", newline="") as fp:
        analyze(list(csv.DictReader(fp)))
