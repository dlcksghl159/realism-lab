"""Check the chosen tier sets and replay the fresh-camera decision."""

from statistics import median
from math import isclose
import argparse, json
from ray_scores import WORK, STUDY, read, checks, compare
from tier_fit import choices, METHODS


def baseline(d, names):
    return median(d["scores"][k]["uniform"]["all"]["degrees"]["mean"] for k in names)


def digest(d, table):
    assert (
        len(d["views"]) == 64 and len(d["development"]) == 8 and len(d["outside"]) == 12
    )
    assert len(d["scores"]) == 84
    checks(d, ["uniform", "guarded", "count", "mixed"])
    result = {}
    for i, policy in enumerate(METHODS):
        solution = choices(d["groups"], table, policy)
        budget = d["budgets"][policy]
        assert [k["triangles"] for k in solution["choices"]] == budget["counts"]
        for key in (
            "loss",
            "fractional_lower_bound",
            "additive_gap",
            "spent",
            "unused",
        ):
            assert isclose(solution[key], budget[key])
        main = compare(d, d["views"], "uniform", policy)
        against = compare(d, d["views"], "guarded", policy)
        outside = compare(d, d["outside"], "uniform", policy)
        normals = baseline(d, d["views"])
        main["passes_gate"] = (
            main["gain"] >= 40
            and main["families_better"] >= 7
            and main["mask"] <= main["baseline_mask"]
            and main["normals"] <= normals
            and against["gain"] >= 20
        )
        main["normals_uniform"] = normals
        outside.pop("passes_gate")
        result[policy] = dict(
            test=main,
            vs_guarded=against["gain"],
            outside=outside,
            estimate=solution["loss"],
            actual=d["actual"][policy][i],
            fractional_bound=solution["fractional_lower_bound"],
            spent=solution["spent"],
        )
    valid = [k for k in METHODS if result[k]["test"]["passes_gate"]]
    result["selected"] = (
        min(valid, key=lambda k: result[k]["test"]["error_pc"]) if valid else None
    )
    return result


def main():
    a = argparse.ArgumentParser(description=__doc__)
    a.add_argument("--live-cache", action="store_true")
    root = WORK if a.parse_args().live_cache else STUDY
    result = digest(read(root / "transfer.json.gz"), read(root / "options.json.gz"))
    print(json.dumps(result, indent=1, allow_nan=False))


if __name__ == "__main__":
    main()
