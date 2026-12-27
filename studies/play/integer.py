"""Post-selection audit. Recast the exact optimizer on the same 84 cameras."""

import json
from statistics import median
from ray_scores import read, STUDY, WORK
from tier_fit import assemble, choices, METHODS


def cast():
    import numpy as np
    from geometry import Mesh, SHOTS
    from sweep import score
    from transfer import other, stress

    assemble(exact=True)
    models = {
        k: Mesh.load(k).collider() for k in ["source", "exact-count", "exact-mixed"]
    }
    info = models["source"].mesh.info
    owner = np.array([m["rate"] in ("unit", "controls") for m in info] + [False])
    cameras = {**SHOTS, **dict(other()), **dict(stress())}
    results = {}
    for name, camera in cameras.items():
        results[name] = row = {}
        ref = models["source"].primary(*camera)
        for k in METHODS:
            actual = models["exact-" + k].primary(*camera)
            lost = ref[0] != actual[0]
            depth = (
                (ref[0] >= 0)
                & ~lost
                & (np.abs(ref[1].astype("f8") - actual[1]) > 0.0005)
            )
            row[k] = dict(switches=int(lost.sum()), depth=int(depth.sum()))
            if name in SHOTS:
                row[k]["score"] = float(
                    score({name: ref}, {name: actual}, owner).sum(axis=0)[
                        METHODS.index(k)
                    ]
                )
        print(name, sum(row["count"].values()), flush=True)
    (WORK / "integer.json").write_bytes(
        (json.dumps(results, indent=1, sort_keys=True) + "\n").encode()
    )


def audit(root):
    data = read(root / "transfer.json.gz")
    table = read(root / "options.json.gz")
    audit = json.loads((root / "integer.json").read_bytes())
    assert set(audit) == set(data["scores"])
    result = {}
    for i, method in enumerate(METHODS):
        before = choices(data["groups"], table, method)
        after = choices(data["groups"], table, method, exact=True)
        assert before["loss"] >= after["loss"] >= after["fractional_lower_bound"]
        assert before["spent"] == data["budgets"][method]["total"]
        assert after["optimal"]
        result[method] = out = dict(
            before=before["loss"],
            after=after["loss"],
            changed=sum(
                x["key"] != y["key"]
                for x, y in zip(before["choices"], after["choices"])
            ),
            triangles=after["spent"],
            before_assembled=data["actual"][method][i],
            after_assembled=sum(audit[k][method]["score"] for k in data["development"]),
        )
        for group in ("development", "views", "outside"):
            counts = []
            for k in data[group]:
                exact = audit[k][method]
                wrong = exact["switches"] + exact["depth"]
                assert min(exact.values()) >= 0 and 0 <= wrong <= 768 * 432
                delta = wrong - data["scores"][k][method]["all"]["wrong"]
                counts.append(delta)
            out[group] = dict(
                wins=sum(x < 0 for x in counts),
                losses=sum(x > 0 for x in counts),
                median_delta=median(counts),
                total_delta=sum(counts),
                span=[min(counts), max(counts)],
            )
    return result


if __name__ == "__main__":
    import argparse

    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--cast", action="store_true")
    fresh = p.parse_args().cast
    if fresh:
        cast()
    print(json.dumps(audit(WORK if fresh else STUDY), indent=1))
