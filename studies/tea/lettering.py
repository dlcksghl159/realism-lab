"""Compare label contrast over matched views. Pillow and NumPy required."""

from pathlib import Path
import json
import sys
from collections import Counter

SCRIPTS = Path(__file__).resolve().parents[2] / "skills/realism-lab/scripts"
sys.path.insert(0, str(SCRIPTS))
import hud  # noqa: E402

ROOT = Path(__file__).resolve().parents[2] / ".local/tea/ink"


def read(folder):
    batch = json.loads((folder / "labels.json").read_bytes())
    rows = {f["name"]: f for f in batch["frames"]}
    if len(rows) != 60:
        raise ValueError("Expected sixty usable captures per treatment")
    return batch, rows


def score(folder, row, cutoff):
    scores = hud.evaluate(folder, row, cutoff)
    pairs = {}
    for label in row["labels"]:
        name = label["name"]
        key = (*label["rect"], name.split(" ", 2)[-1])
        if key in pairs:
            raise ValueError(f"Duplicated label {key}")
        pairs[key] = scores[name]
    return pairs


def summarize(rows):
    low = min(rows.values(), key=lambda v: v["minimum"])
    return dict(
        n=len(rows),
        pixels=sum(v["pixels"] for v in rows.values()),
        misses=sum(v["below"] > 0 for v in rows.values()),
        below=sum(v["below"] for v in rows.values()),
        minimum=round(low["minimum"], 5),
    )


def compare(cutoff, a, b, report):
    old, new = {}, {}
    by_label = Counter()
    for scene, row in a.items():
        p = score(ROOT / "before", row, cutoff)
        q = score(ROOT, b[scene], cutoff)
        if not p.keys() <= q.keys():
            raise ValueError((scene, "moved or missing labels", p.keys() - q.keys()))
        additions = set(q) - set(p)
        if len(additions) != (4 if "-pour-" in scene else 0):
            raise ValueError((scene, "unexpected extra labels", additions))
        low = []
        for k, v in p.items():
            if v["below"]:
                by_label[k[-1]] += 1
                low.append(
                    [
                        k[-1],
                        *v["point"],
                        round(v["minimum"], 5),
                        round(q[k]["minimum"], 5),
                    ]
                )
        old.update({(scene, k): v for k, v in p.items()})
        new.update({(scene, k): v for k, v in q.items()})
        if cutoff == 0.25:
            report["frames"][scene] = dict(
                before=summarize(p), after=summarize(q), low=low
            )
    return dict(
        before=summarize(old),
        after=summarize(new),
        paired=summarize({k: new[k] for k in old}),
        recovered=sum(v["below"] > 0 and new[k]["below"] == 0 for k, v in old.items()),
        regressed=sum(v["below"] == 0 and new[k]["below"] > 0 for k, v in old.items()),
        missed=dict(by_label),
    )


def trial():
    path = ROOT / "challenge" / "labels.json"
    batch = json.loads(path.read_bytes())
    if len(batch["frames"]) != 24:
        raise ValueError("Expected 24 additional views")
    out = dict(issues=batch["issues"], browser=batch["browser"], frames={}, cutoffs={})
    for c in [0.25, 0.5, 0.75]:
        all_rows = {}
        low = []
        for name, rows in hud.analyze(path, c)["frames"].items():
            all_rows.update({(name, k): v for k, v in rows.items()})
            if c == 0.25:
                out["frames"][name] = summarize(rows)
            for k, q in rows.items():
                if q["below"]:
                    low.append([name, k, *q["point"], round(q["minimum"], 5)])
        worst = min(all_rows, key=lambda k: all_rows[k]["minimum"])
        data = dict(
            **summarize(all_rows), low=low, worst=[*worst, *all_rows[worst]["point"]]
        )
        out["cutoffs"][str(c)] = data
        print(c, data, flush=True)
    if "--save" in sys.argv:
        Path(__file__).with_name("type-trial.json").write_bytes(
            (json.dumps(out, indent=2) + "\n").encode()
        )


def main():
    if "--challenge" in sys.argv:
        return trial()
    first, a = read(ROOT / "before")
    second, b = read(ROOT)
    if first["browser"] != second["browser"] or set(a) != set(b):
        raise ValueError("Mismatched runs")
    if second["issues"]:
        raise ValueError(second["issues"])
    issues = Counter(
        tuple(reason) for items in first["issues"].values() for _, reason in items
    )
    if issues != {("group opacity",): 48}:
        raise ValueError(issues)
    report = dict(
        browser=first["browser"],
        target=4.5,
        omittedGroupAlpha=48,
        cutoffs={},
        frames={},
    )
    for c in [0.25, 0.5, 0.75]:
        stat = compare(c, a, b, report)
        print(c, stat, flush=True)
        report["cutoffs"][str(c)] = stat
    if "--save" in sys.argv:
        Path(__file__).with_name("lettering.json").write_bytes(
            (json.dumps(report, indent=2) + "\n").encode()
        )


if __name__ == "__main__":
    main()
