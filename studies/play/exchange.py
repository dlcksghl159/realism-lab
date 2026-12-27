"""Post-selection diagnostic. Change one group at a time and trace the assembled mesh."""

import argparse, json
from ray_scores import WORK, STUDY, read
from tier_fit import choices


def predict(root):
    record = read(root / "transfer.json.gz")
    table = read(root / "options.json.gz")
    meta = record["groups"]
    before, after = [choices(meta, table, "count", exact=e) for e in [False, True]]
    return {
        str(i): dict(
            item=meta[i]["object"],
            triangles=y["triangles"] - x["triangles"],
            estimate=y["loss"] - x["loss"],
        )
        for i, (x, y) in enumerate(zip(before["choices"], after["choices"]))
        if x["key"] != y["key"]
    }


def cast():
    import numpy as np
    from geometry import SHOTS, Mesh

    out = predict(WORK)
    reference = Mesh.load().collider()
    original = Mesh.load("count")
    patched = Mesh.load("exact-count")
    assert np.array_equal(original.attrs, patched.attrs)
    truth = {k: reference.primary(*c) for k, c in SHOTS.items()}

    def evaluate(mesh):
        query = mesh.collider()
        rows = {}
        for k, c in SHOTS.items():
            ia, za, _ = truth[k]
            ib, zb, _ = query.primary(*c)
            changed = ia != ib
            deep = (ia >= 0) & ~changed & (np.abs(za.astype("f8") - zb) > 0.0005)
            # Total incoming and outgoing penalties, broken down by affected group.
            cost = np.bincount(ia[deep | changed] + 1, minlength=len(mesh.info) + 1)[1:]
            incoming = np.bincount(ib[changed] + 1, minlength=len(mesh.info) + 1)[1:]
            rows[k] = (cost + 0.5 * incoming, ib, zb)
        return rows

    base = evaluate(original)

    def contrast(variant, g=None):
        row = {}
        for k, (loss, groups, z) in evaluate(variant).items():
            cost, ref, depth = base[k]
            delta = loss - cost
            surface = (groups != ref) | (
                (groups >= 0) & (np.abs(z.astype("f8") - depth) > 0.0005)
            )
            row[k] = dict(total=float(delta.sum()), touched=int(surface.sum()))
            if g is not None:
                row[k]["own"] = float(delta[g])
        return row

    both = contrast(patched)
    singles = {}
    for key in out:
        g = int(key)
        start, stop = np.searchsorted(original.group, (g, g + 1))
        ids = patched.group == g
        assert start < stop and ids.any()
        tri = np.concatenate(
            (original.tri[:start], patched.tri[ids], original.tri[stop:])
        )
        group = np.concatenate(
            (original.group[:start], patched.group[ids], original.group[stop:])
        )
        variant = Mesh(original.attrs, tri, group, original.info)
        singles[key] = contrast(variant, g)
        print(
            key,
            out[key]["item"],
            sum(x["total"] for x in singles[key].values()),
            flush=True,
        )
    (WORK / "exchange.json").write_bytes(
        (
            json.dumps(dict(together=both, single=singles), indent=1, allow_nan=False)
            + "\n"
        ).encode()
    )


def digest(root):
    d = json.loads((root / "exchange.json").read_bytes())
    out = predict(root)
    assert out.keys() == d["single"].keys() and len(d["together"]) == 8
    for key, row in out.items():
        views = d["single"][key]
        assert views.keys() == d["together"].keys()
        for mode in ("total", "own", "touched"):
            row[mode] = sum(x[mode] for x in views.values())
    joint = sum(x["total"] for x in d["together"].values())
    single = sum(x["total"] for x in out.values())
    return dict(
        joint=joint,
        isolated=single,
        interaction=joint - single,
        additive=sum(x["estimate"] for x in out.values()),
        own=sum(x["own"] for x in out.values()),
        parts=dict(
            sorted(
                out.items(),
                key=lambda item: -abs(item[1]["total"] - item[1]["estimate"]),
            )
        ),
    )


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--cast", action="store_true")
    fresh = p.parse_args().cast
    if fresh:
        cast()
    print(json.dumps(digest(WORK if fresh else STUDY), indent=1))
