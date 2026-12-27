"""Preflight the frozen challenge, bake all six states and compare four policies."""

import argparse
import hashlib
import json
from pathlib import Path
import numpy as np
from polish import groups, upgrade
from transit import WORK, OUT, geometry, bake, SKY, SUN_POWER

HERE = Path(__file__).resolve().parent
LOCK = HERE / "filter-lock.json"
TRIALS = {
    "high-west": ([-0.70, 1.05, 0.31], 4831, 96011),
    "east": ([0.94, 0.71, -0.26], 5303, 98347),
    "raking": ([-0.91, 0.42, 0.83], 6727, 99149),
}
TYPES = ("raw", "smooth", "gated", "split")


def h(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def lock():
    scene = json.loads((WORK / "geometry.json").read_bytes())
    return dict(
        trials=TRIALS,
        vertices=scene["vertices"],
        triangles=scene["triangles"],
        sky=SKY.tolist(),
        sun=SUN_POWER.tolist(),
        sha256={
            p.name: h(p)
            for p in [
                WORK / "geometry.bin",
                WORK / "geometry.json",
                *sorted(OUT.glob("*-c.webp")),
            ]
        },
    )


def export(meta, v, t, base, policy):
    if policy == "raw":
        return base.copy()
    floor = np.zeros(len(v), "?")
    for r in meta["records"]:
        if r["tex"] == "slab":
            floor[r["offset"] : r["offset"] + r["n"]] = True
    mode = "smooth" if policy == "smooth" else "gated"
    for i, data in enumerate(upgrade(v, t, base, mode, 6 if policy == "split" else 1)):
        if i == 1:
            result = data.copy()
        if i == 6:
            result[np.flatnonzero(floor)] = data[: len(v)][floor]
    return result


def states(reuse):
    for key, (direction, a, b) in TRIALS.items():
        for count, seed in [(128, a), (512, b)]:
            name = f"trial-{key}-{count}"
            if (
                reuse
                and (WORK / f"{name}.json").is_file()
                and (WORK / f"{name}.bin").is_file()
            ):
                continue
            print("LIGHT", key, count, seed, flush=True)
            bake(count, 4, seed, direction=direction, name=name)


def compare():
    meta, v, t = geometry()
    results = {}
    for name, (d, a, b) in TRIALS.items():

        def read(n, seed):
            stem = f"trial-{name}-{n}"
            info = json.loads((WORK / f"{stem}.json").read_bytes())
            assert (
                info["samples"] == n
                and info["bounces"] == 4
                and info["seed"] == seed
                and info["count"] == len(v)
            )
            np.testing.assert_allclose(
                info["sun"], np.array(d) / np.linalg.norm(d), atol=1e-6
            )
            return np.fromfile(WORK / f"{stem}.bin", "f").reshape(-1, 4)

        base = read(128, a)
        ref = read(512, b)
        masks = groups(meta, ref)
        row = {}
        for key in TYPES:
            image = export(meta, v, t, base, key)
            err = np.abs(image[: len(v), :3].astype("d") - ref[: len(v), :3]).mean(
                axis=1
            )
            errors = {}
            if key == "raw":
                raw = err
            for group, select in masks.items():
                e = err[select]
                hard = np.flatnonzero(select)[np.argmax((err - raw)[select])]
                errors[group] = dict(
                    n=len(e),
                    mae=e.mean(),
                    p95=np.quantile(e, 0.95),
                    high=e.max(),
                    worse=int(((err > raw) & select).sum()),
                    regression=dict(
                        vertex=int(hard),
                        position=v[hard, :3].tolist(),
                        before=raw[hard],
                        after=err[hard],
                    ),
                )
            row[key] = errors
        results[name] = row
    scores = {}
    for k in TYPES:
        scores[k] = {}
        for case, r in results.items():
            all_ratio = r[k]["all"]["mae"] / r["raw"]["all"]["mae"]
            contacts = r[k]["contacts"]["mae"] / r["raw"]["contacts"]["mae"]
            scores[k][case] = dict(
                overall=all_ratio,
                contacts=contacts,
                passed=bool(all_ratio <= 0.85 and contacts <= 1.05),
            )
    selected = next(
        (k for k in ("split", "gated") if all(s["passed"] for s in scores[k].values())),
        "raw",
    )
    report = dict(selection=selected, scores=scores, cases=results)
    (WORK / "filter-results.json").write_text(
        json.dumps(report, indent=1, allow_nan=False) + "\n", encoding="utf8"
    )
    print(json.dumps(dict(selection=selected, scores=scores), indent=2))


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--lock", action="store_true")
    cli.add_argument("--run", action="store_true")
    cli.add_argument("--resume", action="store_true")
    cli.add_argument("--export", action="store_true")
    opts = cli.parse_args()
    record = json.dumps(lock(), indent=2) + "\n"
    if opts.lock:
        with LOCK.open("x", encoding="utf8", newline="\n") as f:
            f.write(record)
        return
    assert LOCK.read_text(encoding="utf8") == record, "Challenge input drift"
    if opts.export:
        result = json.loads((HERE / "filter-results.json").read_bytes())
        meta, v, t = geometry()
        base = np.fromfile(WORK / "standard.bin", "f").reshape(-1, 4)
        info = json.loads((WORK / "standard.json").read_bytes())
        assert (
            info["samples"] == 128 and info["seed"] == 72661 and info["count"] == len(v)
        )
        info["policy"] = result["selection"]
        export(meta, v, t, base, info["policy"]).tofile(WORK / "gi.bin")
        (WORK / "gi.json").write_text(json.dumps(info, indent=2), encoding="utf8")
        return
    if opts.run:
        states(opts.resume)
    compare()


if __name__ == "__main__":
    main()
