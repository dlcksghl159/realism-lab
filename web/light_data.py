"""Compact public data. Only measurements and source identifiers from the photographs."""

import argparse
import csv
import json
from pathlib import Path
from statistics import median
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "studies" / "light"))
from data import SNAPSHOT, NAMES, DIRECT, ROOMS, METRICS

TARGET = ROOT / "docs" / "media" / "light"


def table(name):
    with (SNAPSHOT / (name + ".csv")).open(encoding="utf8", newline="") as f:
        return list(csv.DictReader(f))


def read(name):
    return json.loads((SNAPSHOT / (name + ".json")).read_bytes())


def photo():
    seq = table("scores")
    lookup = {(r["view"], int(r["target"]), r["method"]): r for r in seq}
    singles = {(r["view"], int(r["target"])): r for r in table("cases")}
    views = table("views")
    assert len(seq) == len(lookup) == 4500 and len(singles) == 750 and len(views) == 60
    scores = read("summary")

    def one(v, i):
        s = singles[v, i]
        order = [lookup[v, i, m] for m in NAMES]
        assert s["split"] == ("direct" if i in DIRECT else "bounce")
        b = lookup[v, i, "blend"]
        chosen = list(map(int, b["picks"].split()))
        weights = [round(float(w), 7) for w in b["weights"].split()]
        assert i not in chosen and len(weights) == len(chosen) == 4 and abs(sum(weights) - 1) < 1e-6
        assert chosen[0] == int(lookup[v, i, "nearest"]["picks"])
        return dict(
            p=chosen,
            w=weights,
            oracle=[int(s["oracle"]), round(float(s["oracle_log"]), 7)],
            e=[[round(float(r[key]), 7) for key in METRICS] for r in order],
        )

    def summary(split):
        info = scores[split]
        contrasts = {}
        for x, y in [
            ("blend", "nearest"),
            ("blend", "uniform"),
            ("blend", "gray"),
            ("blend", "chrome"),
            ("chrome", "gray"),
        ]:
            relative = [
                1 - float(lookup[v, i, x]["log"]) / float(lookup[v, i, y]["log"])
                for v, i in singles
                if singles[v, i]["split"] == split
            ]
            averaged = [
                1 - float(row[x + "_log"]) / float(row[y + "_log"])
                for row in views
                if row["split"] == split
            ]
            contrasts[x + "-" + y] = dict(
                wins=sum(z > 0 for z in relative),
                regressions=sum(z < 0 for z in relative),
                views=sum(z > 0 for z in averaged),
                median=round(100 * median(averaged), 5),
            )
        assert contrasts["blend-nearest"]["wins"] == info["improvements"]
        return dict(
            **{
                k: info[k]
                for k in (
                    "targets",
                    "improvements",
                    "regressions",
                    "effects",
                    "best_case",
                    "worst_case",
                    "picked_oracle",
                    "beats_oracle",
                )
            },
            contrasts=contrasts,
        )

    return dict(
        direct=list(DIRECT),
        methods=list(NAMES),
        metrics=list(METRICS),
        data={v: [one(v, i) for i in range(25)] for v in ROOMS},
        summary={key: summary(key) for key in ("bounce", "direct")},
    )


def transport():
    original = read("transport")
    replay = read("correction")
    return dict(
        methods=["bilinear", "limited", "bfecc"],
        gpu=read("gpu-stats"),
        hardware=read("gpu")["sessions"][0]["renderer"],
        old=original["main"],
        extra={
            test: {k: v["result"] for k, v in conditions.items()}
            for test, conditions in replay.items()
        },
    )


def window():
    out = {}
    for name in ("sharp", "broad"):
        d = read("window-" + name)
        for row in d["cases"]:
            del row["probe_squared"]
            del row["single"]
        out[name] = d
    return out


def proofs():
    fresh = read("fresh")
    full = read("precision")
    return dict(
        base=read("dial"),
        precision=full,
        fresh={
            k: median(c[k]["fresh"] for c in fresh.values()) for k in next(iter(fresh.values()))
        },
    )


def sun():
    output = read("sun")
    more = read("smooth")
    for k, frame in output["frames"].items():
        for seed, row in frame["trials"].items():
            row["split"] = more["frames"][k]["trials"][seed]["mnee"]["errors"]
    output["smooth"] = more["summary"]
    output["energy"] = read("energy")
    return output


def bounce():
    return {kind: read("bounce-" + kind) for kind in ("sharp", "broad")}


def crema():
    result = read("crema")
    result["pixels"] = read("crema-image")
    result["inverse"] = read("inverse")
    return result


def offsets():
    masks = read("offset-masks")
    entries = {}
    for r in table("offsets"):
        if r["case"] != "checker":
            continue
        k = ",".join(r[c] for c in ("backend", "variant", "case", "mode", "index"))
        entries[k] = dict(
            peak=float(r["peak"]), mean=float(r["mean"]), over=int(r["over01"]), mask=masks.get(k)
        )
    assert len(entries) == 448
    return dict(rows=entries, summary=read("offsets-stats"))


def save(key, write):
    functions = {
        "photographs": photo,
        "transport": transport,
        "window": window,
        "gauge": proofs,
        "sun": sun,
        "bounce": bounce,
        "crema": crema,
        "offsets": offsets,
        "mount": lambda: read("mount"),
        "edit": lambda: read("edit"),
        "advect": lambda: read("advect-stats"),
        "cache": lambda: read("cache"),
    }
    values = functions[key]()
    content = (json.dumps(values, separators=(",", ":"), allow_nan=False) + "\n").encode("ascii")
    file = TARGET / (key + ".json")
    if write:
        file.write_bytes(content)
    assert file.read_bytes() == content
    print(key, len(content))


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--write", action="store_true")
    p.add_argument(
        "--only",
        nargs="+",
        default=[
            "photographs",
            "window",
            "transport",
            "gauge",
            "cache",
            "sun",
            "bounce",
            "crema",
            "offsets",
            "mount",
            "edit",
            "advect",
        ],
    )
    a = p.parse_args()
    for k in a.only:
        save(k, a.write)
