"""Normalize local Wake draw logs, then summarize three separate clocks offline."""

import argparse
import csv
import json
from collections import defaultdict
from itertools import product
from math import ceil
from pathlib import Path
from statistics import median
from io import StringIO

HERE = Path(__file__).resolve().parent
PROFILES = ("native", "wide", "software")
SETS = {
    "budget": [
        "full",
        "coarser",
        "fittings",
        "unlitShadow",
        "reflect",
        "lensOff",
        "noAA",
        "texture",
        "small",
    ],
    "edges": ["full", "small", "glow", "film5", "edges"],
}
STAGES = {
    "budget": ("early1", "early2", "initial", "pin", "cut"),
    "edges": ("initial", "pin", "cut"),
}
RAW = "set stage profile width height cap rep slot method rgba batch_us submits_us timers_us"
STATS = (
    "set stage profile method batch_low_ms batch_ms batch_high_ms "
    "submit50_us submit95_us timer_count timer50_us timer95_us timer_max_us"
)


def check(value, label):
    if not value:
        raise ValueError(label)


def table(header, rows):
    dst = StringIO()
    w = csv.writer(dst, delimiter="\t", lineterminator="\n")
    w.writerow(header.split())
    w.writerows(rows)
    return dst.getvalue()


def order(names, stage):
    seed = 314159 if stage == "cut" else 806511
    for rep in range(3):
        names_now = names.copy()
        for i in range(len(names) - 1, 0, -1):
            seed = (1664525 * seed + 1013904223) % 2**32
            j = ((i + 1) * seed) // 2**32
            names_now[j], names_now[i] = names_now[i], names_now[j]
        for slot, name in enumerate(names_now):
            yield rep, slot, name


def import_run(source):
    # Keep only fields from this public experiment, excluding free-form paths,
    # names and driver log text. These checks describe the archived host.
    for key, stages in STAGES.items():
        for i, stage in enumerate(stages):
            for profile in PROFILES:
                path = source / f"{key}-{chr(i + 97)}-{profile}.json"
                log = json.loads(path.read_text(encoding="utf8"))
                check(log["runtime"] == "145.0.7632.6", path)
                check(
                    log["N"] == 36
                    and log["reps"] == 3
                    and list(log["options"]) == SETS[key],
                    path,
                )
                check(
                    (
                        "SwiftShader"
                        if profile == "software"
                        else "NVIDIA GeForce RTX 4060"
                    )
                    in log["renderer"],
                    path,
                )
                check((stage in ("pin", "cut")) == (log.get("pin") == "curve60"), path)
                check((stage == "cut") == bool(log.get("notch")), path)
                for seq, r in enumerate(log["records"]):
                    check(
                        not r["failed"] and not r["code"] and r["disjoint"] is False,
                        path,
                    )
                    check(all(v is not None for v in r["gpu"]), path)
                    yield (
                        key,
                        stage,
                        profile,
                        log["width"],
                        log["height"],
                        log["samples"],
                        r["rep"],
                        seq % len(SETS[key]),
                        r["name"],
                        r["pixel"],
                        r["elapsed"],
                        ",".join(map(str, r["cpu"])),
                        ",".join(map(str, r["gpu"])),
                    )


def parsed(path):
    with path.open(encoding="utf8", newline="") as f:
        reader = csv.DictReader(f, delimiter="\t")
        check(reader.fieldnames == RAW.split(), path)
        records = list(reader)
    groups = defaultdict(list)
    pos = 0
    for key, stages in STAGES.items():
        for stage, profile in product(stages, PROFILES):
            size = (1152, 728) if profile == "wide" else (552, 362)
            for rep, slot, name in order(SETS[key], stage):
                row = records[pos]
                pos += 1
                check(
                    (key, stage, profile, str(rep), str(slot), name)
                    == tuple(
                        row[k] for k in "set stage profile rep slot method".split()
                    ),
                    (pos, row["method"]),
                )
                check((int(row["width"]), int(row["height"])) == size, pos)
                check(int(row["cap"]) == (4 if profile == "software" else 8), pos)
                rgba = [int(n) for n in row["rgba"].split("/")]
                check(
                    len(rgba) == 4
                    and all(0 <= v <= 255 for v in rgba)
                    and rgba[3] == 255,
                    pos,
                )
                cpu, gpu = (
                    [int(s) for s in row[k].split(",")]
                    for k in ("submits_us", "timers_us")
                )
                us = int(row["batch_us"])
                check(
                    len(cpu) == len(gpu) == 36 and min(cpu + gpu) >= 0 and us > 0, pos
                )
                check(max(cpu) <= us and max(gpu) > 0, pos)
                groups[key, stage, profile, name].append((us, cpu, gpu))
    check(pos == len(records) == 540, "batch count")
    return groups


def describe(groups):
    def percentile(samples):
        return sorted(samples)[ceil(0.95 * len(samples)) - 1]

    for (key, stage, profile, name), ticks in groups.items():
        check(len(ticks) == 3, name)
        totals = sorted(t[0] / 36000 for t in ticks)
        sub = [x for _, times, _ in ticks for x in times]
        gpu = [x for _, _, times in ticks for x in times]
        yield [
            key,
            stage,
            profile,
            name,
            *(f"{x:.5f}" for x in totals),
            f"{median(sub):.1f}",
            percentile(sub),
            len(gpu),
            f"{median(gpu):.1f}",
            percentile(gpu),
            max(gpu),
        ]


def ratios(groups):
    for stage in STAGES["edges"]:
        control = groups["edges", stage, "software", "small"]
        for name in ["glow", "film5", "edges"]:
            times = groups["edges", stage, "software", name]
            middle = median(r[0] for r in times) / median(r[0] for r in control)
            yield stage, name, middle, [t[0] / r[0] for t, r in zip(times, control)]


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument(
        "--logs",
        type=Path,
        help="Transform the archived JSON runs into two tables here",
    )
    args = p.parse_args()
    path = (args.logs or HERE) / "timing.tsv"
    summary = path.with_name("timing-summary.tsv")
    if args.logs:
        path.write_bytes(table(RAW, import_run(args.logs)).encode())
    data = parsed(path)
    text = table(STATS, describe(data))
    if args.logs:
        summary.write_bytes(text.encode())
    check(text == summary.read_text(encoding="utf8"), summary)
    for stage, name, middle, pairs in ratios(data):
        print(stage, name, f"{middle:.4f}", *[f"{n:.4f}" for n in pairs])
    print("Verified 540 synchronized batches and 19,440 timed draws.")


if __name__ == "__main__":
    main()
