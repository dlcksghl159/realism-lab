"""Recheck sweep coverage and clearance against the archived game clock."""

from hashlib import sha256
from math import lcm, isclose
from mesh_score import inspect, HERE, PAIRS, read, save
import sys


def score(archive):
    digest = archive["sha256"]
    assert len(digest) == 64 and int(digest, 16) > 0
    if "--model" in sys.argv:
        assert (
            digest
            == sha256((HERE.parents[1] / "docs/moon/workshop/globe.bin").read_bytes()).hexdigest()
        )
    assert archive["moon"] == [0, 24, -55]
    assert archive["poses"] == 79201 and 0 <= archive["delta"] < 1e-10
    counts = archive["counts"]
    for i, (gear, n, k) in enumerate(zip(archive["gears"], [48, 33, 20], [5, 7, 7], strict=True)):
        assert gear["teeth"] == n and len(gear["rim"]) == n * k and counts["Drive" + str(i)] > 0
    scored = []
    for i, (pair, entry) in enumerate(zip(PAIRS[:2], archive["pairs"], strict=True)):
        assert pair == tuple(entry["teeth"]) and entry["sign"] == 1 - 2 * i
        x, y = archive["gears"][i]["pivot"], archive["gears"][i + 1]["pivot"]
        assert x[1:] == y[1:] and isclose(entry["distance"], (y[0] - x[0]) * 10)
        assert isclose(entry["distance"], sum(pair) * 0.7 + 0.02)
        total = lcm(*pair) * 120
        samples = entry["samples"]
        assert all(abs(x - y) <= 1e-8 for x, y in zip(samples[0], samples[-1], strict=True))
        scored.append(dict(teeth=pair, **inspect(samples, total + 1)))
    shells = archive["shells"]
    assert [s["id"] for s in shells] == ["Orb", "Axis2", "Axis1", "Axis0", "Plinth"]
    gap = []
    for i, s in enumerate(shells):
        assert s["kept"] + s["omitted"] == counts[s["id"]] and s["kept"] > 0
        assert 0 <= s["coarse"] <= s["inner"] <= s["outer"] < 100
        assert all(0 <= s[k] < counts[s["id"]] for k in ["loFace", "hiFace", "coarseFace"])
        if i:
            previous = shells[i - 1]
            gap.append(
                dict(
                    between=[previous["id"], s["id"]],
                    centroid=round((s["coarse"] - previous["outer"]) * 10, 7),
                    combined=round((s["inner"] - previous["outer"]) * 10, 7),
                )
            )
    return dict(
        sha256=digest,
        samples=sum(r["n"] for r in scored),
        pairs=scored,
        law=archive["poses"],
        error=archive["delta"],
        kept=sum(s["kept"] for s in shells),
        excluded=sum(s["omitted"] for s in shells),
        shells=gap,
    )


if __name__ == "__main__":
    save("closure", score(read("closure")))
