"""Independent linear programs for boom-plan.md. NumPy and SciPy for the checks."""

from itertools import combinations
import json
from pathlib import Path
import subprocess
import numpy as np
from scipy.optimize import linprog

ROOT = Path(__file__).resolve().parents[2]
CACHE = ROOT / ".local" / "route"
TRIPLES = np.asarray(list(combinations(range(10), 3)))
NORMALS = np.vstack([np.eye(3), -np.eye(3)])
EPS = 1.0e-9


def fixtures():
    js = "import {fixtures} from './studies/route/fixtures.mjs';console.log(JSON.stringify(Array.from(fixtures())))"
    return json.loads(
        subprocess.check_output(["node", "--input-type=module", "-e", js], cwd=ROOT)
    )


def box_programs(cases):
    index = []
    bounds = []
    for i, row in enumerate(cases):
        for box in row["boxes"]:
            index.append(i)
            lower = np.subtract(box["min"], row["anchor"])
            upper = np.subtract(box["max"], row["anchor"])
            bounds.append([*upper, *-lower])
    take = np.array(index)

    def values(field):
        return np.array([row[field] for row in cases])[take]

    n = values("near")
    h = n * np.tan(values("vFov") * 0.5)
    x = values("right") / ((h * values("aspect"))[:, None])
    y = values("up") / h[:, None]
    return take, np.asarray(bounds), x, y, values("back"), n


def least(vertices, rhs, objective):
    # Each optimal vertex lies on three independent boundary planes.
    # Use scalar triple products to intersect all such triples in one batch.
    def det(a, b):
        return np.einsum("...i,...i->...", a, b)

    a, b, c = (vertices[:, j, :] for j in TRIPLES.T)
    u, v, w = (rhs[:, j, None] for j in TRIPLES.T)
    normal = np.cross(b, c)
    divisor = det(a, normal)
    ok = abs(divisor) > 1.0e-11
    points = (normal * u + np.cross(c, a) * v + np.cross(a, b) * w) / np.where(
        ok, divisor, 1.0
    )[..., None]
    allowed = np.all(
        (points @ np.swapaxes(vertices, 1, 2)) <= rhs[:, None, :] + EPS, axis=2
    )
    return np.min(
        np.where(ok & allowed, det(points, objective[:, None, :]), np.inf), axis=1
    )


def solve_sectors(bounds, x, y, z, n):
    minima = np.full(len(z), np.inf)
    for begin in range(0, len(x), 128):
        here = slice(begin, begin + 128)
        count = len(x[here])
        planes = np.empty((count, 10, 3))
        planes[:, :6] = NORMALS
        planes[:, 6] = -z[here]
        offsets = np.broadcast_to([0.0, 1.0, 0.0, 0.0], (count, 4))
        rhs = np.hstack([bounds[here], offsets])
        for main, minor in ((x, y), (-x, y), (y, x), (-y, x)):
            d = main[here]
            planes[:, 7] = d
            planes[:, 8] = minor[here] - d
            planes[:, 9] = -minor[here] - d
            v = least(planes, rhs, z[here] + d * n[here, None])
            minima[here] = np.minimum(v, minima[here])
    return minima


def independent(bounds, x, y, z, n):
    # The variable t bounds the two absolute coordinates. This fourth variable
    # eliminates the need to pick a sector or enumerate any vertices by hand.
    planes = np.array([[*-z, 0], [*x, -1], [*y, -1], [*-x, -1], [*-y, -1]], dtype=float)
    limits = [(-bounds[k + 3], bounds[k]) for k in range(3)] + [(0, 1)]
    result = linprog(
        [*z, n],
        A_ub=planes,
        b_ub=np.zeros(5),
        bounds=limits,
        method="highs",
        options={
            "primal_feasibility_tolerance": 1.0e-9,
            "dual_feasibility_tolerance": 1.0e-9,
        },
    )
    if result.status == 2:
        return float("inf")
    if not result.success:
        raise ArithmeticError(result.message)
    return result.fun


def main():
    cases = fixtures()
    assert len(cases) == 6912
    groups, bounds, x, y, z, n = box_programs(cases)
    answer = solve_sectors(bounds, x, y, z, n)
    checked = 0
    finite = 0
    delta = 0.0
    for k in range(0, len(groups), 13):
        second = independent(bounds[k], x[k], y[k], z[k], n[k])
        assert np.isfinite(answer[k]) == np.isfinite(second), k
        if np.isfinite(second):
            finite += 1
            delta = max(delta, float(abs(answer[k] - second)))
        checked += 1
    assert delta <= 1.0e-5
    required = np.array([c["near"] for c in cases])
    extent = np.array([c["length"] for c in cases])
    out = np.full(len(cases), np.inf)
    np.minimum.at(out, groups, answer)
    start = out <= required
    contact = out <= extent
    result = dict(
        programs=len(groups),
        checked=checked,
        finite=finite,
        max_error_m=delta,
        overlap=start.tolist(),
        contact=contact.tolist(),
        length=np.clip(out, required, extent).tolist(),
    )
    print(
        len(cases),
        "placements",
        len(groups),
        "boxes",
        checked,
        "LP checks",
        finite,
        "feasible",
        delta,
        "m",
        int(start.sum()),
        "blocked",
        int(contact.sum()),
        "contacts",
    )
    CACHE.mkdir(parents=True, exist_ok=True)
    (CACHE / "oracle.json").write_text(
        json.dumps(result, allow_nan=False), encoding="ascii"
    )


if __name__ == "__main__":
    main()
