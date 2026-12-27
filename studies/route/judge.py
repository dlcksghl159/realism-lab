"""Score the turn trial using the published tail rule."""

from math import ceil
from statistics import median


def score(data):
    gates = []
    summary = {}
    eps = 1e-7
    for drive in [True, False]:
        label = "drive" if drive else "manual"
        here = [r for r in data["shots"] if (r["mode"] == "drive") == drive]
        expected = 48 if drive else 192
        assert len(here) == expected * 2
        first = [r for r in here if r["method"] == "base"]
        second = [r for r in here if r["method"] == "margin"]
        assert len(first) == len(second) == expected
        for a, b in zip(first, second):
            assert all(
                a[k] == b[k] for k in ["path", "mode", "aspect", "rate", "count"]
            )

        def stats(rows):
            v = sorted(r["peak"] for r in rows)
            result = dict(median=median(v), p95=v[ceil(0.95 * len(v)) - 1], peak=v[-1])
            for k in ["hidden", "line", "near", "held", "unsafe", "count"]:
                result[k] = sum(r[k] for r in rows)
            return result

        a, b = stats(first), stats(second)
        gates.append(b["peak"] <= a["peak"] + eps)
        if not drive:
            gates.extend([b["p95"] <= a["p95"] * 0.8, b["median"] <= a["median"] + eps])
        summary[label] = dict(
            base=a,
            margin=b,
            worse=sum(y["peak"] > x["peak"] + eps for x, y in zip(first, second)),
        )
    for r in data["stats"]:
        if r["method"] == "margin":
            gates.append(
                max(r[k] for k in ["heading", "unsafe", "held", "near", "line"]) == 0
            )
            gates.append(r["mean"] <= 0.08)
    summary["passed"] = all(gates)
    return summary


if __name__ == "__main__":
    from decode import check, WORK
    import json

    check("reserve")
    data = json.loads((WORK / "reserve-checked.json").read_bytes())
    decision = score(data)
    print(decision)
    (WORK / "decision.json").write_bytes(
        (json.dumps(decision, indent=2) + "\n").encode()
    )
