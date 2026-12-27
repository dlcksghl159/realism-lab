"""Check how a fresh Blender export changes the simplified mesh and its scores."""

import argparse
import json
from hashlib import sha256
from pathlib import Path
from move_scores import digest
from ray_scores import read, STUDY
from source_cache import MANIFEST, CACHE

REPORT = STUDY / "rebuild.json"


def compare(base):
    import numpy as np
    from scipy.spatial import cKDTree

    lock = json.loads(MANIFEST.read_bytes())["files"]
    src, alt = [(k / "source.bin").read_bytes() for k in (CACHE, base)]
    assert sha256(src).hexdigest() == lock["source.bin"]["sha256"]
    assert len(src) == len(alt)
    groups = json.loads((base / "source.json").read_bytes())
    assert groups == json.loads((CACHE / "source.json").read_bytes())

    def geometry(data, g):
        p, n, k = g["start"], g["vertices"], g["triangles"]
        verts = np.frombuffer(data, "<f4", n * 8, p).reshape(-1, 8)
        ids = np.frombuffer(data, "<u4", 3 * k, p + 32 * n)
        return verts, ids

    def keyed(v, i):
        # Sort vertices within each triangle and then triangles, retaining multiplicity.
        xyz = np.rint(v[i, :3].astype(float) * 1e6).astype("<i4")
        rows = np.sort(xyz.view("V12").reshape(-1, 3), axis=1).copy()
        return np.sort(rows.view("V36").reshape(-1))

    changed = []
    for i, g in enumerate(groups):
        a, x = geometry(src, g)
        b, y = geometry(alt, g)
        if np.array_equal(a, b) and np.array_equal(x, y):
            continue
        d = max(cKDTree(v[:, :3]).query(w[:, :3])[0].max() for v, w in [(a, b), (b, a)])
        changed.append(
            dict(
                id=i + 1,
                name=g["object"],
                material=g["material"],
                index_changes=int(np.count_nonzero(x != y)),
                maximum_m=float(d),
                matched=bool(np.array_equal(keyed(a, x), keyed(b, y))),
            )
        )
    return dict(hash=sha256(alt).hexdigest(), groups=len(groups), changed=changed)


def audit():
    report = json.loads(REPORT.read_bytes())
    src = json.loads(MANIFEST.read_bytes())
    earlier = read(STUDY / "distance.json.gz")
    assert src["files"]["source.bin"]["sha256"] == earlier["budgets"]["source"]
    assert report["groups"] == 722 and len(report["changed"]) == 13
    assert all(r["matched"] for r in report["changed"])
    print(
        "Groups with changed inputs",
        len(report["changed"]),
        "maximum nearest-vertex displacement in metres",
        max(x["maximum_m"] for x in report["changed"]),
    )
    a, b = [read(STUDY / (k + "transfer.json.gz")) for k in ("", "rebuilt-")]
    for key in ["groups", "views", "outside", "development"]:
        assert a[key] == b[key]
    for k, d in [("", a), ("rebuilt-", b)]:
        result = digest(d, read(STUDY / (k + "options.json.gz")))
        assert result["selected"] == "count"
        row = result["count"]
        picks = d["budgets"]["count"]["counts"]
        changes = sum(x != y for x, y in zip(picks, a["budgets"]["count"]["counts"]))
        print(
            k or "original",
            row["test"]["gain"],
            row["spent"],
            "changed counts",
            changes,
        )


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument(
        "--inspect",
        type=Path,
        help="Alternate .local/bar-play folder to compare with the original",
    )
    p.add_argument(
        "--record",
        action="store_true",
        help="Update the alternate-input audit after a separate fresh run",
    )
    a = p.parse_args()
    if a.record and not a.inspect:
        p.error("--record requires --inspect")
    if a.inspect:
        result = compare(a.inspect)
        if a.record:
            for file in ("transfer.json.gz", "options.json.gz"):
                (STUDY / ("rebuilt-" + file)).write_bytes(
                    (a.inspect / "rays" / file).read_bytes()
                )
            REPORT.write_bytes(
                (json.dumps(result, indent=1, ensure_ascii=False) + "\n").encode()
            )
        else:
            print(json.dumps(result, indent=1))
    audit()
