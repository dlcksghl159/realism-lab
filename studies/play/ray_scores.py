"""Replay the eight development views and 48 perturbed views from stored counts."""

from pathlib import Path
import argparse, gzip, json, math
from statistics import median

HERE = Path(__file__).resolve().parent
STUDY = HERE / "snapshot"
WORK = HERE.parents[1] / ".local" / "bar-play" / "rays"
KEYS = ("uniform", "priority", "metric", "guarded")


def compare(data, shots, ref, candidate):
    rows = data["scores"]

    def get(name, method, section="all"):
        return rows[name][method][section]

    def gain(name, section="all"):
        baseline = get(name, ref, section)["wrong"]
        if not baseline:
            return None
        return 100 * (1 - get(name, candidate, section)["wrong"] / baseline)

    def mid(f):
        entries = [v for k in shots if (v := f(k)) is not None]
        return median(entries) if entries else None

    def num(f):
        return sum(f(k) for k in shots)

    def area(k):
        return 100 * get(k, candidate)["wrong"] / get(k, candidate)["rays"]

    def grouped(shot):
        family = shot.rsplit("-", 1)[0]
        return family

    classes = sorted(set(grouped(k) for k in shots))
    families = {f: median(gain(k) for k in shots if grouped(k) == f) for f in classes}
    mask = mid(lambda k: get(k, candidate)["changed_unit_mask"])
    mask_ref = mid(lambda k: get(k, ref)["changed_unit_mask"])
    improvement = mid(gain)
    return dict(
        comparison=f"{candidate} vs {ref}",
        n=len(shots),
        wins=num(lambda k: gain(k) > 0),
        gain=improvement,
        unit=mid(lambda k: gain(k, "unit")),
        surround=mid(lambda k: gain(k, "surround")),
        error_pc=mid(area),
        baseline_mask=mask_ref,
        mask=mask,
        normals_worse=num(
            lambda k: (
                get(k, candidate)["degrees"]["mean"] > get(k, ref)["degrees"]["mean"]
            )
        ),
        normals=mid(lambda k: get(k, candidate)["degrees"]["mean"]),
        families=families,
        families_better=sum(g > 0 for g in families.values()),
        passes_gate=improvement >= 25
        and sum(g > 0 for g in families.values()) >= 6
        and mask <= mask_ref,
        worst=min((gain(k), k) for k in shots),
    )


def checks(d, methods):
    assert d["size"] == [768, 432]
    rays = math.prod(d["size"])
    for key, rows in d["scores"].items():
        assert set(rows) == set(methods)
        for region in ("all", "unit", "surround"):
            assert len({r[region]["rays"] for r in rows.values()}) == 1
        for method in methods:
            parts = rows[method]
            assert parts["all"]["rays"] == rays
            assert parts["all"]["wrong"] == sum(item[1] for item in parts["items"])
            for region in ("unit", "surround", "all"):
                r = parts[region]
                assert r["wrong"] == r["switched"] + r["depth_only"]
                assert (
                    0
                    <= r["changed_unit_mask"]
                    <= r["switched"]
                    <= r["wrong"]
                    <= r["rays"]
                )
                if r["mm"] is not None:
                    for k in ("mm", "degrees"):
                        assert r[k]["max"] >= r[k]["p99"] >= r[k]["p95"] >= 0
                        assert 0 <= r[k]["mean"] <= r[k]["max"]
                if region == "all":
                    for k in (
                        "rays",
                        "wrong",
                        "switched",
                        "changed_unit_mask",
                        "depth_only",
                        "matched",
                        "zero_normals",
                    ):
                        assert r[k] == parts["unit"][k] + parts["surround"][k]
    for k in methods:
        b = d["budgets"][k]
        assert b["total"] == sum(b["counts"]) == sum(b["sums"].values())
        assert abs(b["total"] / 365261 - 1) <= 0.01
        assert len(b["counts"]) == len(d["groups"])
        assert all(1 <= n <= x["triangles"] for n, x in zip(b["counts"], d["groups"]))
        for rate, count in b["sums"].items():
            assert count == sum(
                n for n, x in zip(b["counts"], d["groups"]) if x["rate"] == rate
            )


def digest(d):
    assert (
        len(d["development"]) == 8 and len(d["views"]) == 48 and len(d["scores"]) == 56
    )
    checks(d, KEYS)
    dev = compare(d, d["development"], "uniform", "priority")
    dev["passes_gate"] = dev["gain"] >= 15 and dev["wins"] >= 6
    held = {k: compare(d, d["views"], "uniform", k) for k in KEYS[1:]}
    for k in held:
        if k == "priority":
            held[k]["passes_gate"] = None
    return dict(initial=dev, followup=held)


def read(path):
    return json.loads(gzip.decompress(path.read_bytes()))


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--live-cache", action="store_true")
    args = p.parse_args()
    base = WORK if args.live_cache else STUDY
    result = digest(read(base / "distance.json.gz"))
    print(json.dumps(result, indent=1, allow_nan=False))


if __name__ == "__main__":
    main()
