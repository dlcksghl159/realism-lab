"""Check the light experiment, archived inputs and the decision without packages."""

from hashlib import sha256
import json
import math

from archive import HERE, INDEX, LOCK, NAMES, NOTICE, ROOT, fingerprint


def main():
    data = json.loads(INDEX.read_bytes())
    assert set(data) == {"README.txt", *NAMES}
    assert data["README.txt"] == fingerprint(NOTICE)
    for key, original in LOCK["sha256"].items():
        if key.startswith("geometry."):
            assert data[key]["sha256"] == original
        else:
            assert (
                sha256((ROOT / "docs/route/hall" / key).read_bytes()).hexdigest()
                == original
            )
    for key in NAMES:
        if key.endswith(".bin") and key != "geometry.bin":
            assert data[key]["bytes"] == (LOCK["vertices"] + 32 * 5 * 68 * 6) * 4 * 4
    result = json.loads((HERE / "filter-results.json").read_bytes())
    assert result["cases"].keys() == LOCK["trials"].keys()
    modes = ("raw", "smooth", "gated", "split")
    assert set(result["scores"]) == set(modes)
    passing = dict.fromkeys(modes, True)
    for name, rows in result["cases"].items():
        assert set(rows) == set(modes)
        for method, metrics in rows.items():
            assert set(metrics) == {"floor", "all", "other", "contacts"}
            for group, vals in metrics.items():
                assert 0 < vals["n"] == rows["raw"][group]["n"] <= 397994
                assert 0 <= vals["mae"] <= vals["high"] and math.isfinite(vals["high"])
                assert (
                    0 <= vals["p95"] <= vals["high"] and 0 <= vals["worse"] <= vals["n"]
                )
                reg = vals["regression"]
                assert (
                    0 <= reg["vertex"] < LOCK["vertices"] and len(reg["position"]) == 3
                )
                assert (
                    0 <= reg["after"] <= vals["high"]
                    and 0 <= reg["before"] <= rows["raw"][group]["high"]
                )
                assert all(map(math.isfinite, reg["position"]))
            assert metrics["floor"]["n"] == 79168 and metrics["other"]["n"] == 318826
            assert metrics["all"]["n"] == metrics["floor"]["n"] + metrics["other"]["n"]
            mean = (
                sum(
                    metrics[zone]["n"] * metrics[zone]["mae"]
                    for zone in ("floor", "other")
                )
                / metrics["all"]["n"]
            )
            assert math.isclose(mean, metrics["all"]["mae"], rel_tol=1e-12)
            overall = mean / rows["raw"]["all"]["mae"]
            contacts = metrics["contacts"]["mae"] / rows["raw"]["contacts"]["mae"]
            saved = result["scores"][method][name]
            passed = overall <= 0.85 and contacts <= 1.05
            assert math.isclose(overall, saved["overall"], rel_tol=1e-12)
            assert math.isclose(contacts, saved["contacts"], rel_tol=1e-12)
            assert passed == saved["passed"]
            passing[method] &= passed
            print(
                name,
                method,
                f"all {100 * (overall - 1):+.3f}% contacts {100 * (contacts - 1):+.3f}%",
                passed,
            )
    choice = next((name for name in ("split", "gated") if passing[name]), "raw")
    assert result["selection"] == choice == "split"
    assert passing["gated"] and not passing["smooth"]


if __name__ == "__main__":
    main()
