"""Write matched primary-ray metrics and compact per-region counts for both policies."""

import argparse, json
from collections import Counter
from pathlib import Path
import numpy as np
from PIL import Image
from geometry import SHOTS, Mesh, CACHE, read

WIDTH = 768
HEIGHT = 432


def stats(x):
    if x.size == 0:
        return None
    return {
        k: round(float(v), 7)
        for k, v in zip(
            ("mean", "p95", "p99", "max"),
            (x.mean(), *np.quantile(x, [0.95, 0.99]), x.max()),
        )
    }


def compare(x, y, identity, names):
    ia, za, na = x
    ib, zb, nb = y
    same = ia == ib
    agree = same & (ia >= 0)
    dz = np.abs(za.astype("f8") - zb) * 1000
    beyond = agree & (dz > 0.5)
    error = ~same | beyond
    who = identity[ia]
    other = identity[ib]
    outlines = who != other
    assert len(ia) == WIDTH * HEIGHT
    # atan2 is stable for small normal errors. Give a zero-length normal 180 degrees.
    angle = np.degrees(
        np.arctan2(np.linalg.norm(np.cross(na, nb), axis=1), (na * nb).sum(1))
    )
    zero = agree & (
        (np.linalg.norm(na, axis=1) < 0.5) | (np.linalg.norm(nb, axis=1) < 0.5)
    )
    angle[zero] = 180.0

    def measure(mask):
        keep = agree & mask
        return dict(
            rays=int(mask.sum()),
            switched=int((mask & ~same).sum()),
            depth_only=int((mask & beyond).sum()),
            wrong=int(error[mask].sum()),
            changed_unit_mask=int(outlines[mask].sum()),
            matched=int(keep.sum()),
            zero_normals=int(zero[mask].sum()),
            mm=stats(dz[keep]),
            degrees=stats(angle[keep]),
        )

    by_item = Counter(names[k] for k in ia[error])
    report = dict(
        all=measure(np.ones(len(ia), bool)),
        unit=measure(who),
        surround=measure(~who),
        items=by_item.most_common(),
    )
    # Orange switches group, blue exceeds 0.5 mm, white changes the unit mask.
    gray = np.clip(14 + (na[:, 1] + 1) * 18 + who * 14, 0, 255)
    mask = np.column_stack((gray * 0.76, gray * 0.905, gray)).astype("u1")
    mask[beyond] = [95, 190, 249]
    mask[~same] = [253, 133, 33]
    mask[outlines] = [255, 255, 255]
    return report, Image.fromarray(mask.reshape(HEIGHT, WIDTH, 3))


def render_cache(policy):
    scene = Mesh.load(policy).collider()
    identity = np.array(
        [m["rate"] in ("unit", "controls") for m in scene.mesh.info] + [False]
    )
    names = [m["object"] for m in scene.mesh.info] + ["miss"]
    results = {k: scene.primary(*args) for k, args in SHOTS.items()}
    for k, (idx, d, n) in results.items():
        assert np.isfinite(n).all() and np.isfinite(d).all()
        assert (idx >= 0).mean() > 0.45, k
    return results, identity, names


def run(folder):
    folder.mkdir(exist_ok=True, parents=True)
    prior, owners, names = render_cache("source")
    result = {}
    for k in ("uniform", "priority"):
        current, hero, pieces = render_cache(k)
        assert np.array_equal(owners, hero) and names == pieces
        result[k] = {}
        for name, ref in prior.items():
            stats, image = compare(ref, current[name], owners, names)
            image.save(folder / f"{name}-{k}.png", optimize=True)
            result[k][name] = stats
    budgets = read("budgets.json")
    for key in ("uniform", "priority"):
        del budgets[key]["counts"]
    out = dict(
        size=[WIDTH, HEIGHT],
        views=SHOTS,
        source=sum(x["triangles"] for x in read("source.json")),
        budgets=budgets,
        scores=result,
    )
    (folder / "primary.json").write_bytes(
        (json.dumps(out, ensure_ascii=False, indent=1, allow_nan=False) + "\n").encode(
            "utf8"
        )
    )
    for region in ("all", "unit", "surround"):
        gains = []
        for name in SHOTS:
            a, b = (result[k][name][region] for k in ("uniform", "priority"))
            if a["wrong"]:
                gains.append(1 - b["wrong"] / a["wrong"])
            if region == "all":
                print(
                    name,
                    a["wrong"],
                    b["wrong"],
                    round(100 * gains[-1], 2),
                    a["changed_unit_mask"],
                    b["changed_unit_mask"],
                    result["priority"][name]["items"][:2],
                )
        print(region, len(gains), sum(r > 0 for r in gains), np.median(gains))


if __name__ == "__main__":
    args = argparse.ArgumentParser(description=__doc__)
    args.add_argument("--out", type=Path, default=CACHE / "rays")
    run(args.parse_args().out)
